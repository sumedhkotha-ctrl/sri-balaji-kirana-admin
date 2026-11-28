import React from "react";
import type { Metadata } from "next";
import { CartPageClient } from "@/components/store/CartPageClient";

export const metadata: Metadata = {
  title: "Shopping Cart & WhatsApp Order",
  description:
    "Review your grocery cart and send your order directly to Sri Balaji Kirana on WhatsApp.",
};

export default function CartPage() {
  return <CartPageClient />;
}
