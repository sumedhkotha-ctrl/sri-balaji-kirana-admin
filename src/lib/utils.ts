import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { FulfillmentType, StoreSettings } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.round(safeAmount * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export interface WhatsAppOrderLineItem {
  name: string;
  unit: string;
  quantity: number;
  subtotal: number;
}

export interface WhatsAppOrderMessageInput {
  shopName: string;
  orderNumber?: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string | null;
  notes?: string | null;
  items: WhatsAppOrderLineItem[];
  totalAmount: number;
}

export function buildWhatsAppOrderMessage(input: WhatsAppOrderMessageInput): string {
  const lines: string[] = [
    `Hello ${input.shopName}!`,
    "",
    "I would like to order the following groceries.",
  ];

  if (input.orderNumber) {
    lines.push(`Reference ID: ${input.orderNumber}`);
  }

  lines.push("");
  lines.push(`Customer Name: ${input.customerName.trim()}`);
  lines.push(`Phone: ${input.customerPhone.trim()}`);

  if (input.fulfillmentType === "pickup") {
    lines.push("Order Type: Store Pickup");
  } else {
    lines.push("Order Type: Home Delivery");
    lines.push(`Address: ${(input.deliveryAddress ?? "").trim()}`);
  }

  if (input.notes && input.notes.trim().length > 0) {
    lines.push(`Notes: ${input.notes.trim()}`);
  }

  lines.push("");
  lines.push("Order Details:");
  lines.push("");

  input.items.forEach((item, index) => {
    const qtySuffix = item.quantity > 1 ? ` x ${item.quantity}` : "";
    lines.push(
      `${index + 1}. ${item.name} - ${item.unit}${qtySuffix} - ${formatINR(item.subtotal)}`
    );
  });

  lines.push("");
  lines.push(`Total Amount: ${formatINR(input.totalAmount)}`);
  lines.push("");
  lines.push("Please confirm my order.");
  lines.push("");
  lines.push("Thank you!");

  return lines.join("\n");
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = sanitizePhoneForWhatsApp(phoneNumber);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getCategoryFallbackImage(categorySlugOrName?: string | null): string {
  if (!categorySlugOrName) return "/images/hero-kirana.jpg";
  const normalized = categorySlugOrName.toLowerCase();
  if (normalized.includes("rice") || normalized.includes("grain")) return "/images/cat-rice.jpg";
  if (normalized.includes("atta") || normalized.includes("flour")) return "/images/cat-atta.jpg";
  if (normalized.includes("dal") || normalized.includes("pulse")) return "/images/cat-dals.jpg";
  if (normalized.includes("ghee") || normalized.includes("oil")) return "/images/cat-oils.jpg";
  if (normalized.includes("spice") || normalized.includes("masala")) return "/images/cat-spices.jpg";
  if (normalized.includes("dry-fruit") || normalized.includes("nut")) return "/images/cat-dry-fruits.jpg";
  if (normalized.includes("snack") || normalized.includes("biscuit")) return "/images/cat-snacks.jpg";
  if (normalized.includes("beverage") || normalized.includes("tea") || normalized.includes("coffee")) return "/images/cat-beverages.jpg";
  if (normalized.includes("household") || normalized.includes("clean")) return "/images/cat-household.jpg";
  if (normalized.includes("personal") || normalized.includes("soap") || normalized.includes("care")) return "/images/cat-personal-care.jpg";
  return "/images/hero-kirana.jpg";
}

export function getStoreFallbackSettings(): StoreSettings {
  const now = new Date().toISOString();
  return {
    id: "default-store-settings",
    singleton_key: true,
    shop_name: "Sri Balaji Kirana and General Store",
    tagline: "Your trusted neighborhood grocery store, serving Bhudevi Hills, Jagadgirigutta with everyday essentials.",
    description:
      "Fresh grains, pulses, cooking oils, spices, dairy, and daily household essentials sourced with care for your family in Bhudevi Hills, Jagadgirigutta.",
    logo_url: "/images/sri-balaji-devotional.jpg",
    balaji_image_url: "/images/sri-balaji-devotional.jpg",
    whatsapp_number: "919390128224",
    contact_number: "+91 93901 28224",
    email: "orders@sribalajikirana.in",
    address: "Bhudevi Hills, Jagadgirigutta, Hyderabad, Telangana",
    opening_time: "07:00",
    closing_time: "22:00",
    opening_hours_label: "7:00 AM – 10:00 PM",
    is_online: true,
    offline_message:
      "Sorry! We are currently not accepting online orders. Please visit us later. Thank you for choosing Sri Balaji Kirana.",
    announcement_text:
      "Fresh Sona Masoori Rice, Farm Toor Dal & Pure Cow Ghee available today — Order directly via WhatsApp!",
    announcement_active: true,
    facebook_url: null,
    instagram_url: null,
    google_maps_url: null,
    created_at: now,
    updated_at: now,
  };
}
