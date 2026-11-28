import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatINR,
  sanitizePhoneForWhatsApp,
} from "@/lib/utils";

describe("Sri Balaji Kirana currency and WhatsApp utilities", () => {
  it("formats Indian Rupees cleanly", () => {
    expect(formatINR(300)).toBe("₹300");
    expect(formatINR(1250)).toBe("₹1,250");
    expect(formatINR(45.5)).toBe("₹45.50");
  });

  it("normalizes 10-digit Indian phone numbers for WhatsApp Click-to-Chat", () => {
    expect(sanitizePhoneForWhatsApp("9876543210")).toBe("919876543210");
    expect(sanitizePhoneForWhatsApp("+91 98765-43210")).toBe("919876543210");
  });

  it("builds a complete formatted WhatsApp order message and official wa.me URL", () => {
    const message = buildWhatsAppOrderMessage({
      shopName: "Sri Balaji Kirana",
      orderNumber: "SBK-20261128-1234",
      customerName: "Srinivas Rao",
      customerPhone: "9876543210",
      fulfillmentType: "delivery",
      deliveryAddress: "14-2 Temple Street, Hyderabad",
      items: [
        { name: "Rice", unit: "5 kg", quantity: 1, subtotal: 300 },
        { name: "Sugar", unit: "2 kg", quantity: 1, subtotal: 100 },
        { name: "Cooking Oil", unit: "1 L", quantity: 1, subtotal: 150 },
      ],
      totalAmount: 550,
    });

    expect(message).toContain("Hello Sri Balaji Kirana!");
    expect(message).toContain("Customer Name: Srinivas Rao");
    expect(message).toContain("1. Rice - 5 kg - ₹300");
    expect(message).toContain("Total Amount: ₹550");
    expect(message).toContain("Please confirm my order.");

    const url = buildWhatsAppUrl("9876543210", message);
    expect(url.startsWith("https://wa.me/919876543210?text=")).toBe(true);
  });
});

describe("POST /api/orders server security and validation", () => {
  const validProdId = "11111111-1111-4111-8111-111111111111";

  beforeEach(() => {
    vi.resetModules();
  });

  it("blocks orders with 403 when store is OFFLINE in database", async () => {
    vi.doMock("@/lib/supabase/server", () => ({
      createServiceRoleClient: () => ({
        from: (table: string) => {
          if (table === "store_settings") {
            return {
              select: () => ({
                limit: () => ({
                  maybeSingle: async () => ({
                    data: {
                      shop_name: "Sri Balaji Kirana",
                      is_online: false,
                      offline_message: "Store closed for online orders",
                      whatsapp_number: "919876543210",
                    },
                    error: null,
                  }),
                }),
              }),
            };
          }
          return {};
        },
      }),
      createServerSupabaseClient: async () => null,
    }));

    const { POST } = await import("@/app/api/orders/route");
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Ravi",
        customerPhone: "9876543210",
        fulfillmentType: "pickup",
        items: [{ productId: validProdId, quantity: 1 }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.code).toBe("STORE_OFFLINE");
  });

  it("rejects quantities exceeding available stock with 409", async () => {
    vi.doMock("@/lib/supabase/server", () => ({
      createServiceRoleClient: () => ({
        from: (table: string) => {
          if (table === "store_settings") {
            return {
              select: () => ({
                limit: () => ({
                  maybeSingle: async () => ({
                    data: {
                      shop_name: "Sri Balaji Kirana",
                      is_online: true,
                      whatsapp_number: "919876543210",
                    },
                    error: null,
                  }),
                }),
              }),
            };
          }
          if (table === "products") {
            return {
              select: () => ({
                in: async () => ({
                  data: [
                    {
                      id: validProdId,
                      name: "Sona Masoori Rice",
                      unit: "5 kg",
                      price: 310,
                      stock_quantity: 2,
                      is_available: true,
                      category: { is_active: true },
                    },
                  ],
                  error: null,
                }),
              }),
            };
          }
          return {};
        },
      }),
      createServerSupabaseClient: async () => null,
    }));

    const { POST } = await import("@/app/api/orders/route");
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Ravi",
        customerPhone: "9876543210",
        fulfillmentType: "pickup",
        items: [{ productId: validProdId, quantity: 5 }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(409);
    const json = await res.json();
    expect(json.code).toBe("STOCK_OR_AVAILABILITY_CHANGED");
  });

  it("computes authoritative prices from DB and sets pending_whatsapp_confirmation status", async () => {
    const insertOrderMock = vi.fn().mockReturnValue({
      select: () => ({
        single: async () => ({
          data: { id: "99999999-9999-4999-8999-999999999999" },
          error: null,
        }),
      }),
    });
    const insertItemsMock = vi.fn().mockResolvedValue({ error: null });

    vi.doMock("@/lib/supabase/server", () => ({
      createServiceRoleClient: () => ({
        from: (table: string) => {
          if (table === "store_settings") {
            return {
              select: () => ({
                limit: () => ({
                  maybeSingle: async () => ({
                    data: {
                      shop_name: "Sri Balaji Kirana",
                      is_online: true,
                      whatsapp_number: "919876543210",
                    },
                    error: null,
                  }),
                }),
              }),
            };
          }
          if (table === "products") {
            return {
              select: () => ({
                in: async () => ({
                  data: [
                    {
                      id: validProdId,
                      name: "Unpolished Toor Dal",
                      unit: "1 kg",
                      price: 168,
                      stock_quantity: 10,
                      is_available: true,
                      category: { is_active: true },
                    },
                  ],
                  error: null,
                }),
              }),
            };
          }
          if (table === "orders") {
            return { insert: insertOrderMock };
          }
          if (table === "order_items") {
            return { insert: insertItemsMock };
          }
          return {};
        },
      }),
      createServerSupabaseClient: async () => null,
    }));

    const { POST } = await import("@/app/api/orders/route");
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Lakshmi Devi",
        customerPhone: "9876543210",
        fulfillmentType: "delivery",
        deliveryAddress: "Flat 202, Sri Nilayam",
        items: [{ productId: validProdId, quantity: 2 }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.totalAmount).toBe(336);
    expect(json.status).toBe("pending_whatsapp_confirmation");
    expect(json.whatsappUrl).toContain("https://wa.me/919876543210?text=");
    expect(insertOrderMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "pending_whatsapp_confirmation",
        total_amount: 336,
      })
    );
  });

  it("blocks unauthorized users from admin image uploads with 401", async () => {
    vi.doMock("@/lib/supabase/admin-auth", () => ({
      getAuthenticatedAdmin: async () => null,
    }));

    const { POST } = await import("@/app/api/admin/upload/route");
    const req = new Request("http://localhost:3000/api/admin/upload", {
      method: "POST",
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });
});
