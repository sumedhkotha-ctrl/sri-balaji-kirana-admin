"use client";

import React from "react";
import { AlertTriangle, Database, PhoneCall } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export function OfflineNoticeBanner() {
  const { settings, isConfigured } = useStore();

  return (
    <>
      {!isConfigured && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-amber-950">
          <div className="mx-auto flex max-w-7xl items-start sm:items-center gap-3 text-xs sm:text-sm">
            <Database className="h-5 w-5 shrink-0 text-amber-700 mt-0.5 sm:mt-0" />
            <p>
              <strong>Supabase setup pending:</strong> Add{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              and{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              in <code className="font-mono text-xs">.env.local</code> and run the SQL
              migrations in <code className="font-mono text-xs">supabase/</code> to load
              live store inventory.
            </p>
          </div>
        </div>
      )}

      {!settings.is_online && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-red-200 bg-gradient-to-r from-red-50 via-amber-50 to-red-50 px-4 py-3.5 text-red-950"
        >
          <div className="mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="rounded-full bg-red-100 p-2 text-red-700 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-red-900">
                  Store Currently Offline — Online Ordering Paused
                </p>
                <p className="text-xs sm:text-sm text-red-800 mt-0.5">
                  {settings.offline_message}
                </p>
              </div>
            </div>
            {settings.contact_number && (
              <a
                href={`tel:${settings.contact_number.replace(/\s+/g, "")}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-50"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Call Store: {settings.contact_number}
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
