"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR } from "@/lib/utils";

export function MobileFloatingCart() {
  const { totalCartItems, cartTotalAmount, settings } = useStore();
  const pathname = usePathname();

  if (totalCartItems === 0 || pathname === "/cart") {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 md:hidden">
      <Link
        href="/cart"
        className="flex items-center justify-between rounded-2xl bg-[#14452f] px-4 py-3 text-[#faf6ec] shadow-xl ring-2 ring-[#d4a017]/50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d4a017] text-[#1f2421]">
            <ShoppingCart className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#e5c158]">
              {totalCartItems} {totalCartItems === 1 ? "item" : "items"} in cart
            </p>
            <p className="text-sm font-bold">{formatINR(cartTotalAmount)}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold">
          {settings.is_online ? "View Cart" : "Review Cart"}
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </div>
  );
}
