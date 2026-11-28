"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Edit3, Loader2, Plus, Trash2 } from "lucide-react";
import {
  deleteCategoryAction,
  saveCategoryAction,
  toggleCategoryStatusAction,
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
import type { Category, Product } from "@/types/database";

interface CategoriesManagerClientProps {
  categories: Category[];
  products: Product[];
}

interface CategoryFormState {
  id: string | null;
  name: string;
  description: string;
  image_url: string;
  display_order: string;
  is_active: boolean;
}

export function CategoriesManagerClient({
  categories,
  products,
}: CategoriesManagerClientProps) {
  const router = useRouter();
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const productCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.category_id, (map.get(p.category_id) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const [form, setForm] = useState<CategoryFormState>({
    id: null,
    name: "",
    description: "",
    image_url: "/images/hero-kirana.jpg",
    display_order: String(categories.length + 1),
    is_active: true,
  });

  const openCreate = () => {
    setForm({
      id: null,
      name: "",
      description: "",
      image_url: "/images/hero-kirana.jpg",
      display_order: String(categories.length + 1),
      is_active: true,
    });
    setEditorOpen(true);
  };

  const openEdit = (cat: Category) => {
    setForm({
      id: cat.id,
      name: cat.name,
      description: cat.description ?? "",
      image_url: cat.image_url ?? "",
      display_order: String(cat.display_order),
      is_active: cat.is_active,
    });
    setEditorOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveCategoryAction({
      id: form.id,
      name: form.name,
      description: form.description,
      image_url: form.image_url,
      display_order: Number(form.display_order || 0),
      is_active: form.is_active,
    });
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to save category");
      return;
    }

    toast.success(form.id ? "Category updated" : "Category created");
    setEditorOpen(false);
    router.refresh();
  };

  const handleToggleActive = async (cat: Category, checked: boolean) => {
    const res = await toggleCategoryStatusAction(cat.id, checked);
    if (!res.ok) {
      toast.error(res.error || "Could not update category visibility");
      return;
    }
    toast.success(
      checked ? `${cat.name} enabled on store` : `${cat.name} hidden from store`
    );
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteCategoryAction(deleteTarget.id);
    setDeleting(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to delete category");
      return;
    }

    toast.success(`Deleted category "${deleteTarget.name}"`);
    setDeleteTarget(null);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
            Category Management
          </h1>
          <p className="text-sm text-[#5c635e]">
            Create, reorder, upload images, enable/disable, or remove grocery
            categories.
          </p>
        </div>

        <Button onClick={openCreate} className="self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((cat) => {
          const count = productCounts.get(cat.id) ?? 0;
          return (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-2xl border border-[#e4dcc8] bg-white p-4 shadow-xs gap-4"
            >
              <div className="flex gap-3.5">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#e4dcc8] bg-[#faf6ec]">
                  <Image
                    src={cat.image_url || "/images/hero-kirana.jpg"}
                    alt={cat.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#926c0c]">
                      Order #{cat.display_order}
                    </span>
                    <Badge variant={cat.is_active ? "success" : "outline"}>
                      {cat.is_active ? "Visible" : "Disabled"}
                    </Badge>
                  </div>
                  <h2 className="font-bold text-[#14452f] truncate">
                    {cat.name}
                  </h2>
                  <p className="text-xs text-[#5c635e] line-clamp-2">
                    {cat.description || "No description"}
                  </p>
                  <p className="text-xs font-semibold text-[#14452f]">
                    {count} {count === 1 ? "product" : "products"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#f2ece0] pt-3">
                <div className="flex items-center gap-2 text-xs">
                  <Switch
                    checked={cat.is_active}
                    onCheckedChange={(v) => handleToggleActive(cat, v)}
                    aria-label={`Toggle ${cat.name} visibility`}
                  />
                  <span className="text-[#5c635e]">Active</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openEdit(cat)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-700 border-red-200 hover:bg-red-50"
                    onClick={() => setDeleteTarget(cat)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Category" : "Add New Category"}
            </DialogTitle>
            <DialogDescription>
              Categories organize products across the customer website.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold text-[#14452f]">
                  Category Name *
                </label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Rice and Rice Products"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#14452f]">
                  Display Order
                </label>
                <Input
                  type="number"
                  min="0"
                  value={form.display_order}
                  onChange={(e) =>
                    setForm({ ...form, display_order: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#14452f]">
                Description
              </label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Short description of products in this aisle..."
              />
            </div>

            <ImageUploadField
              label="Category Image"
              value={form.image_url}
              onChange={(url) => setForm({ ...form, image_url: url })}
              folder="categories"
            />

            <div className="flex items-center justify-between rounded-xl border border-[#e4dcc8] bg-[#faf6ec] p-3 text-xs">
              <span className="font-semibold text-[#14452f]">
                Visible on Customer Website
              </span>
              <Switch
                checked={form.is_active}
                onCheckedChange={(v) => setForm({ ...form, is_active: v })}
              />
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
                  "Save Changes"
                ) : (
                  "Create Category"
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
            <DialogTitle>Delete category?</DialogTitle>
            <DialogDescription>
              {deleteTarget && (productCounts.get(deleteTarget.id) ?? 0) > 0
                ? `"${deleteTarget.name}" still has ${productCounts.get(
                    deleteTarget.id
                  )} product(s). Move or delete those products first, or disable this category instead of deleting it.`
                : `Are you sure you want to delete "${deleteTarget?.name}"?`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Close
            </Button>
            {deleteTarget && (productCounts.get(deleteTarget.id) ?? 0) === 0 && (
              <Button
                type="button"
                variant="destructive"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? "Deleting..." : "Delete Category"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
