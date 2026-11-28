import React from "react";
import { getCategories, getProducts } from "@/lib/supabase/queries";
import { CatalogueReviewClient } from "@/components/admin/CatalogueReviewClient";

export const dynamic = "force-dynamic";

export default async function AdminCatalogueReviewPage() {
  const [products, categories] = await Promise.all([
    getProducts({ includeInactiveCategories: true }),
    getCategories({ includeInactive: true }),
  ]);

  return <CatalogueReviewClient products={products} categories={categories} />;
}
