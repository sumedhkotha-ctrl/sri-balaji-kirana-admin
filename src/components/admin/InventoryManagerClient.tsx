"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  History,
  Loader2,
  Minus,
  Plus,
  Search,
} from "lucide-react";
import { adjustStockAction } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { InventoryLog, Product } from "@/types/database";

interface InventoryManagerClientProps {
  products: Product[];
  logs: InventoryLog[];
}

export function InventoryManagerClient({
  products,
  logs,
}: InventoryManagerClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [editingQty, setEditingQty] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (lowStockOnly && p.stock_quantity > p.min_stock_level) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, searchTerm, lowStockOnly]);

  const handleSetStock = async (
    product: Product,
    nextQuantity: number,
    reason: string
  ) => {
    const clamped = Math.max(0, Math.floor(nextQuantity));
    setSavingId(product.id);
    const res = await adjustStockAction({
      productId: product.id,
      newQuantity: clamped,
      reason,
    });
    setSavingId(null);

    if (!res.ok) {
      toast.error(res.error || "Failed to update inventory");
      return;
    }

    setEditingQty((prev) => {
      const next = { ...prev };
      delete next[product.id];
      return next;
    });

    if (clamped === 0) {
      toast.warning(`${product.name} stock set to 0 — marked unavailable.`);
    } else {
      toast.success(`Updated ${product.name} stock to ${clamped}`);
    }
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
          Inventory & Stock Control
        </h1>
        <p className="text-sm text-[#5c635e]">
          Update stock quantities easily. Products reaching 0 stock are
          automatically marked unavailable on the store.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#e4dcc8] bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5c635e]" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search inventory items..."
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2.5 text-xs font-semibold text-[#14452f]">
          <Switch
            checked={lowStockOnly}
            onCheckedChange={setLowStockOnly}
            id="low-stock-filter"
          />
          <label htmlFor="low-stock-filter" className="cursor-pointer">
            Show Low Stock & Out-of-Stock Only
          </label>
        </div>
      </div>

      {/* Inventory Table (Responsive cards on mobile, table on desktop) */}
      <div className="overflow-hidden rounded-2xl border border-[#e4dcc8] bg-white shadow-xs">
        <div className="hidden md:grid grid-cols-12 gap-4 border-b border-[#f2ece0] bg-[#faf6ec] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#14452f]">
          <div className="col-span-4">Product</div>
          <div className="col-span-2">Current Stock</div>
          <div className="col-span-2">Min Level</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2 text-right">Quick Adjust</div>
        </div>

        <div className="divide-y divide-[#f2ece0]">
          {filtered.map((product) => {
            const isOut = product.stock_quantity === 0 || !product.is_available;
            const isLow =
              product.stock_quantity > 0 &&
              product.stock_quantity <= product.min_stock_level;
            const draftVal =
              editingQty[product.id] ?? String(product.stock_quantity);
            const busy = savingId === product.id;

            return (
              <div
                key={product.id}
                className="grid grid-cols-1 md:grid-cols-12 items-center gap-4 px-4 py-4 sm:px-5"
              >
                <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#e4dcc8] bg-[#faf6ec]">
                    <Image
                      src={product.image_url || "/images/hero-kirana.jpg"}
                      alt={product.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#14452f] truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#5c635e]">
                      Unit: {product.unit}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-2 flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    aria-label={`Stock quantity for ${product.name}`}
                    value={draftVal}
                    onChange={(e) =>
                      setEditingQty((prev) => ({
                        ...prev,
                        [product.id]: e.target.value,
                      }))
                    }
                    className="h-9 w-24 text-sm font-bold"
                  />
                  {draftVal !== String(product.stock_quantity) && (
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        handleSetStock(
                          product,
                          Number(draftVal),
                          "Direct stock count update"
                        )
                      }
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        "Save"
                      )}
                    </Button>
                  )}
                </div>

                <div className="md:col-span-2 text-xs text-[#5c635e]">
                  <span className="md:hidden font-semibold">Min level: </span>
                  {product.min_stock_level} {product.unit}
                </div>

                <div className="md:col-span-2 flex items-center gap-2">
                  {isOut ? (
                    <Badge variant="destructive">Unavailable</Badge>
                  ) : isLow ? (
                    <Badge variant="warning">
                      <AlertTriangle className="h-3 w-3" /> Low Stock
                    </Badge>
                  ) : (
                    <Badge variant="success">Available</Badge>
                  )}
                </div>

                <div className="md:col-span-2 flex items-center md:justify-end gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy || product.stock_quantity === 0}
                    onClick={() =>
                      handleSetStock(
                        product,
                        product.stock_quantity - 1,
                        "Quick -1 adjustment"
                      )
                    }
                    aria-label={`Decrease stock for ${product.name}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busy}
                    onClick={() =>
                      handleSetStock(
                        product,
                        product.stock_quantity + 5,
                        "Quick +5 restock"
                      )
                    }
                  >
                    <Plus className="h-3.5 w-3.5" />5
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Audit Log */}
      <section className="rounded-2xl border border-[#e4dcc8] bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#14452f]" />
          <h2 className="text-base font-bold text-[#14452f]">
            Recent Inventory Audit Log
          </h2>
        </div>

        {logs.length === 0 ? (
          <p className="text-sm text-[#5c635e]">No stock adjustments logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#f2ece0] text-[#5c635e]">
                <tr>
                  <th className="py-2 pr-4">Product</th>
                  <th className="py-2 pr-4">Previous</th>
                  <th className="py-2 pr-4">Change</th>
                  <th className="py-2 pr-4">New Stock</th>
                  <th className="py-2 pr-4">Reason</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2ece0]">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-semibold text-[#14452f]">
                      {log.product?.name ?? "Deleted Product"}
                    </td>
                    <td className="py-2.5 pr-4">{log.previous_quantity}</td>
                    <td
                      className={`py-2.5 pr-4 font-bold ${
                        log.change_amount >= 0
                          ? "text-emerald-700"
                          : "text-red-700"
                      }`}
                    >
                      {log.change_amount >= 0 ? "+" : ""}
                      {log.change_amount}
                    </td>
                    <td className="py-2.5 pr-4 font-bold">
                      {log.new_quantity}
                    </td>
                    <td className="py-2.5 pr-4 text-[#5c635e]">{log.reason}</td>
                    <td className="py-2.5 text-[#5c635e]">
                      {new Date(log.created_at).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
