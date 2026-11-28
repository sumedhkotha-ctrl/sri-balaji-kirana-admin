import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getStoreFallbackSettings, isSupabaseConfigured } from "@/lib/utils";
import type {
  Category,
  InventoryLog,
  Order,
  Product,
  StoreSettings,
} from "@/types/database";

function normalizeProduct(row: Record<string, unknown>): Product {
  return {
    ...(row as unknown as Product),
    price: Number(row.price ?? 0),
    compare_at_price:
      row.compare_at_price !== null && row.compare_at_price !== undefined
        ? Number(row.compare_at_price)
        : null,
    stock_quantity: Number(row.stock_quantity ?? 0),
    min_stock_level: Number(row.min_stock_level ?? 0),
  };
}

export async function getStoreSettings(): Promise<{
  settings: StoreSettings;
  isConfigured: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { settings: getStoreFallbackSettings(), isConfigured: false };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { settings: getStoreFallbackSettings(), isConfigured: false };
  }

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return { settings: getStoreFallbackSettings(), isConfigured: true };
  }

  return { settings: data as StoreSettings, isConfigured: true };
}

export async function getCategories(options?: {
  includeInactive?: boolean;
}): Promise<Category[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (!options?.includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data as Category[];
}

export async function getProducts(options?: {
  includeInactiveCategories?: boolean;
  storefrontOnly?: boolean;
}): Promise<Product[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("products")
    .select("*, category:categories(*)")
    .order("created_at", { ascending: false });

  if (options?.storefrontOnly) {
    query = query.eq("is_available", true).gt("stock_quantity", 0);
  }

  const { data, error } = await query;

  if (error || !data) return [];

  const normalized = data.map((row) =>
    normalizeProduct(row as Record<string, unknown>)
  );

  if (options?.includeInactiveCategories) {
    return normalized;
  }

  return normalized.filter((p) => p.category?.is_active !== false);
}

export async function getAdminOrders(): Promise<Order[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((o) => ({
    ...(o as Order),
    total_amount: Number(o.total_amount ?? 0),
    order_items: (o.order_items ?? []).map((item: Record<string, unknown>) => ({
      ...item,
      unit_price: Number(item.unit_price ?? 0),
      subtotal: Number(item.subtotal ?? 0),
    })),
  })) as Order[];
}

export async function getInventoryLogs(limit = 30): Promise<InventoryLog[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("inventory_logs")
    .select("*, product:products(id, name, unit)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data as InventoryLog[];
}
