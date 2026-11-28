import React from "react";
import {
  getAdminOrders,
  getCategories,
  getInventoryLogs,
  getProducts,
  getStoreSettings,
} from "@/lib/supabase/queries";
import { DashboardOverviewClient } from "@/components/admin/DashboardOverviewClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [{ settings }, products, categories, orders, inventoryLogs] =
    await Promise.all([
      getStoreSettings(),
      getProducts({ includeInactiveCategories: true }),
      getCategories({ includeInactive: true }),
      getAdminOrders(),
      getInventoryLogs(20),
    ]);

  return (
    <DashboardOverviewClient
      settings={settings}
      products={products}
      categories={categories}
      orders={orders}
      inventoryLogs={inventoryLogs}
    />
  );
}
