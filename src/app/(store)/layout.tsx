import React from "react";
import {
  getCategories,
  getProducts,
  getStoreSettings,
} from "@/lib/supabase/queries";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { StoreHeader } from "@/components/store/StoreHeader";
import { OfflineNoticeBanner } from "@/components/store/OfflineNoticeBanner";
import { StoreFooter } from "@/components/store/StoreFooter";
import { MobileFloatingCart } from "@/components/store/MobileFloatingCart";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ settings, isConfigured }, categories, products] = await Promise.all([
    getStoreSettings(),
    getCategories(),
    getProducts({ storefrontOnly: true }),
  ]);

  return (
    <StoreProvider
      initialSettings={settings}
      initialCategories={categories}
      initialProducts={products}
      isConfigured={isConfigured}
    >
      <div className="flex min-h-screen flex-col bg-[#faf6ec]">
        <StoreHeader />
        <OfflineNoticeBanner />
        <main className="flex-1">{children}</main>
        <MobileFloatingCart />
        <StoreFooter />
      </div>
    </StoreProvider>
  );
}
