import React from "react";
import { getCategories, getProducts } from "@/lib/supabase/queries";
import { CategoriesManagerClient } from "@/components/admin/CategoriesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const [categories, products] = await Promise.all([
    getCategories({ includeInactive: true }),
    getProducts({ includeInactiveCategories: true }),
  ]);

  return (
    <CategoriesManagerClient categories={categories} products={products} />
  );
}
