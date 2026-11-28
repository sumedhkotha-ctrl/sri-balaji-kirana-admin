export type UserRole = "admin" | "customer";

export type OrderStatus =
  | "pending_whatsapp_confirmation"
  | "confirmed_by_owner"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export type FulfillmentType = "delivery" | "pickup";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  price: number;
  compare_at_price: number | null;
  unit: string;
  stock_quantity: number;
  min_stock_level: number;
  is_available: boolean;
  is_featured: boolean;
  is_special_offer: boolean;
  created_at: string;
  updated_at: string;
  category?: Category | null;
}

export interface StoreSettings {
  id: string;
  singleton_key: boolean;
  shop_name: string;
  tagline: string;
  description: string;
  logo_url: string;
  balaji_image_url: string;
  whatsapp_number: string;
  contact_number: string;
  email: string;
  address: string;
  opening_time: string;
  closing_time: string;
  opening_hours_label: string;
  is_online: boolean;
  offline_message: string;
  announcement_text: string;
  announcement_active: boolean;
  facebook_url: string | null;
  instagram_url: string | null;
  google_maps_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  fulfillment_type: FulfillmentType;
  delivery_address: string | null;
  notes: string | null;
  total_amount: number;
  item_count: number;
  status: OrderStatus;
  stock_deducted: boolean;
  whatsapp_message: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  created_at: string;
}

export interface InventoryLog {
  id: string;
  product_id: string;
  changed_by: string | null;
  previous_quantity: number;
  new_quantity: number;
  change_amount: number;
  reason: string;
  created_at: string;
  product?: Pick<Product, "id" | "name" | "unit"> | null;
}

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  price: number;
  unit: string;
  quantity: number;
  maxStock: number;
  isAvailable: boolean;
  categoryName?: string;
}
