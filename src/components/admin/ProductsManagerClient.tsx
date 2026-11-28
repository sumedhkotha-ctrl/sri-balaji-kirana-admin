"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Edit3,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import {
  deleteProductAction,
  saveProductAction,
} from "@/app/admin/actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatINR } from "@/lib/utils";
import type { Category, Product } from "@/types/database";

interface ProductsManagerClientProps {
  products: Product[];
  categories: Category[];
}

interface ProductFormState {
  id: string | null;
  name: string;
  description: string;
  category_id: string;
  image_url: string;
  price: string;
  compare_at_price: string;
  unit: string;
  unitValue: string;
  unitType: "kg" | "grams" | "piece" | "custom";
  stock_quantity: string;
  min_stock_level: string;
  is_available: boolean;
  is_featured: boolean;
  is_special_offer: boolean;
}

const parseUnitString = (
  unitStr: string
): { unitValue: string; unitType: "kg" | "grams" | "piece" | "custom" } => {
  if (!unitStr) return { unitValue: "1", unitType: "kg" };
  const trimmed = unitStr.trim();
  const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*(kg|g|grams|piece|pieces|pc|pcs)?$/i);
  if (match) {
    const val = match[1];
    const u = (match[2] || "").toLowerCase();
    if (u === "kg") return { unitValue: val, unitType: "kg" };
    if (u === "g" || u === "grams") return { unitValue: val, unitType: "grams" };
    if (u === "piece" || u === "pieces" || u === "pc" || u === "pcs")
      return { unitValue: val, unitType: "piece" };
  }
  return { unitValue: trimmed, unitType: "custom" };
};

const formatUnitString = (
  value: string,
  type: "kg" | "grams" | "piece" | "custom",
  customRaw?: string
): string => {
  if (type === "custom") return customRaw ?? value;
  const num = value.trim() || "1";
  if (type === "kg") return `${num} kg`;
  if (type === "grams") return `${num} grams`;
  if (type === "piece") return `${num} piece`;
  return `${num} ${type}`;
};

const UNIT_SUGGESTIONS = [
  "1 kg",
  "5 kg",
  "500 g",
  "250 g",
  "100 g",
  "1 litre",
  "500 ml",
  "packet",
  "piece",
];

export function ProductsManagerClient({
  products,
  categories,
}: ProductsManagerClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCat, setFilterCat] = useState("all");

  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const emptyForm = (): ProductFormState => ({
    id: null,
    name: "",
    description: "",
    category_id: categories[0]?.id ?? "",
    image_url: "/images/hero-kirana.jpg",
    price: "",
    compare_at_price: "",
    unit: "1 kg",
    unitValue: "1",
    unitType: "kg",
    stock_quantity: "20",
    min_stock_level: "5",
    is_available: true,
    is_featured: false,
    is_special_offer: false,
  });

  const [form, setForm] = useState<ProductFormState>(emptyForm);

  const openCreate = () => {
    setForm(emptyForm());
    setEditorOpen(true);
  };

  const openEdit = (product: Product) => {
    const { unitValue, unitType } = parseUnitString(product.unit);
    setForm({
      id: product.id,
      name: product.name,
      description: product.description ?? "",
      category_id: product.category_id,
      image_url: product.image_url ?? "",
      price: String(product.price),
      compare_at_price:
        product.compare_at_price !== null ? String(product.compare_at_price) : "",
      unit: product.unit,
      unitValue,
      unitType,
      stock_quantity: String(product.stock_quantity),
      min_stock_level: String(product.min_stock_level),
      is_available: product.is_available,
      is_featured: product.is_featured,
      is_special_offer: product.is_special_offer,
    });
    setEditorOpen(true);
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCat !== "all" && p.category_id !== filterCat) return false;
      if (q) {
        const matchName = p.name.toLowerCase().includes(q);
        const matchCat = (p.category?.name ?? "").toLowerCase().includes(q);
        if (!matchName && !matchCat) return false;
      }
      return true;
    });
  }, [products, searchTerm, filterCat]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveProductAction({
      id: form.id,
      name: form.name,
      description: form.description,
      category_id: form.category_id,
      image_url: form.image_url,
      price: Number(form.price),
      compare_at_price: form.compare_at_price
        ? Number(form.compare_at_price)
        : null,
      unit: form.unit,
      stock_quantity: Number(form.stock_quantity),
      min_stock_level: Number(form.min_stock_level),
      is_available: form.is_available,
      is_featured: form.is_featured,
      is_special_offer: form.is_special_offer,
    });
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Could not save product");
      return;
    }

    toast.success(form.id ? "Product updated" : "New product added");
    setEditorOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteProductAction(deleteTarget.id);
    setDeleting(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to delete product");
      return;
    }

    toast.success(`Deleted ${deleteTarget.name}`);
    setDeleteTarget(null);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
            Product Management
          </h1>
          <p className="text-sm text-[#5c635e]">
            Add, edit, price, feature, and upload images for your grocery items.
          </p>
        </div>

        <Button
          onClick={openCreate}
          disabled={categories.length === 0}
          className="self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-[#e4dcc8] bg-white p-4 shadow-xs">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5c635e]" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products..."
            className="pl-9"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="h-10 rounded-lg border border-[#d9ceb4] bg-white px-3 text-sm text-[#1f2421]"
        >
          <option value="all">All Categories ({products.length})</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Product Cards / Table */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d9ceb4] bg-white p-12 text-center text-sm text-[#5c635e]">
          No products found. Click <strong>Add New Product</strong> to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="flex flex-col justify-between rounded-2xl border border-[#e4dcc8] bg-white p-4 shadow-xs gap-4"
            >
              <div className="flex gap-3.5">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#e4dcc8] bg-[#faf6ec]">
                  <Image
                    src={product.image_url || "/images/hero-kirana.jpg"}
                    alt={product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#926c0c]">
                      {product.category?.name ?? "Uncategorized"}
                    </span>
                    {product.is_featured && (
                      <Badge variant="default" className="text-[10px]">
                        <Sparkles className="h-2.5 w-2.5" /> Featured
                      </Badge>
                    )}
                    {product.is_special_offer && (
                      <Badge variant="gold" className="text-[10px]">
                        <Tag className="h-2.5 w-2.5" /> Offer
                      </Badge>
                    )}
                  </div>
                  <h2 className="font-bold text-[#14452f] line-clamp-1">
                    {product.name}
                  </h2>
                  <p className="text-sm font-extrabold text-[#1f2421]">
                    {formatINR(product.price)}{" "}
                    <span className="text-xs font-normal text-[#5c635e]">
                      / {product.unit}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <Badge
                      variant={
                        product.is_available && product.stock_quantity > 0
                          ? "success"
                          : "destructive"
                      }
                    >
                      {product.is_available && product.stock_quantity > 0
                        ? "Available"
                        : "Unavailable"}
                    </Badge>
                    <span className="text-xs text-[#5c635e]">
                      Stock: <strong>{product.stock_quantity}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#f2ece0] pt-3">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => openEdit(product)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-700 border-red-200 hover:bg-red-50"
                  onClick={() => setDeleteTarget(product)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Product Dialog */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Product" : "Add New Grocery Product"}
            </DialogTitle>
            <DialogDescription>
              Updates reflect live across the customer storefront.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#14452f]">
                  Product Name *
                </label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Kurnool Sona Masoori Rice"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#14452f]">
                  Category *
                </label>
                <select
                  required
                  value={form.category_id}
                  onChange={(e) =>
                    setForm({ ...form, category_id: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-[#d9ceb4] bg-white px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {!c.is_active ? "(Disabled)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#14452f]">
                Product Description
              </label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Fresh quality details, origin, or pack notes..."
              />
            </div>

            <ImageUploadField
              label="Product Image"
              value={form.image_url}
              onChange={(url) => setForm({ ...form, image_url: url })}
              folder="products"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#14452f]">
                  Selling Price (₹) *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#14452f]">
                  MRP (Optional ₹)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.compare_at_price}
                  onChange={(e) =>
                    setForm({ ...form, compare_at_price: e.target.value })
                  }
                />
              </div>

              {/* Unit Section with Unit Number and 3 Quantities: kg, grams, piece */}
              <div className="space-y-1.5 md:col-span-2 rounded-xl border border-[#e4dcc8] bg-[#faf6ec]/60 p-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#14452f]">
                    Unit & Quantity *
                  </label>
                  <span className="text-[11px] font-semibold text-[#926c0c]">
                    Preview: {form.unit || "Not set"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  {/* 1. Unit Number Input */}
                  <div className="space-y-1">
                    <span className="text-[11px] font-medium text-[#5c635e]">
                      Unit Number
                    </span>
                    <Input
                      type="number"
                      step="any"
                      min="0.01"
                      required
                      placeholder="e.g. 1, 5, 250, 500"
                      value={form.unitValue}
                      onChange={(e) => {
                        const val = e.target.value;
                        const formatted = formatUnitString(val, form.unitType, form.unit);
                        setForm({
                          ...form,
                          unitValue: val,
                          unit: formatted,
                        });
                      }}
                      className="bg-white"
                    />
                  </div>

                  {/* 2. Unit Quantity Selector (kg, grams, piece, custom) */}
                  <div className="space-y-1 sm:col-span-2">
                    <span className="text-[11px] font-medium text-[#5c635e]">
                      Quantity Unit
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(
                        [
                          { id: "kg", label: "kg" },
                          { id: "grams", label: "grams" },
                          { id: "piece", label: "piece" },
                          { id: "custom", label: "custom" },
                        ] as const
                      ).map((q) => {
                        const isSelected = form.unitType === q.id;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              const newType = q.id;
                              const formatted = formatUnitString(form.unitValue, newType, form.unit);
                              setForm({
                                ...form,
                                unitType: newType,
                                unit: formatted,
                              });
                            }}
                            className={`h-10 rounded-lg text-xs font-semibold border transition-all ${
                              isSelected
                                ? "border-[#14452f] bg-[#14452f] text-white shadow-xs"
                                : "border-[#d9ceb4] bg-white text-[#1f2421] hover:bg-[#ede5d0]"
                            }`}
                          >
                            {q.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Custom unit fallback input if user selects custom */}
                {form.unitType === "custom" && (
                  <div className="pt-2">
                    <Input
                      placeholder="Enter custom unit (e.g. 1 L, 500 ml, 1 pack)"
                      value={form.unit}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          unit: e.target.value,
                        })
                      }
                      className="bg-white text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#14452f]">
                  Stock Qty *
                </label>
                <Input
                  type="number"
                  min="0"
                  required
                  value={form.stock_quantity}
                  onChange={(e) =>
                    setForm({ ...form, stock_quantity: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#14452f]">
                  Minimum Stock Alert Level
                </label>
                <Input
                  type="number"
                  min="0"
                  value={form.min_stock_level}
                  onChange={(e) =>
                    setForm({ ...form, min_stock_level: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2 rounded-xl border border-[#e4dcc8] bg-[#faf6ec] p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#14452f]">
                    Available for Customers
                  </span>
                  <Switch
                    checked={
                      Number(form.stock_quantity) === 0 ? false : form.is_available
                    }
                    disabled={Number(form.stock_quantity) === 0}
                    onCheckedChange={(v) => setForm({ ...form, is_available: v })}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#14452f]">
                    Featured on Homepage
                  </span>
                  <Switch
                    checked={form.is_featured}
                    onCheckedChange={(v) => setForm({ ...form, is_featured: v })}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#14452f]">
                    Special Offer Badge
                  </span>
                  <Switch
                    checked={form.is_special_offer}
                    onCheckedChange={(v) =>
                      setForm({ ...form, is_special_offer: v })
                    }
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditorOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : form.id ? (
                  "Update Product"
                ) : (
                  "Create Product"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete product?</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently remove{" "}
              <strong>{deleteTarget?.name}</strong> from your catalogue?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? "Deleting..." : "Delete Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
