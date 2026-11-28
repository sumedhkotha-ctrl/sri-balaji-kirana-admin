import React from "react";
import { getInventoryLogs, getProducts } from "@/lib/supabase/queries";
import { InventoryManagerClient } from "@/components/admin/InventoryManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const [products, logs] = await Promise.all([
    getProducts({ includeInactiveCategories: true }),
    getInventoryLogs(30),
  ]);

  return <InventoryManagerClient products={products} logs={logs} />;
}
