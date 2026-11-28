"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sanitizePhoneForWhatsApp, slugify } from "@/lib/utils";
import type { OrderStatus } from "@/types/database";

function revalidateAllStorePaths() {
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/cart");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/products");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/settings");
}

async function requireAdmin() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    throw new Error("Unauthorized: Admin login required.");
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }
  return { ...admin, supabase };
}

export async function loginAdminAction(formData: FormData) {
  const email = (formData.get("email") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();
  const nextPath = (formData.get("next") as string) || "/admin/dashboard";

  if (!email || !password) {
    return { ok: false, error: "Please enter both email and password." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Supabase client unavailable. Check environment variables." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { ok: false, error: error?.message || "Invalid email or password." };
  }

  const { data: profile, error: profErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (profErr || !profile || profile.role !== "admin") {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: "Access denied. Only authorized shop owner accounts can enter the admin dashboard.",
    };
  }

  return { ok: true, nextPath: nextPath.startsWith("/admin") ? nextPath : "/admin/dashboard" };
}

export async function logoutAdminAction() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

const productSchema = z.object({
  id: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(2, "Product name is required").max(140),
  description: z.string().trim().max(1000).optional().nullable(),
  category_id: z.string().uuid("Please select a category"),
  image_url: z.string().trim().max(500).optional().nullable(),
  price: z.coerce.number().min(0, "Price must be zero or positive"),
  compare_at_price: z
    .union([z.coerce.number().min(0), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" || v === undefined || v === null ? null : Number(v))),
  unit: z.string().trim().min(1, "Unit is required").max(40),
  stock_quantity: z.coerce.number().int().min(0, "Stock cannot be negative"),
  min_stock_level: z.coerce.number().int().min(0).default(5),
  is_available: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  is_special_offer: z.boolean().default(false),
});

export async function saveProductAction(input: z.infer<typeof productSchema>) {
  try {
    const { supabase, user } = await requireAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid product data" };
    }

    const data = parsed.data;
    const isAvailable = data.stock_quantity === 0 ? false : data.is_available;

    if (data.id) {
      const { data: existing } = await supabase
        .from("products")
        .select("stock_quantity")
        .eq("id", data.id)
        .single();

      const { error } = await supabase
        .from("products")
        .update({
          name: data.name,
          description: data.description || null,
          category_id: data.category_id,
          image_url: data.image_url || null,
          price: data.price,
          compare_at_price: data.compare_at_price,
          unit: data.unit,
          stock_quantity: data.stock_quantity,
          min_stock_level: data.min_stock_level,
          is_available: isAvailable,
          is_featured: data.is_featured,
          is_special_offer: data.is_special_offer,
        })
        .eq("id", data.id);

      if (error) return { ok: false, error: error.message };

      if (existing && existing.stock_quantity !== data.stock_quantity) {
        await supabase.from("inventory_logs").insert({
          product_id: data.id,
          changed_by: user.id,
          previous_quantity: existing.stock_quantity,
          new_quantity: data.stock_quantity,
          change_amount: data.stock_quantity - existing.stock_quantity,
          reason: "Updated via product editor",
        });
      }
    } else {
      const baseSlug = slugify(data.name) || "product";
      const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

      const { data: inserted, error } = await supabase
        .from("products")
        .insert({
          name: data.name,
          slug,
          description: data.description || null,
          category_id: data.category_id,
          image_url: data.image_url || null,
          price: data.price,
          compare_at_price: data.compare_at_price,
          unit: data.unit,
          stock_quantity: data.stock_quantity,
          min_stock_level: data.min_stock_level,
          is_available: isAvailable,
          is_featured: data.is_featured,
          is_special_offer: data.is_special_offer,
        })
        .select("id")
        .single();

      if (error) return { ok: false, error: error.message };

      if (inserted) {
        await supabase.from("inventory_logs").insert({
          product_id: inserted.id,
          changed_by: user.id,
          previous_quantity: 0,
          new_quantity: data.stock_quantity,
          change_amount: data.stock_quantity,
          reason: "Initial stock on product creation",
        });
      }
    }

    revalidateAllStorePaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save product",
    };
  }
}

export async function bulkVerifyProductsAction(
  items: Array<{
    id: string;
    price: number;
    stock: number;
    isAvailable: boolean;
    imageUrl?: string | null;
  }>
) {
  try {
    const { user, supabase } = await requireAdmin();

    for (const item of items) {
      const { data: current } = await supabase
        .from("products")
        .select("stock_quantity")
        .eq("id", item.id)
        .single();

      const updateData: Record<string, unknown> = {
        price: item.price,
        stock_quantity: item.stock,
        is_available: item.isAvailable,
      };

      if (item.imageUrl !== undefined) {
        updateData.image_url = item.imageUrl;
      }

      const { error } = await supabase
        .from("products")
        .update(updateData)
        .eq("id", item.id);

      if (error) {
        return { ok: false, error: error.message };
      }

      if (current && current.stock_quantity !== item.stock) {
        const diff = item.stock - current.stock_quantity;
        await supabase.from("inventory_logs").insert({
          product_id: item.id,
          changed_by: user.id,
          previous_quantity: current.stock_quantity,
          new_quantity: item.stock,
          change_amount: diff,
          reason: "Owner bulk verified price & inventory",
        });
      }
    }

    revalidateAllStorePaths();
    return { ok: true, count: items.length };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to verify products",
    };
  }
}

export async function deleteProductAction(productId: string) {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (error) return { ok: false, error: error.message };
    revalidateAllStorePaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete product",
    };
  }
}

const categorySchema = z.object({
  id: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(2, "Category name is required").max(80),
  description: z.string().trim().max(400).optional().nullable(),
  image_url: z.string().trim().max(500).optional().nullable(),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export async function saveCategoryAction(input: z.infer<typeof categorySchema>) {
  try {
    const { supabase } = await requireAdmin();
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid category" };
    }
    const data = parsed.data;

    if (data.id) {
      const { error } = await supabase
        .from("categories")
        .update({
          name: data.name,
          description: data.description || null,
          image_url: data.image_url || null,
          display_order: data.display_order,
          is_active: data.is_active,
        })
        .eq("id", data.id);
      if (error) return { ok: false, error: error.message };
    } else {
      const baseSlug = slugify(data.name) || "category";
      const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 5)}`;
      const { error } = await supabase.from("categories").insert({
        name: data.name,
        slug,
        description: data.description || null,
        image_url: data.image_url || null,
        display_order: data.display_order,
        is_active: data.is_active,
      });
      if (error) return { ok: false, error: error.message };
    }

    revalidateAllStorePaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save category",
    };
  }
}

export async function deleteCategoryAction(categoryId: string) {
  try {
    const { supabase } = await requireAdmin();
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", categoryId);

    if ((count ?? 0) > 0) {
      return {
        ok: false,
        error: `Cannot delete category because it still contains ${count} product(s). Reassign or delete those products first, or disable the category instead.`,
      };
    }

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId);
    if (error) return { ok: false, error: error.message };

    revalidateAllStorePaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete category",
    };
  }
}

export async function toggleCategoryStatusAction(
  categoryId: string,
  isActive: boolean
) {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("categories")
      .update({ is_active: isActive })
      .eq("id", categoryId);
    if (error) return { ok: false, error: error.message };
    revalidateAllStorePaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update category",
    };
  }
}

export async function adjustStockAction(input: {
  productId: string;
  newQuantity: number;
  reason?: string;
}) {
  try {
    const { supabase } = await requireAdmin();
    if (!Number.isInteger(input.newQuantity) || input.newQuantity < 0) {
      return { ok: false, error: "Stock quantity must be a non-negative integer." };
    }

    const { error } = await supabase.rpc("adjust_product_stock", {
      p_product_id: input.productId,
      p_new_quantity: input.newQuantity,
      p_reason: input.reason?.trim() || "Inventory adjustment",
    });

    if (error) return { ok: false, error: error.message };

    revalidateAllStorePaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to adjust stock",
    };
  }
}

export async function updateOrderStatusAction(input: {
  orderId: string;
  status: OrderStatus;
  deductStock?: boolean;
}) {
  try {
    const { supabase } = await requireAdmin();

    const { data: order, error: fetchError } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", input.orderId)
      .single();

    if (fetchError || !order) {
      return { ok: false, error: "Order not found." };
    }

    if (input.deductStock && !order.stock_deducted) {
      const items = (order.order_items ?? []) as Array<{
        product_id: string | null;
        quantity: number;
      }>;

      for (const item of items) {
        if (!item.product_id) continue;
        const { data: product } = await supabase
          .from("products")
          .select("stock_quantity")
          .eq("id", item.product_id)
          .single();

        if (product) {
          const nextQty = Math.max(0, product.stock_quantity - item.quantity);
          await supabase.rpc("adjust_product_stock", {
            p_product_id: item.product_id,
            p_new_quantity: nextQty,
            p_reason: `Order ${order.order_number} confirmed by owner`,
          });
        }
      }
    }

    const { error } = await supabase
      .from("orders")
      .update({
        status: input.status,
        stock_deducted: input.deductStock ? true : order.stock_deducted,
      })
      .eq("id", input.orderId);

    if (error) return { ok: false, error: error.message };

    revalidateAllStorePaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update order",
    };
  }
}

export async function toggleStoreOnlineAction(isOnline: boolean) {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("store_settings")
      .update({ is_online: isOnline })
      .eq("singleton_key", true);

    if (error) return { ok: false, error: error.message };
    revalidateAllStorePaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update store status",
    };
  }
}

const storeSettingsSchema = z.object({
  shop_name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(1000),
  logo_url: z.string().trim().min(1).max(500),
  balaji_image_url: z.string().trim().min(1).max(500),
  whatsapp_number: z.string().trim().min(10).max(20),
  contact_number: z.string().trim().min(6).max(30),
  email: z.string().trim().email().or(z.literal("")),
  address: z.string().trim().min(5).max(400),
  opening_time: z.string().trim().min(3).max(20),
  closing_time: z.string().trim().min(3).max(20),
  opening_hours_label: z.string().trim().min(3).max(120),
  is_online: z.boolean(),
  offline_message: z.string().trim().min(5).max(500),
  announcement_text: z.string().trim().max(300),
  announcement_active: z.boolean(),
  facebook_url: z.string().trim().max(300).optional().nullable(),
  instagram_url: z.string().trim().max(300).optional().nullable(),
  google_maps_url: z.string().trim().max(500).optional().nullable(),
});

export async function saveStoreSettingsAction(
  input: z.infer<typeof storeSettingsSchema>
) {
  try {
    const { supabase } = await requireAdmin();
    const parsed = storeSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Invalid settings" };
    }
    const data = parsed.data;
    const normalizedWhatsApp = sanitizePhoneForWhatsApp(data.whatsapp_number);

    const { error } = await supabase
      .from("store_settings")
      .update({
        shop_name: data.shop_name,
        tagline: data.tagline,
        description: data.description,
        logo_url: data.logo_url,
        balaji_image_url: data.balaji_image_url,
        whatsapp_number: normalizedWhatsApp,
        contact_number: data.contact_number,
        email: data.email,
        address: data.address,
        opening_time: data.opening_time,
        closing_time: data.closing_time,
        opening_hours_label: data.opening_hours_label,
        is_online: data.is_online,
        offline_message: data.offline_message,
        announcement_text: data.announcement_text,
        announcement_active: data.announcement_active,
        facebook_url: data.facebook_url || null,
        instagram_url: data.instagram_url || null,
        google_maps_url: data.google_maps_url || null,
      })
      .eq("singleton_key", true);

    if (error) return { ok: false, error: error.message };

    revalidateAllStorePaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save store settings",
    };
  }
}
