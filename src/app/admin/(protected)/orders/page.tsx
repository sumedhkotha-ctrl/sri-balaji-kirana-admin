import React from "react";
import { getAdminOrders } from "@/lib/supabase/queries";
import { OrdersManagerClient } from "@/components/admin/OrdersManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();
  return <OrdersManagerClient orders={orders} />;
}
