"use client";

import React from "react";
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { BalajiBranding } from "@/components/brand/BalajiBranding";
import { useStore } from "@/components/providers/StoreProvider";
import { Badge } from "@/components/ui/badge";
import { buildWhatsAppUrl } from "@/lib/utils";

export function ContactPageClient() {
  const { settings } = useStore();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.shop_name}! I would like to contact the store.`
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#926c0c]">
            Visit or Reach Us
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#14452f]">
            Contact {settings.shop_name}
          </h1>
        </div>
        <Badge
          variant={settings.is_online ? "success" : "destructive"}
          className="self-start sm:self-auto px-3 py-1.5 text-xs"
        >
          {settings.is_online
            ? "Currently Accepting Online Orders"
            : "Online Orders Paused"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-7 rounded-3xl border border-[#e4dcc8] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <BalajiBranding
            shopName={settings.shop_name}
            tagline={settings.tagline}
            imageUrl={settings.balaji_image_url || settings.logo_url}
            variant="header"
          />

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#f5edd6] p-2.5 text-[#14452f]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-[#14452f]">Shop Address</p>
                <p className="text-[#5c635e] mt-0.5">{settings.address}</p>
                {settings.google_maps_url && (
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#14452f] underline"
                  >
                    Open in Google Maps <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#f5edd6] p-2.5 text-[#14452f]">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-[#14452f]">Phone Number</p>
                <a
                  href={`tel:${settings.contact_number.replace(/\s+/g, "")}`}
                  className="text-[#5c635e] hover:text-[#14452f] mt-0.5 block"
                >
                  {settings.contact_number}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#f5edd6] p-2.5 text-[#14452f]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-[#14452f]">Opening Hours</p>
                <p className="text-[#5c635e] mt-0.5">
                  {settings.opening_hours_label}
                </p>
              </div>
            </div>

            {settings.email && (
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-[#f5edd6] p-2.5 text-[#14452f]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-[#14452f]">Email</p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-[#5c635e] hover:text-[#14452f] mt-0.5 block"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-5 flex flex-col justify-between rounded-3xl bg-[#14452f] p-6 sm:p-8 text-[#faf6ec] shadow-md space-y-6">
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-[#d4a017] px-3 py-1 text-xs font-bold text-[#1f2421]">
              Direct Owner Support
            </span>
            <h2 className="font-serif text-2xl font-bold">
              Chat on WhatsApp
            </h2>
            <p className="text-sm text-[#e4dcc8] leading-relaxed">
              Have a question about today&apos;s fresh arrivals, rice bags, bulk
              pooja items, or delivery timing? Send us a WhatsApp message directly.
            </p>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#d4a017] px-5 text-sm font-bold text-[#1f2421] shadow-sm transition hover:bg-[#e5b842]"
          >
            <MessageCircle className="h-5 w-5" />
            Message {settings.shop_name}
          </a>
        </div>
      </div>
    </div>
  );
}
