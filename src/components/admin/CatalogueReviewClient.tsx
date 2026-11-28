"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Filter,
  Loader2,
  PackageCheck,
  Search,
  Upload,
} from "lucide-react";
import { bulkVerifyProductsAction, saveProductAction } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatINR, getCategoryFallbackImage } from "@/lib/utils";
import type { Category, Product } from "@/types/database";

interface CatalogueReviewClientProps {
  products: Product[];
  categories: Category[];
}

interface EditableRow {
  id: string;
  price: number;
  stock: number;
  isAvailable: boolean;
  imageUrl: string;
}

const ITEMS_PER_PAGE = 25;

export function CatalogueReviewClient({
  products,
  categories,
}: CatalogueReviewClientProps) {
  const router = useRouter();

  // Filter tabs: "unverified" (stock == 0 or !is_available) vs "verified" (is_available & stock > 0) vs "all"
  const [tab, setTab] = useState<"unverified" | "verified" | "all">("unverified");
  const [selectedCat, setSelectedCat] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);

  // Local edits map
  const [edits, setEdits] = useState<Record<string, EditableRow>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSavingBulk, setIsSavingBulk] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const getRowState = (product: Product): EditableRow => {
    if (edits[product.id]) return edits[product.id];
    return {
      id: product.id,
      price: product.price,
      stock: product.stock_quantity,
      isAvailable: product.is_available,
      imageUrl: product.image_url || "",
    };
  };

  const updateRowState = (
    id: string,
    field: keyof EditableRow,
    value: string | number | boolean
  ) => {
    setEdits((prev) => {
      const current = prev[id] || {
        id,
        price: products.find((p) => p.id === id)?.price ?? 0,
        stock: products.find((p) => p.id === id)?.stock_quantity ?? 0,
        isAvailable: products.find((p) => p.id === id)?.is_available ?? false,
        imageUrl: products.find((p) => p.id === id)?.image_url ?? "",
      };
      return {
        ...prev,
        [id]: {
          ...current,
          [field]: value,
        },
      };
    });
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      // Tab filter
      const isLive = p.is_available && p.stock_quantity > 0;
      if (tab === "unverified" && isLive) return false;
      if (tab === "verified" && !isLive) return false;

      // Category filter
      if (selectedCat !== "all" && p.category_id !== selectedCat) return false;

      // Search filter
      if (q) {
        const matchName = p.name.toLowerCase().includes(q);
        const matchCat = (p.category?.name ?? "").toLowerCase().includes(q);
        const matchDesc = (p.description ?? "").toLowerCase().includes(q);
        if (!matchName && !matchCat && !matchDesc) return false;
      }

      return true;
    });
  }, [products, tab, selectedCat, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, page]);

  const toggleSelectAllPage = () => {
    const allPageIds = paginatedProducts.map((p) => p.id);
    const allSelected = allPageIds.every((id) => selectedIds.has(id));

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        allPageIds.forEach((id) => next.delete(id));
      } else {
        allPageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkApprove = async (defaultStock = 20) => {
    if (selectedIds.size === 0) {
      toast.error("Please select at least one item to verify and publish.");
      return;
    }

    setIsSavingBulk(true);
    const itemsToSave = Array.from(selectedIds).map((id) => {
      const current = getRowState(products.find((p) => p.id === id)!);
      return {
        id,
        price: Number(current.price),
        stock: current.stock > 0 ? current.stock : defaultStock,
        isAvailable: true,
        imageUrl: current.imageUrl || null,
      };
    });

    const res = await bulkVerifyProductsAction(itemsToSave);
    setIsSavingBulk(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to bulk approve products");
      return;
    }

    toast.success(`Successfully verified and published ${itemsToSave.length} products to customer store!`);
    setSelectedIds(new Set());
    setEdits({});
    router.refresh();
  };

  const handleSingleApprove = async (product: Product) => {
    const current = getRowState(product);
    const stockToUse = current.stock > 0 ? current.stock : 20;

    const res = await bulkVerifyProductsAction([
      {
        id: product.id,
        price: Number(current.price),
        stock: stockToUse,
        isAvailable: true,
        imageUrl: current.imageUrl || null,
      },
    ]);

    if (!res.ok) {
      toast.error(res.error || "Failed to approve product");
      return;
    }

    toast.success(`Verified & Published: ${product.name}`);
    router.refresh();
  };

  const handleImageUpload = async (product: Product, file: File) => {
    try {
      setUploadingId(product.id);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "products");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.url) {
        throw new Error(json.error || "Failed to upload image");
      }

      updateRowState(product.id, "imageUrl", json.url);

      // Auto save to database
      await saveProductAction({
        id: product.id,
        name: product.name,
        description: product.description,
        category_id: product.category_id,
        image_url: json.url,
        price: product.price,
        compare_at_price: product.compare_at_price,
        unit: product.unit,
        stock_quantity: product.stock_quantity,
        min_stock_level: product.min_stock_level,
        is_available: product.is_available,
        is_featured: product.is_featured,
        is_special_offer: product.is_special_offer,
      });

      toast.success("Image uploaded & saved successfully!");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingId(null);
    }
  };

  const unverifiedCount = useMemo(
    () => products.filter((p) => !p.is_available || p.stock_quantity <= 0).length,
    [products]
  );
  const verifiedCount = useMemo(
    () => products.filter((p) => p.is_available && p.stock_quantity > 0).length,
    [products]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
              Catalogue Verification & Bulk Review
            </h1>
            <Badge variant="gold" className="text-xs">
              300 SKUs Imported
            </Badge>
          </div>
          <p className="text-sm text-[#5c635e] mt-1">
            Review imported sample prices, confirm shop selling prices, assign actual stock, and verify product images before publishing to the customer website.
          </p>
        </div>

        {/* Bulk Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => handleBulkApprove(25)}
            disabled={selectedIds.size === 0 || isSavingBulk}
            className="bg-[#14452f] hover:bg-[#0d2f20]"
          >
            {isSavingBulk ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PackageCheck className="h-4 w-4" />
            )}
            Verify & Publish ({selectedIds.size})
          </Button>
        </div>
      </div>

      {/* Notice Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#d4a017]/40 bg-[#fffdf5] p-4 text-xs sm:text-sm text-[#735308]">
        <AlertCircle className="h-5 w-5 shrink-0 text-[#d4a017] mt-0.5" />
        <div>
          <span className="font-semibold">Indicative Catalogue Notice:</span> Imported prices are sample retail estimates. Products remain <strong>hidden from the storefront</strong> with 0 stock until you verify their selling price and confirm stock. You can replace unverified images anytime with the upload button.
        </div>
      </div>

      {/* Tabs & Search Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#e4dcc8] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2ece0] pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setTab("unverified");
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                tab === "unverified"
                  ? "bg-[#14452f] text-white shadow-xs"
                  : "bg-[#faf6ec] text-[#5c635e] hover:bg-[#ede5d0]"
              }`}
            >
              Needs Verification ({unverifiedCount})
            </button>
            <button
              onClick={() => {
                setTab("verified");
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                tab === "verified"
                  ? "bg-[#14452f] text-white shadow-xs"
                  : "bg-[#faf6ec] text-[#5c635e] hover:bg-[#ede5d0]"
              }`}
            >
              Live & Verified ({verifiedCount})
            </button>
            <button
              onClick={() => {
                setTab("all");
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                tab === "all"
                  ? "bg-[#14452f] text-white shadow-xs"
                  : "bg-[#faf6ec] text-[#5c635e] hover:bg-[#ede5d0]"
              }`}
            >
              All Items ({products.length})
            </button>
          </div>

          <div className="text-xs text-[#5c635e]">
            Showing <strong>{filteredProducts.length}</strong> matching products
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#5c635e]" />
            <Input
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search by brand, item name, or pack size (e.g. India Gate, 5 kg, Parle-G)..."
              className="pl-9 h-9"
            />
          </div>

          <select
            value={selectedCat}
            onChange={(e) => {
              setSelectedCat(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[#d9ceb4] bg-white px-3 text-xs text-[#1f2421]"
          >
            <option value="all">All 10 Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Catalogue Review Table */}
      <div className="overflow-hidden rounded-2xl border border-[#e4dcc8] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#faf6ec] text-[11px] font-semibold uppercase tracking-wider text-[#5c635e] border-b border-[#e4dcc8]">
              <tr>
                <th className="py-3 px-3 w-10">
                  <input
                    type="checkbox"
                    checked={
                      paginatedProducts.length > 0 &&
                      paginatedProducts.every((p) => selectedIds.has(p.id))
                    }
                    onChange={toggleSelectAllPage}
                    className="h-4 w-4 rounded border-[#d9ceb4] text-[#14452f] focus:ring-[#14452f]"
                  />
                </th>
                <th className="py-3 px-3 w-16">Image</th>
                <th className="py-3 px-3">Product & Pack</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3 w-32">Shop Price (₹)</th>
                <th className="py-3 px-3 w-28">Stock Qty</th>
                <th className="py-3 px-3 w-28">Status</th>
                <th className="py-3 px-3 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2ece0]">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-sm text-[#5c635e]">
                    No items found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((p) => {
                  const state = getRowState(p);
                  const isSelected = selectedIds.has(p.id);
                  const isVerifiedAndLive = p.is_available && p.stock_quantity > 0;
                  const fallbackImg = getCategoryFallbackImage(p.category?.name);

                  return (
                    <tr
                      key={p.id}
                      className={`hover:bg-[#faf6ec]/50 transition-colors ${
                        isSelected ? "bg-[#faf6ec]/80" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(p.id)}
                          className="h-4 w-4 rounded border-[#d9ceb4] text-[#14452f] focus:ring-[#14452f]"
                        />
                      </td>

                      {/* Image Thumbnail with Upload Trigger */}
                      <td className="py-3 px-3">
                        <div className="relative group h-12 w-12 rounded-lg overflow-hidden border border-[#e4dcc8] bg-[#faf6ec] shrink-0">
                          <Image
                            src={state.imageUrl || fallbackImg}
                            alt={p.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                          <label
                            className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-[10px]"
                            title="Replace image with photo"
                          >
                            {uploadingId === p.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" />
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleImageUpload(p, file);
                              }}
                            />
                          </label>
                        </div>
                      </td>

                      {/* Name & Pack */}
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#14452f] leading-tight">
                          {p.name}
                        </div>
                        <div className="text-xs text-[#5c635e] flex items-center gap-2 mt-0.5">
                          <span className="font-semibold text-[#1f2421]">Pack: {p.unit}</span>
                          {!p.image_url && (
                            <span className="text-[10px] text-[#926c0c] bg-[#fff5d6] px-1.5 py-0.5 rounded">
                              Category Fallback Image
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-3 text-xs text-[#5c635e]">
                        {p.category?.name ?? "Grocery"}
                      </td>

                      {/* Editable Price */}
                      <td className="py-3 px-3">
                        <div className="relative flex items-center">
                          <span className="absolute left-2.5 text-xs text-[#5c635e]">₹</span>
                          <Input
                            type="number"
                            min="1"
                            step="0.5"
                            value={state.price}
                            onChange={(e) =>
                              updateRowState(p.id, "price", parseFloat(e.target.value) || 0)
                            }
                            className="h-8 pl-6 pr-2 text-xs font-semibold w-28"
                          />
                        </div>
                      </td>

                      {/* Editable Stock */}
                      <td className="py-3 px-3">
                        <Input
                          type="number"
                          min="0"
                          value={state.stock}
                          onChange={(e) =>
                            updateRowState(p.id, "stock", parseInt(e.target.value, 10) || 0)
                          }
                          className="h-8 px-2 text-xs font-medium w-20"
                        />
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        {isVerifiedAndLive ? (
                          <Badge variant="success" className="text-[10px]">
                            Live on Store
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="text-[10px]">
                            Pending Review
                          </Badge>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3 px-3 text-right">
                        <Button
                          size="sm"
                          variant={isVerifiedAndLive ? "outline" : "default"}
                          onClick={() => handleSingleApprove(p)}
                          className="h-8 text-xs gap-1"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {isVerifiedAndLive ? "Update" : "Publish"}
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#e4dcc8] bg-[#faf6ec] px-4 py-3 text-xs text-[#5c635e]">
          <div>
            Showing {(page - 1) * ITEMS_PER_PAGE + 1} to{" "}
            {Math.min(page * ITEMS_PER_PAGE, filteredProducts.length)} of{" "}
            {filteredProducts.length} entries
          </div>

          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-2 font-medium">
              Page {page} of {totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
