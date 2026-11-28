"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, MessageCircle, ShoppingBag } from "lucide-react";
import { updateOrderStatusAction } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/database";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_whatsapp_confirmation: "Pending WhatsApp Confirmation",
  confirmed_by_owner: "Confirmed by Owner",
  preparing: "Preparing",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};

const STATUS_BADGE_VARIANT: Record<
  OrderStatus,
  "gold" | "success" | "warning" | "default" | "destructive"
> = {
  pending_whatsapp_confirmation: "gold",
  confirmed_by_owner: "default",
  preparing: "warning",
  ready: "success",
  completed: "success",
  cancelled: "destructive",
};

interface OrdersManagerClientProps {
  orders: Order[];
}

export function OrdersManagerClient({ orders }: OrdersManagerClientProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (
    order: Order,
    nextStatus: OrderStatus,
    deductStock = false
  ) => {
    setUpdatingId(order.id);
    const res = await updateOrderStatusAction({
      orderId: order.id,
      status: nextStatus,
      deductStock,
    });
    setUpdatingId(null);

    if (!res.ok) {
      toast.error(res.error || "Could not update order status");
      return;
    }

    toast.success(
      deductStock
        ? `Order ${order.order_number} confirmed and stock updated`
        : `Order ${order.order_number} marked ${STATUS_LABELS[nextStatus]}`
    );
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
            WhatsApp Orders & Status Tracking
          </h1>
          <p className="text-sm text-[#5c635e]">
            Orders created via WhatsApp checkout start as{" "}
            <strong>Pending WhatsApp Confirmation</strong> until you confirm them.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-[#d9ceb4] bg-white px-3 text-sm text-[#1f2421] self-start sm:self-auto"
        >
          <option value="all">All Orders ({orders.length})</option>
          {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d9ceb4] bg-white p-12 text-center space-y-2">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#926c0c]" />
          <p className="font-bold text-[#14452f]">No order records found</p>
          <p className="text-sm text-[#5c635e]">
            Real customer WhatsApp order attempts will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const busy = updatingId === order.id;
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-[#e4dcc8] bg-white p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#f2ece0] pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-[#14452f]">
                        {order.order_number}
                      </span>
                      <Badge variant={STATUS_BADGE_VARIANT[order.status]}>
                        {STATUS_LABELS[order.status]}
                      </Badge>
                      {order.stock_deducted && (
                        <Badge variant="outline">Stock Deducted</Badge>
                      )}
                    </div>
                    <p className="text-sm font-bold text-[#1f2421]">
                      {order.customer_name} • {order.customer_phone}
                    </p>
                    <p className="text-xs text-[#5c635e]">
                      {order.fulfillment_type === "pickup"
                        ? "Store Pickup"
                        : `Delivery: ${order.delivery_address || "N/A"}`}{" "}
                      • {new Date(order.created_at).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-[#5c635e]">
                        {order.item_count} items
                      </p>
                      <p className="text-xl font-extrabold text-[#14452f]">
                        {formatINR(order.total_amount)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Items */}
                {order.order_items && order.order_items.length > 0 && (
                  <div className="rounded-xl bg-[#faf6ec] p-3.5 text-xs space-y-1.5">
                    {order.order_items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between"
                      >
                        <span>
                          {item.product_name} ({item.unit}) × {item.quantity}
                        </span>
                        <span className="font-bold text-[#14452f]">
                          {formatINR(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {order.notes && (
                  <p className="text-xs text-[#5c635e]">
                    <strong>Customer Note:</strong> {order.notes}
                  </p>
                )}

                {/* Owner Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === "pending_whatsapp_confirmation" && (
                      <Button
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          handleStatusChange(order, "confirmed_by_owner", true)
                        }
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm & Deduct Stock
                      </Button>
                    )}

                    <a
                      href={`https://wa.me/${order.customer_phone.replace(
                        /\D/g,
                        ""
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#15803d]/30 bg-emerald-50 px-3 text-xs font-semibold text-[#15803d] hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Message Customer
                    </a>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#5c635e]">Status:</span>
                    <select
                      disabled={busy}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order, e.target.value as OrderStatus)
                      }
                      className="h-8 rounded-lg border border-[#d9ceb4] bg-white px-2.5 text-xs font-semibold text-[#14452f]"
                    >
                      {(Object.keys(STATUS_LABELS) as OrderStatus[]).map(
                        (status) => (
                          <option key={status} value={status}>
                            {STATUS_LABELS[status]}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
