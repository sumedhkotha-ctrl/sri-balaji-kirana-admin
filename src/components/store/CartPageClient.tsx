"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/utils";
import type { FulfillmentType } from "@/types/database";

interface PreparedWhatsAppOrder {
  orderNumber: string;
  totalAmount: number;
  whatsappMessage: string;
  whatsappUrl: string;
}

export function CartPageClient() {
  const {
    settings,
    cart,
    totalCartItems,
    cartTotalAmount,
    updateQuantity,
    removeFromCart,
    clearCart,
    refreshStoreData,
  } = useStore();

  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType>("delivery");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [preparedOrder, setPreparedOrder] =
    useState<PreparedWhatsAppOrder | null>(null);

  const unavailableItems = useMemo(
    () =>
      cart.filter(
        (item) =>
          !item.isAvailable || item.maxStock <= 0 || item.quantity > item.maxStock
      ),
    [cart]
  );

  const canCheckout =
    settings.is_online && cart.length > 0 && unavailableItems.length === 0;

  const handleOpenCheckout = async () => {
    setSubmitError(null);
    setPreparedOrder(null);
    await refreshStoreData();
    setCheckoutOpen(true);
  };

  const handleCreateWhatsAppOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!settings.is_online) {
      setSubmitError(
        settings.offline_message ||
          "Sorry! We are currently not accepting online orders."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          fulfillmentType,
          deliveryAddress:
            fulfillmentType === "delivery" ? deliveryAddress : null,
          notes,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        await refreshStoreData();
        setSubmitError(data.error || "Unable to prepare WhatsApp order.");
        toast.error(data.error || "Order validation failed.");
        return;
      }

      setPreparedOrder({
        orderNumber: data.orderNumber,
        totalAmount: data.totalAmount,
        whatsappMessage: data.whatsappMessage,
        whatsappUrl: data.whatsappUrl,
      });

      toast.success(
        "Order summary ready! Click 'Open WhatsApp' and send the message to submit."
      );
    } catch {
      setSubmitError("Network error while validating your cart. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!preparedOrder) return;
    try {
      await navigator.clipboard.writeText(preparedOrder.whatsappMessage);
      toast.success("Order message copied to clipboard");
    } catch {
      toast.error("Could not copy automatically");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14452f] hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continue Shopping
          </Link>
          <h1 className="font-serif text-3xl font-bold text-[#14452f]">
            Your Grocery Cart
          </h1>
          <p className="text-sm text-[#5c635e] mt-0.5">
            {totalCartItems} {totalCartItems === 1 ? "item" : "items"} selected
          </p>
        </div>

        {cart.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setClearDialogOpen(true)}
            className="self-start sm:self-auto text-red-700 border-red-200 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </Button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#d9ceb4] bg-white p-12 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f5edd6] text-[#14452f]">
            <ShoppingCart className="h-8 w-8" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#14452f]">
            Your grocery cart is empty
          </h2>
          <p className="mx-auto max-w-md text-sm text-[#5c635e]">
            Browse rice, dals, spices, cooking oils, dairy, and everyday items to
            prepare your WhatsApp order.
          </p>
          <Button asChild size="lg">
            <Link href="/products">Browse Products</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Items List */}
          <div className="lg:col-span-8 space-y-4">
            {unavailableItems.length > 0 && (
              <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                <AlertCircle className="h-5 w-5 shrink-0 text-red-700 mt-0.5" />
                <div>
                  <p className="font-bold">
                    Some items in your cart are unavailable or exceed stock
                  </p>
                  <p className="text-xs mt-0.5 text-red-800">
                    Please adjust quantities or remove unavailable items before
                    ordering via WhatsApp.
                  </p>
                </div>
              </div>
            )}

            <div className="divide-y divide-[#f2ece0] rounded-2xl border border-[#e4dcc8] bg-white shadow-xs">
              {cart.map((item) => {
                const itemUnavailable = !item.isAvailable || item.maxStock <= 0;
                const exceedsStock = item.quantity > item.maxStock;
                const subtotal = item.price * item.quantity;

                return (
                  <div
                    key={item.productId}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#e4dcc8] bg-[#faf6ec]">
                        <Image
                          src={item.imageUrl || "/images/hero-kirana.jpg"}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="text-base font-bold text-[#14452f] truncate">
                          {item.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5c635e]">
                          <span className="rounded bg-[#f5edd6] px-2 py-0.5 font-semibold text-[#14452f]">
                            {item.unit}
                          </span>
                          <span>Unit price: {formatINR(item.price)}</span>
                        </div>
                        {itemUnavailable && (
                          <Badge variant="destructive" className="mt-1">
                            Currently Unavailable
                          </Badge>
                        )}
                        {!itemUnavailable && exceedsStock && (
                          <Badge variant="warning" className="mt-1">
                            Only {item.maxStock} left in stock
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      {/* Quantity Stepper */}
                      <div className="inline-flex items-center rounded-xl border border-[#d9ceb4] bg-[#faf6ec] p-0.5">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.name}`}
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#14452f] hover:bg-white cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-bold text-[#1f2421]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.name}`}
                          disabled={
                            !settings.is_online ||
                            itemUnavailable ||
                            item.quantity >= item.maxStock
                          }
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#14452f] hover:bg-white disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-20">
                        <p className="text-base font-extrabold text-[#14452f]">
                          {formatINR(subtotal)}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromCart(item.productId)}
                        className="rounded-lg p-2 text-[#7c827d] hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Summary Card */}
          <aside className="lg:col-span-4 rounded-2xl border border-[#e4dcc8] bg-white p-6 shadow-xs space-y-5 sticky top-28">
            <h2 className="font-serif text-xl font-bold text-[#14452f]">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-sm border-y border-[#f2ece0] py-4">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-start justify-between gap-2 text-[#4b524d]"
                >
                  <span className="line-clamp-1">
                    {item.name} ({item.unit}) × {item.quantity}
                  </span>
                  <span className="font-semibold text-[#1f2421] shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-sm text-[#4b524d]">
                <span>Subtotal ({totalCartItems} {totalCartItems === 1 ? "item" : "items"})</span>
                <span className="font-semibold text-[#1f2421]">{formatINR(cartTotalAmount)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-[#4b524d]">
                <span>Delivery Fee (Cash on Delivery)</span>
                {cartTotalAmount > 999 ? (
                  <span className="font-semibold text-emerald-700">₹0 (Free Delivery)</span>
                ) : (
                  <span className="font-semibold text-[#1f2421]">₹30</span>
                )}
              </div>
              {cartTotalAmount <= 999 ? (
                <p className="text-[11px] text-[#926c0c] bg-[#fef3c7]/60 rounded-lg px-2.5 py-1.5">
                  Add {formatINR(1000 - cartTotalAmount)} more for <strong>Free Delivery</strong> (orders above ₹999).
                </p>
              ) : (
                <p className="text-[11px] text-emerald-700 bg-emerald-50 rounded-lg px-2.5 py-1.5">
                  You unlocked <strong>Free Delivery</strong> on orders above ₹999!
                </p>
              )}
              <div className="flex items-center justify-between border-t border-[#f2ece0] pt-3">
                <p className="text-base font-bold text-[#14452f]">Total Amount</p>
                <p className="text-2xl font-extrabold text-[#14452f]">
                  {formatINR(cartTotalAmount + (cartTotalAmount > 999 ? 0 : 30))}
                </p>
              </div>
            </div>

            {!settings.is_online ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 space-y-1">
                <p className="font-bold">WhatsApp Ordering Disabled</p>
                <p>{settings.offline_message}</p>
              </div>
            ) : (
              <Button
                type="button"
                size="lg"
                variant="whatsapp"
                className="w-full rounded-xl"
                disabled={!canCheckout}
                onClick={handleOpenCheckout}
              >
                <MessageCircle className="h-5 w-5" />
                Order via WhatsApp
              </Button>
            )}

            <p className="text-[11px] leading-relaxed text-[#5c635e]">
              No online payment required. Your order is submitted only after you
              send the pre-filled message in WhatsApp and the shop owner confirms it.
            </p>
          </aside>
        </div>
      )}

      {/* Clear Cart Confirmation Dialog */}
      <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear shopping cart?</DialogTitle>
            <DialogDescription>
              This will remove all {totalCartItems} grocery items from your cart.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setClearDialogOpen(false)}
            >
              Keep Items
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                clearCart();
                setClearDialogOpen(false);
                toast.info("Cart cleared");
              }}
            >
              Clear Cart
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* WhatsApp Checkout Dialog */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {preparedOrder
                ? "Send Your Order on WhatsApp"
                : "Complete Your Order Details"}
            </DialogTitle>
            <DialogDescription>
              {preparedOrder
                ? "Important: Your order is NOT confirmed until you send this message in WhatsApp."
                : "Enter your contact and delivery preference to generate your WhatsApp order."}
            </DialogDescription>
          </DialogHeader>

          {!preparedOrder ? (
            <form onSubmit={handleCreateWhatsAppOrder} className="space-y-4">
              {submitError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="cust-name"
                    className="text-xs font-semibold text-[#14452f]"
                  >
                    Your Full Name *
                  </label>
                  <Input
                    id="cust-name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="cust-phone"
                    className="text-xs font-semibold text-[#14452f]"
                  >
                    Phone / WhatsApp Number *
                  </label>
                  <Input
                    id="cust-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#14452f]">
                  Fulfillment Preference *
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("delivery")}
                    className={`rounded-xl border p-3 text-left text-xs font-semibold transition cursor-pointer ${
                      fulfillmentType === "delivery"
                        ? "border-[#14452f] bg-[#f5edd6] text-[#14452f]"
                        : "border-[#e4dcc8] bg-white text-[#5c635e]"
                    }`}
                  >
                    Home Delivery
                    <span className="block font-normal text-[11px] mt-0.5">
                      Delivered to your doorstep
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("pickup")}
                    className={`rounded-xl border p-3 text-left text-xs font-semibold transition cursor-pointer ${
                      fulfillmentType === "pickup"
                        ? "border-[#14452f] bg-[#f5edd6] text-[#14452f]"
                        : "border-[#e4dcc8] bg-white text-[#5c635e]"
                    }`}
                  >
                    Store Pickup
                    <span className="block font-normal text-[11px] mt-0.5">
                      Collect directly at counter
                    </span>
                  </button>
                </div>
              </div>

              {fulfillmentType === "delivery" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="cust-address"
                    className="text-xs font-semibold text-[#14452f]"
                  >
                    Delivery Address *
                  </label>
                  <Textarea
                    id="cust-address"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House/Flat No., Street, Landmark..."
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="cust-notes"
                  className="text-xs font-semibold text-[#14452f]"
                >
                  Additional Notes (Optional)
                </label>
                <Input
                  id="cust-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any brand preference or delivery timing note"
                />
              </div>

              <div className="rounded-xl border border-[#e4dcc8] bg-[#faf6ec] p-3.5 text-xs space-y-1.5">
                <p className="font-bold text-[#14452f]">
                  Order Summary ({totalCartItems} items)
                </p>
                {cart.map((i, idx) => (
                  <div key={i.productId} className="flex justify-between">
                    <span>
                      {idx + 1}. {i.name} - {i.unit} × {i.quantity}
                    </span>
                    <span className="font-semibold">
                      {formatINR(i.price * i.quantity)}
                    </span>
                  </div>
                ))}
                <div className="border-t border-[#e4dcc8] pt-1.5 flex justify-between font-bold text-[#14452f] text-sm">
                  <span>Total Amount</span>
                  <span>{formatINR(cartTotalAmount)}</span>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCheckoutOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="whatsapp"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying Stock & Prices...
                    </>
                  ) : (
                    <>
                      <MessageCircle className="h-4 w-4" />
                      Generate WhatsApp Order
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                <div>
                  <p className="font-bold">
                    Reference {preparedOrder.orderNumber} — Pending WhatsApp
                    Confirmation
                  </p>
                  <p className="mt-0.5">
                    Please tap <strong>Open WhatsApp & Send Message</strong> below.
                    Your order is only submitted after you press Send inside WhatsApp.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#e4dcc8] bg-[#faf6ec] p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#14452f]">
                    WhatsApp Message Preview
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#14452f] hover:underline cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Text
                  </button>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs text-[#1f2421] leading-relaxed max-h-56 overflow-y-auto">
                  {preparedOrder.whatsappMessage}
                </pre>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <a
                  href={preparedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 h-11 items-center justify-center gap-2 rounded-xl bg-[#15803d] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#166534] transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  Open WhatsApp & Send Order
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    clearCart();
                    setCheckoutOpen(false);
                    toast.info("Cart cleared after launching WhatsApp.");
                  }}
                >
                  Done & Clear Cart
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
