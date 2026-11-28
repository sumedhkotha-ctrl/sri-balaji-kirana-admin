import React from "react";
import { getStoreSettings } from "@/lib/supabase/queries";
import { SettingsManagerClient } from "@/components/admin/SettingsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const { settings } = await getStoreSettings();
  return <SettingsManagerClient settings={settings} />;
}
