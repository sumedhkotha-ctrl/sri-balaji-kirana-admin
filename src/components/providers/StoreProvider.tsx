"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type {
  CartItem,
  Category,
  Product,
  StoreSettings,
} from "@/types/database";

const CART_STORAGE_KEY = "sbk_cart_v1";
const EMPTY_CART: CartItem[] = [];

let cachedCartRaw: string | null = null;
let cachedCartParsed: CartItem[] = EMPTY_CART;
const cartListeners = new Set<() => void>();

function notifyCartListeners() {
  for (const listener of cartListeners) {
    listener();
  }
}

function subscribeToCart(callback: () => void): () => void {
  cartListeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) {
      cachedCartRaw = null;
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    cartListeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedCartRaw) {
      return cachedCartParsed;
    }
    cachedCartRaw = raw;
    if (!raw) {
      cachedCartParsed = EMPTY_CART;
      return cachedCartParsed;
    }
    const parsed = JSON.parse(raw);
    cachedCartParsed = Array.isArray(parsed) ? (parsed as CartItem[]) : EMPTY_CART;
    return cachedCartParsed;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function writeCartToStorage(nextCart: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(nextCart);
    cachedCartRaw = serialized;
    cachedCartParsed = nextCart;
    window.localStorage.setItem(CART_STORAGE_KEY, serialized);
    notifyCartListeners();
  } catch {
    // Ignore storage quota errors
  }
}

interface StoreContextValue {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  isConfigured: boolean;
  cart: CartItem[];
  totalCartItems: number;
  cartTotalAmount: number;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
  refreshStoreData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

interface StoreProviderProps {
  initialSettings: StoreSettings;
  initialCategories: Category[];
  initialProducts: Product[];
  isConfigured: boolean;
  children: React.ReactNode;
}

export function StoreProvider({
  initialSettings,
  initialCategories,
  initialProducts,
  isConfigured,
  children,
}: StoreProviderProps) {
  const [liveSettings, setLiveSettings] = useState<StoreSettings | null>(null);
  const [liveCategories, setLiveCategories] = useState<Category[] | null>(null);
  const [liveProducts, setLiveProducts] = useState<Product[] | null>(null);

  const settings = liveSettings ?? initialSettings;
  const categories = liveCategories ?? initialCategories;
  const products = liveProducts ?? initialProducts;

  const rawCart = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot
  );

  // Derive cart items enriched with live prices, stock limits, and availability
  const cart = useMemo(() => {
    if (products.length === 0) return rawCart;
    const productMap = new Map(products.map((p) => [p.id, p]));

    return rawCart.map((item) => {
      const live = productMap.get(item.productId);
      if (!live) {
        return {
          ...item,
          isAvailable: false,
          maxStock: 0,
        };
      }

      const nextMaxStock = live.stock_quantity;
      const nextAvailable =
        live.is_available &&
        live.stock_quantity > 0 &&
        live.category?.is_active !== false;
      const clampedQty =
        nextMaxStock > 0 ? Math.min(item.quantity, nextMaxStock) : item.quantity;

      return {
        ...item,
        name: live.name,
        slug: live.slug,
        imageUrl: live.image_url,
        price: live.price,
        unit: live.unit,
        quantity: clampedQty,
        maxStock: nextMaxStock,
        isAvailable: nextAvailable,
        categoryName: live.category?.name ?? item.categoryName,
      };
    });
  }, [rawCart, products]);

  const refreshStoreData = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;

    const [settingsRes, categoriesRes, productsRes] = await Promise.all([
      supabase.from("store_settings").select("*").limit(1).maybeSingle(),
      supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("display_order", { ascending: true })
        .order("name", { ascending: true }),
      supabase
        .from("products")
        .select("*, category:categories(*)")
        .order("created_at", { ascending: false }),
    ]);

    if (settingsRes.data) {
      setLiveSettings(settingsRes.data as StoreSettings);
    }

    if (categoriesRes.data) {
      setLiveCategories(categoriesRes.data as Category[]);
    }

    if (productsRes.data) {
      const normalized = productsRes.data
        .map((row) => ({
          ...(row as Product),
          price: Number(row.price ?? 0),
          compare_at_price:
            row.compare_at_price !== null && row.compare_at_price !== undefined
              ? Number(row.compare_at_price)
              : null,
          stock_quantity: Number(row.stock_quantity ?? 0),
          min_stock_level: Number(row.min_stock_level ?? 0),
        }))
        .filter((p) => p.category?.is_active !== false);
      setLiveProducts(normalized);
    }
  }, []);

  // Subscribe to Supabase Realtime updates so admin changes reflect immediately
  useEffect(() => {
    if (!isConfigured) return;
    const supabase = createClient();
    if (!supabase) return;

    const channel = supabase
      .channel("sbk-storefront-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "store_settings" },
        () => {
          void refreshStoreData();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "categories" },
        () => {
          void refreshStoreData();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => {
          void refreshStoreData();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [isConfigured, refreshStoreData]);

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      if (!settings.is_online) {
        toast.error(settings.offline_message || "Store is currently offline.");
        return;
      }

      if (!product.is_available || product.stock_quantity <= 0) {
        toast.error(`${product.name} is currently out of stock.`);
        return;
      }

      const current = getCartSnapshot();
      const existing = current.find((item) => item.productId === product.id);
      const currentQty = existing ? existing.quantity : 0;
      const nextQty = currentQty + quantity;

      if (nextQty > product.stock_quantity) {
        toast.warning(
          `Only ${product.stock_quantity} ${product.unit} available in stock for ${product.name}.`
        );
        if (currentQty >= product.stock_quantity) return;
      }

      const clampedQty = Math.min(nextQty, product.stock_quantity);

      if (existing) {
        toast.success(`Updated ${product.name} (${clampedQty})`);
        writeCartToStorage(
          current.map((item) =>
            item.productId === product.id
              ? {
                  ...item,
                  quantity: clampedQty,
                  price: product.price,
                  maxStock: product.stock_quantity,
                  isAvailable: true,
                }
              : item
          )
        );
        return;
      }

      toast.success(`Added ${product.name} to cart`);
      writeCartToStorage([
        ...current,
        {
          productId: product.id,
          name: product.name,
          slug: product.slug,
          imageUrl: product.image_url,
          price: product.price,
          unit: product.unit,
          quantity: clampedQty,
          maxStock: product.stock_quantity,
          isAvailable: true,
          categoryName: product.category?.name,
        },
      ]);
    },
    [settings.is_online, settings.offline_message]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      const current = getCartSnapshot();
      if (quantity <= 0) {
        writeCartToStorage(current.filter((item) => item.productId !== productId));
        return;
      }

      if (!settings.is_online) {
        toast.error("Cannot modify quantities while the store is offline.");
        return;
      }

      writeCartToStorage(
        current.map((item) => {
          if (item.productId !== productId) return item;
          const liveProduct = products.find((p) => p.id === productId);
          const maxStock = liveProduct ? liveProduct.stock_quantity : item.maxStock;
          if (quantity > maxStock) {
            toast.warning(`Maximum ${maxStock} available in stock.`);
            return { ...item, quantity: maxStock, maxStock };
          }
          return { ...item, quantity, maxStock };
        })
      );
    },
    [products, settings.is_online]
  );

  const removeFromCart = useCallback((productId: string) => {
    const current = getCartSnapshot();
    writeCartToStorage(current.filter((item) => item.productId !== productId));
    toast.info("Item removed from cart");
  }, []);

  const clearCart = useCallback(() => {
    writeCartToStorage([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) => {
      return cart.find((item) => item.productId === productId)?.quantity ?? 0;
    },
    [cart]
  );

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotalAmount = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      settings,
      categories,
      products,
      isConfigured,
      cart,
      totalCartItems,
      cartTotalAmount,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
      refreshStoreData,
    }),
    [
      settings,
      categories,
      products,
      isConfigured,
      cart,
      totalCartItems,
      cartTotalAmount,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
      refreshStoreData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside a StoreProvider");
  }
  return ctx;
}
