import React from "react";
import type { Metadata } from "next";
import { CategoriesPageClient } from "@/components/store/CategoriesPageClient";

export const metadata: Metadata = {
  title: "Grocery Categories",
  description:
    "Explore rice, dals, atta, cooking oils, spices, dairy, snacks, dry fruits, and household essentials at Sri Balaji Kirana.",
};

export default function CategoriesPage() {
  return <CategoriesPageClient />;
}
