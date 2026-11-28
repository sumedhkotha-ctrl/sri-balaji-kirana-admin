import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductsCatalogClient } from "@/components/store/ProductsCatalogClient";

export const metadata: Metadata = {
  title: "All Grocery Products",
  description:
    "Browse fresh rice, pulses, cooking oils, spices, dairy, dry fruits, snacks, and household essentials at Sri Balaji Kirana.",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 text-sm text-[#5c635e]">
          Loading grocery catalogue...
        </div>
      }
    >
      <ProductsCatalogClient />
    </Suspense>
  );
}
