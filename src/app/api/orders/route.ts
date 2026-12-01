import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createServerSupabaseClient,
  createServiceRoleClient,
} from "@/lib/supabase/server";
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from "@/lib/utils";
import type { Product, StoreSettings } from "@/types/database";

const orderItemInputSchema = z.object({
  productId: z.string().uuid("Invalid product identifier"),
  quantity: z.number().int().min(1).max(500),
});

const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(2, "Please enter your full name").max(120),
    customerPhone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s()]{10,16}$/, "Please enter a valid 10-digit phone number"),
    fulfillmentType: z.enum(["delivery", "pickup"]),
    deliveryAddress: z.string().trim().max(400).optional().nullable(),
    notes: z.string().trim().max(300).optional().nullable(),
    items: z.array(orderItemInputSchema).min(1, "Your cart is empty").max(100),
  })
  .superRefine((data, ctx) => {
    if (
      data.fulfillmentType === "delivery" &&
      (!data.deliveryAddress || data.deliveryAddress.trim().length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please provide your delivery address",
        path: ["deliveryAddress"],
      });
    }
  });

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SBK-${y}${m}${d}-${rand}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid order details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // Prefer service role on server for authoritative validation + order intent persistence,
    // falling back to anon server client for read checks if service role is missing.
    const adminClient = createServiceRoleClient();
    const readClient = adminClient ?? (await createServerSupabaseClient());

    if (!readClient) {
      return NextResponse.json(
        { error: "Store database is not configured yet." },
        { status: 503 }
      );
    }

    // 1. Server-side Store Availability Check (Never trust frontend state alone)
    const { data: settingsRow, error: settingsError } = await readClient
      .from("store_settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (settingsError || !settingsRow) {
      return NextResponse.json(
        { error: "Unable to verify store availability. Please try again." },
        { status: 500 }
      );
    }

    const settings = settingsRow as StoreSettings;

    if (!settings.is_online) {
      return NextResponse.json(
        {
          code: "STORE_OFFLINE",
          error:
            settings.offline_message ||
            "Sorry! We are currently not accepting online orders.",
        },
        { status: 403 }
      );
    }

    // 2. Deduplicate requested quantities per productId
    const requestedQtyMap = new Map<string, number>();
    for (const item of input.items) {
      requestedQtyMap.set(
        item.productId,
        (requestedQtyMap.get(item.productId) ?? 0) + item.quantity
      );
    }

    const productIds = Array.from(requestedQtyMap.keys());

    // 3. Authoritative Product Price, Availability & Stock Validation from DB
    const { data: dbProducts, error: productsError } = await readClient
      .from("products")
      .select("*, category:categories(is_active)")
      .in("id", productIds);

    if (productsError || !dbProducts) {
      return NextResponse.json(
        { error: "Failed to validate product prices and availability." },
        { status: 500 }
      );
    }

    const productMap = new Map(
      dbProducts.map((p) => [p.id as string, p as unknown as Product])
    );

    const validationErrors: string[] = [];
    const verifiedItems: Array<{
      productId: string;
      name: string;
      unit: string;
      unitPrice: number;
      quantity: number;
      subtotal: number;
    }> = [];

    for (const [productId, quantity] of requestedQtyMap.entries()) {
      const product = productMap.get(productId);
      if (!product) {
        validationErrors.push("One or more products in your cart are no longer available.");
        continue;
      }

      if (product.category?.is_active === false || !product.is_available || product.stock_quantity <= 0) {
        validationErrors.push(`${product.name} is currently unavailable.`);
        continue;
      }

      if (quantity > product.stock_quantity) {
        validationErrors.push(
          `Only ${product.stock_quantity} ${product.unit} available in stock for ${product.name}.`
        );
        continue;
      }

      const unitPrice = Number(product.price);
      const subtotal = Number((unitPrice * quantity).toFixed(2));

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        unit: product.unit,
        unitPrice,
        quantity,
        subtotal,
      });
    }

    if (validationErrors.length > 0) {
      return NextResponse.json(
        {
          code: "STOCK_OR_AVAILABILITY_CHANGED",
          error: validationErrors[0],
          issues: validationErrors,
        },
        { status: 409 }
      );
    }

    const subtotalAmount = Number(
      verifiedItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2)
    );
    const deliveryFee =
      input.fulfillmentType === "delivery" && subtotalAmount <= 999 ? 30 : 0;
    const totalAmount = Number((subtotalAmount + deliveryFee).toFixed(2));
    const totalItemCount = verifiedItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const orderNumber = generateOrderNumber();

    const whatsappMessage = buildWhatsAppOrderMessage({
      shopName: settings.shop_name,
      orderNumber,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      fulfillmentType: input.fulfillmentType,
      deliveryAddress: input.deliveryAddress,
      notes: input.notes,
      items: verifiedItems.map((i) => ({
        name: i.name,
        unit: i.unit,
        quantity: i.quantity,
        subtotal: i.subtotal,
      })),
      totalAmount,
    });

    const whatsappUrl = buildWhatsAppUrl(
      settings.whatsapp_number,
      whatsappMessage
    );

    let persistedOrderId: string | null = null;

    // Persist order intent ONLY with status 'pending_whatsapp_confirmation'
    if (adminClient) {
      const { data: insertedOrder, error: insertOrderError } = await adminClient
        .from("orders")
        .insert({
          order_number: orderNumber,
          customer_name: input.customerName,
          customer_phone: input.customerPhone,
          fulfillment_type: input.fulfillmentType,
          delivery_address:
            input.fulfillmentType === "delivery"
              ? input.deliveryAddress?.trim() || null
              : "Store Pickup",
          notes: input.notes?.trim() || null,
          total_amount: totalAmount,
          item_count: totalItemCount,
          status: "pending_whatsapp_confirmation",
          stock_deducted: false,
          whatsapp_message: whatsappMessage,
        })
        .select("id")
        .single();

      if (insertOrderError) {
        console.error("Order intent insert error:", insertOrderError);
      } else if (insertedOrder) {
        persistedOrderId = insertedOrder.id as string;

        const { error: itemsError } = await adminClient
          .from("order_items")
          .insert(
            verifiedItems.map((item) => ({
              order_id: persistedOrderId,
              product_id: item.productId,
              product_name: item.name,
              unit: item.unit,
              unit_price: item.unitPrice,
              quantity: item.quantity,
              subtotal: item.subtotal,
            }))
          );

        if (itemsError) {
          console.error("Order items insert error:", itemsError);
        }
      }
    }

    return NextResponse.json({
      orderId: persistedOrderId,
      orderNumber,
      status: "pending_whatsapp_confirmation",
      totalAmount,
      itemCount: totalItemCount,
      whatsappNumber: settings.whatsapp_number,
      whatsappMessage,
      whatsappUrl,
      verifiedItems,
    });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Unable to process WhatsApp order request. Please try again." },
      { status: 500 }
    );
  }
}
