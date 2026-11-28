import React from "react";
import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/supabase/queries";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const [{ settings, isConfigured }, params] = await Promise.all([
    getStoreSettings(),
    searchParams,
  ]);

  return (
    <AdminLoginClient
      settings={settings}
      isConfigured={isConfigured}
      initialError={params.error}
      nextPath={params.next || "/admin/dashboard"}
    />
  );
}
