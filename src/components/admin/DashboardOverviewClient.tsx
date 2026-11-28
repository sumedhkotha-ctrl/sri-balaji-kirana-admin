"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  FolderTree,
  Package,
  PackageX,
  Power,
  ShoppingBag,
} from "lucide-react";
import { toggleStoreOnlineAction } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { formatINR } from "@/lib/utils";
import type {
  Category,
  InventoryLog,
  Order,
  Product,
  StoreSettings,
} from "@/types/database";

interface DashboardOverviewClientProps {
  settings: StoreSettings;
  products: Product[];
  categories: Category[];
  orders: Order[];
  inventoryLogs: InventoryLog[];
}

export function DashboardOverviewClient({
  settings,
  products,
  categories,
  orders,
  inventoryLogs,
}: DashboardOverviewClientProps) {
  const router = useRouter();
  const [isOnline, setIsOnline] = useState(settings.is_online);
  const [toggling, setToggling] = useState(false);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const activeProducts = products.filter(
      (p) => p.is_available && p.stock_quantity > 0
    ).length;
    const outOfStockProducts = products.filter(
      (p) => p.stock_quantity === 0 || !p.is_available
    ).length;
    const lowStockProducts = products.filter(
      (p) => p.stock_quantity > 0 && p.stock_quantity <= p.min_stock_level
    );
    const totalCategories = categories.length;

    const categoryBreakdown = categories
      .map((cat) => ({
        id: cat.id,
        name: cat.name,
        count: products.filter((p) => p.category_id === cat.id).length,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return {
      totalProducts,
      activeProducts,
      outOfStockProducts,
      lowStockProducts,
      totalCategories,
      categoryBreakdown,
    };
  }, [products, categories]);

  const handleToggleOnline = async (checked: boolean) => {
    setToggling(true);
    setIsOnline(checked);
    const res = await toggleStoreOnlineAction(checked);
    setToggling(false);

    if (!res.ok) {
      setIsOnline(!checked);
      toast.error(res.error || "Failed to update store status");
      return;
    }

    toast.success(
      checked
        ? "Store is now ONLINE — accepting customer orders"
        : "Store is now OFFLINE — customer ordering paused"
    );
    router.refresh();
  };

  const maxCategoryCount = Math.max(
    1,
    ...stats.categoryBreakdown.map((c) => c.count)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
            Store Dashboard Overview
          </h1>
          <p className="text-sm text-[#5c635e] mt-0.5">
            Live inventory, categories, WhatsApp order intents, and store control.
          </p>
        </div>

        {/* Quick Online/Offline Toggle */}
        <div className="flex items-center gap-3 rounded-2xl border border-[#e4dcc8] bg-white px-4 py-3 shadow-xs">
          <Power
            className={`h-5 w-5 ${
              isOnline ? "text-emerald-700" : "text-red-600"
            }`}
          />
          <div>
            <p className="text-xs font-bold text-[#14452f]">
              Accept Online Orders
            </p>
            <p className="text-[11px] text-[#5c635e]">
              {isOnline ? "Customer cart & WhatsApp active" : "Store offline"}
            </p>
          </div>
          <Switch
            checked={isOnline}
            disabled={toggling}
            onCheckedChange={handleToggleOnline}
            aria-label="Toggle store online or offline"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[
          {
            label: "Total Products",
            value: stats.totalProducts,
            icon: Package,
            tone: "text-[#14452f] bg-[#f5edd6]",
          },
          {
            label: "Active In Stock",
            value: stats.activeProducts,
            icon: CheckCircle2,
            tone: "text-emerald-700 bg-emerald-50",
          },
          {
            label: "Out of Stock",
            value: stats.outOfStockProducts,
            icon: PackageX,
            tone: "text-red-700 bg-red-50",
          },
          {
            label: "Low Stock Alerts",
            value: stats.lowStockProducts.length,
            icon: AlertTriangle,
            tone: "text-amber-700 bg-amber-50",
          },
          {
            label: "Total Categories",
            value: stats.totalCategories,
            icon: FolderTree,
            tone: "text-[#926c0c] bg-[#fef3c7]",
          },
          {
            label: "Store Status",
            value: isOnline ? "ONLINE" : "OFFLINE",
            icon: Power,
            tone: isOnline
              ? "text-emerald-700 bg-emerald-50"
              : "text-red-700 bg-red-50",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-[#e4dcc8] bg-white p-4 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5c635e]">
                {card.label}
              </span>
              <span className={`rounded-lg p-1.5 ${card.tone}`}>
                <card.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#14452f]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inventory by Category Chart */}
        <section className="lg:col-span-6 rounded-2xl border border-[#e4dcc8] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#14452f]">
              Products by Category
            </h2>
            <Link
              href="/admin/categories"
              className="text-xs font-semibold text-[#14452f] hover:underline inline-flex items-center gap-1"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.categoryBreakdown.length === 0 ? (
            <p className="text-sm text-[#5c635e]">
              No categories or products found yet.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.categoryBreakdown.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1f2421]">
                      {item.name}
                    </span>
                    <span className="font-bold text-[#14452f]">
                      {item.count} items
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f5edd6]">
                    <div
                      className="h-full rounded-full bg-[#14452f]"
                      style={{
                        width: `${Math.max(
                          6,
                          Math.round((item.count / maxCategoryCount) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Low Stock Alert List */}
        <section className="lg:col-span-6 rounded-2xl border border-[#e4dcc8] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#14452f]">
              Low Stock Warnings
            </h2>
            <Link
              href="/admin/inventory"
              className="text-xs font-semibold text-[#14452f] hover:underline inline-flex items-center gap-1"
            >
              Update Stock <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800">
              All available products are above their minimum stock threshold.
            </div>
          ) : (
            <div className="divide-y divide-[#f2ece0]">
              {stats.lowStockProducts.slice(0, 6).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#1f2421]">{p.name}</p>
                    <p className="text-xs text-[#5c635e]">
                      Min level: {p.min_stock_level} {p.unit}
                    </p>
                  </div>
                  <Badge variant="warning">
                    {p.stock_quantity} left
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent WhatsApp Order Intents */}
        <section className="lg:col-span-7 rounded-2xl border border-[#e4dcc8] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[#14452f]" />
              <h2 className="text-base font-bold text-[#14452f]">
                Recent WhatsApp Order Intents
              </h2>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#14452f] hover:underline inline-flex items-center gap-1"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="text-sm text-[#5c635e]">
              No customer WhatsApp order intents recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#f2ece0]">
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-[#14452f]">
                      {order.order_number} — {order.customer_name}
                    </p>
                    <p className="text-xs text-[#5c635e]">
                      {order.item_count} items • {order.customer_phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#14452f]">
                      {formatINR(order.total_amount)}
                    </span>
                    <Badge variant="gold">
                      {order.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Inventory Activity */}
        <section className="lg:col-span-5 rounded-2xl border border-[#e4dcc8] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Boxes className="h-4 w-4 text-[#14452f]" />
              <h2 className="text-base font-bold text-[#14452f]">
                Recent Inventory Changes
              </h2>
            </div>
            <Button asChild size="sm" variant="secondary">
              <Link href="/admin/inventory">Manage</Link>
            </Button>
          </div>

          {inventoryLogs.length === 0 ? (
            <p className="text-sm text-[#5c635e]">
              Inventory adjustments will be logged here automatically.
            </p>
          ) : (
            <div className="divide-y divide-[#f2ece0]">
              {inventoryLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-[#1f2421] truncate">
                      {log.product?.name ?? "Product"}
                    </p>
                    <p className="text-[#5c635e] truncate">{log.reason}</p>
                  </div>
                  <span
                    className={`shrink-0 font-bold ${
                      log.change_amount >= 0
                        ? "text-emerald-700"
                        : "text-red-700"
                    }`}
                  >
                    {log.change_amount >= 0 ? "+" : ""}
                    {log.change_amount} ({log.new_quantity})
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
