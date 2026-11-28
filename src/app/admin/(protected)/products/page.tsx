import React from "react";
import { getCategories, getProducts } from "@/lib/supabase/queries";
import { ProductsManagerClient } from "@/components/admin/ProductsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ includeInactiveCategories: true }),
    getCategories({ includeInactive: true }),
  ]);

  return <ProductsManagerClient products={products} categories={categories} />;
}
