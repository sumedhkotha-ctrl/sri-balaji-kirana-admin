"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  ShoppingCart,
  X,
  Clock,
  Sparkles,
} from "lucide-react";
import { BalajiBranding } from "@/components/brand/BalajiBranding";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "All Products" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function StoreHeader() {
  const { settings, totalCartItems } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#e4dcc8] bg-white/95 backdrop-blur-md shadow-xs">
      {/* Top Announcement & Store Hours Strip */}
      <div className="bg-[#14452f] text-[#faf6ec] text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#e5c158]" />
            <p className="truncate font-medium">
              {settings.announcement_active && settings.announcement_text
                ? settings.announcement_text
                : `${settings.shop_name} — ${settings.tagline}`}
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-[#f5edd6]">
              <Clock className="h-3.5 w-3.5 text-[#e5c158]" />
              {settings.opening_hours_label}
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="shrink-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14452f]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <BalajiBranding
            shopName={settings.shop_name}
            tagline={settings.tagline}
            imageUrl={settings.balaji_image_url || settings.logo_url}
            variant="header"
          />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-[#f5edd6] text-[#14452f]"
                    : "text-[#1f2421] hover:bg-[#faf6ec] hover:text-[#14452f]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-xs items-center relative"
        >
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#5c635e]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search rice, dal, oil, spices..."
            aria-label="Search groceries"
            className="h-10 w-full rounded-xl border border-[#d9ceb4] bg-[#faf6ec]/70 pl-9 pr-3 text-sm text-[#1f2421] placeholder:text-[#7c827d] focus:bg-white focus:border-[#14452f] focus:outline-none focus:ring-2 focus:ring-[#14452f]/20"
          />
        </form>

        {/* Right Actions: Availability Status + Cart + Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <span
            title={
              settings.is_online
                ? "Store is accepting online WhatsApp orders"
                : settings.offline_message
            }
            className={cn(
              "hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border",
              settings.is_online
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-red-50 text-red-700 border-red-200"
            )}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                settings.is_online ? "bg-emerald-500 animate-pulse" : "bg-red-500"
              )}
            />
            {settings.is_online ? "Accepting Orders" : "Store Offline"}
          </span>

          <Link
            href="/cart"
            aria-label={`Shopping cart with ${totalCartItems} items`}
            className="relative inline-flex items-center gap-2 rounded-xl bg-[#14452f] px-3.5 py-2 text-sm font-semibold text-[#faf6ec] shadow-sm transition hover:bg-[#0f3624]"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d4a017] px-1.5 text-xs font-bold text-[#1f2421]">
              {totalCartItems}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#e4dcc8] bg-[#faf6ec] text-[#14452f]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Search & Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#e4dcc8] bg-[#fffdf8] px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5c635e]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search rice, dal, spices, oil..."
              className="h-10 w-full rounded-xl border border-[#d9ceb4] bg-white pl-9 pr-3 text-sm text-[#1f2421] focus:border-[#14452f] focus:outline-none"
            />
          </form>

          <div className="flex items-center justify-between rounded-xl bg-[#f5edd6]/70 px-3 py-2 text-xs">
            <span className="font-semibold text-[#14452f]">Store Status</span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 font-semibold",
                settings.is_online ? "text-emerald-700" : "text-red-700"
              )}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  settings.is_online ? "bg-emerald-500" : "bg-red-500"
                )}
              />
              {settings.is_online ? "Online • Accepting Orders" : "Offline"}
            </span>
          </div>

          <nav className="grid grid-cols-1 gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "bg-[#14452f] text-[#faf6ec]"
                      : "text-[#1f2421] hover:bg-[#f5edd6]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
