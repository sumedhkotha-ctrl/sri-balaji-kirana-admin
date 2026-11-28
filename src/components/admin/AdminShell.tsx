"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Power,
  Settings,
  ShoppingBag,
  X,
} from "lucide-react";
import { BalajiBranding } from "@/components/brand/BalajiBranding";
import { Badge } from "@/components/ui/badge";
import { logoutAdminAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import type { StoreSettings } from "@/types/database";

const ADMIN_NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/catalogue-review", label: "Catalogue Review (300)", icon: Package },
  { href: "/admin/products", label: "Products", icon: FolderTree },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  {
    href: "/admin/settings#availability",
    label: "Store Availability",
    icon: Power,
  },
  { href: "/admin/settings#general", label: "Store Settings", icon: Settings },
];

interface AdminShellProps {
  settings: StoreSettings;
  adminEmail?: string;
  children: React.ReactNode;
}

export function AdminShell({
  settings,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col bg-[#14452f] text-[#faf6ec]">
      <div className="border-b border-white/10 p-5">
        <BalajiBranding
          shopName={settings.shop_name}
          imageUrl={settings.balaji_image_url || settings.logo_url}
          variant="admin-sidebar"
        />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {ADMIN_NAV.map((item) => {
          const baseHref = item.href.split("#")[0];
          const active = pathname === baseHref && !item.href.includes("#general");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-[#d4a017] text-[#1f2421] font-bold shadow-xs"
                  : "text-[#e4dcc8] hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#e5c158] hover:bg-white/10"
        >
          <span>View Customer Store</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        {adminEmail && (
          <p className="truncate px-1 text-[11px] text-[#c9bfa4]">
            Signed in: {adminEmail}
          </p>
        )}

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl bg-red-950/50 px-3.5 py-2.5 text-xs font-semibold text-red-200 hover:bg-red-900/70 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#faf6ec]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-white/80 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#e4dcc8] bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin navigation"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#e4dcc8] bg-[#faf6ec] text-[#14452f]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-bold text-[#14452f]">
                {settings.shop_name} — Owner Admin
              </p>
              <p className="text-[11px] text-[#5c635e] hidden sm:block">
                Changes made here update the live customer storefront immediately
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={settings.is_online ? "success" : "destructive"}>
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  settings.is_online ? "bg-emerald-500" : "bg-red-500"
                )}
              />
              {settings.is_online ? "Store ONLINE" : "Store OFFLINE"}
            </Badge>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
