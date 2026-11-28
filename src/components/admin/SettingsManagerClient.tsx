"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Power, Save, Store } from "lucide-react";
import { saveStoreSettingsAction } from "@/app/admin/actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { StoreSettings } from "@/types/database";

interface SettingsManagerClientProps {
  settings: StoreSettings;
}

export function SettingsManagerClient({ settings }: SettingsManagerClientProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    shop_name: settings.shop_name,
    tagline: settings.tagline,
    description: settings.description,
    logo_url: settings.logo_url,
    balaji_image_url: settings.balaji_image_url,
    whatsapp_number: settings.whatsapp_number,
    contact_number: settings.contact_number,
    email: settings.email,
    address: settings.address,
    opening_time: settings.opening_time,
    closing_time: settings.closing_time,
    opening_hours_label: settings.opening_hours_label,
    is_online: settings.is_online,
    offline_message: settings.offline_message,
    announcement_text: settings.announcement_text,
    announcement_active: settings.announcement_active,
    facebook_url: settings.facebook_url ?? "",
    instagram_url: settings.instagram_url ?? "",
    google_maps_url: settings.google_maps_url ?? "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveStoreSettingsAction(form);
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to save settings");
      return;
    }

    toast.success("Store settings saved — live website updated immediately!");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
            Store Availability & Settings
          </h1>
          <p className="text-sm text-[#5c635e]">
            Control online ordering availability, WhatsApp number, Balaji
            devotional branding, and store details without editing code.
          </p>
        </div>

        <Button type="submit" disabled={saving} className="self-start sm:self-auto">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Settings
            </>
          )}
        </Button>
      </div>

      {/* SECTION 1: STORE AVAILABILITY */}
      <section
        id="availability"
        className="scroll-mt-24 rounded-2xl border border-[#e4dcc8] bg-white p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f2ece0] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-[#f5edd6] p-2 text-[#14452f]">
              <Power className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#14452f]">
                Store Availability Control
              </h2>
              <p className="text-xs text-[#5c635e]">
                When turned OFFLINE, customers can browse products & prices but
                Add to Cart and WhatsApp ordering are disabled everywhere.
              </p>
            </div>
          </div>

          <Badge variant={form.is_online ? "success" : "destructive"}>
            {form.is_online ? "STORE ONLINE" : "STORE OFFLINE"}
          </Badge>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#e4dcc8] bg-[#faf6ec] p-4">
          <div>
            <p className="text-sm font-bold text-[#14452f]">
              Accept Online Orders
            </p>
            <p className="text-xs text-[#5c635e]">
              Enables Add to Cart and WhatsApp Click-to-Chat ordering
            </p>
          </div>
          <Switch
            checked={form.is_online}
            onCheckedChange={(v) => setForm({ ...form, is_online: v })}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#14452f]">
            Custom Offline Message *
          </label>
          <Textarea
            required
            value={form.offline_message}
            onChange={(e) =>
              setForm({ ...form, offline_message: e.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              WhatsApp Order Number *
            </label>
            <Input
              required
              value={form.whatsapp_number}
              onChange={(e) =>
                setForm({ ...form, whatsapp_number: e.target.value })
              }
              placeholder="919876543210"
            />
            <p className="text-[11px] text-[#5c635e]">
              Include country code (e.g. 91 for India)
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Opening Time
            </label>
            <Input
              type="time"
              value={form.opening_time}
              onChange={(e) =>
                setForm({ ...form, opening_time: e.target.value })
              }
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Closing Time
            </label>
            <Input
              type="time"
              value={form.closing_time}
              onChange={(e) =>
                setForm({ ...form, closing_time: e.target.value })
              }
            />
          </div>
        </div>
      </section>

      {/* SECTION 2: GENERAL & BRANDING SETTINGS */}
      <section
        id="general"
        className="scroll-mt-24 rounded-2xl border border-[#e4dcc8] bg-white p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center gap-2.5 border-b border-[#f2ece0] pb-4">
          <div className="rounded-xl bg-[#f5edd6] p-2 text-[#14452f]">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#14452f]">
              General Shop Details & Devotional Branding
            </h2>
            <p className="text-xs text-[#5c635e]">
              Update the Sri Balaji devotional image, shop logo, address,
              announcements, and social links.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Shop Name *
            </label>
            <Input
              required
              value={form.shop_name}
              onChange={(e) => setForm({ ...form, shop_name: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Subtitle / Tagline *
            </label>
            <Input
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#14452f]">
            Store Description *
          </label>
          <Textarea
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <ImageUploadField
            label="Sri Balaji Devotional Image (Used across Customer & Admin)"
            value={form.balaji_image_url}
            onChange={(url) => setForm({ ...form, balaji_image_url: url })}
            folder="branding"
            placeholder="/images/sri-balaji-devotional.jpg"
          />
          <ImageUploadField
            label="Shop Logo Image"
            value={form.logo_url}
            onChange={(url) => setForm({ ...form, logo_url: url })}
            folder="branding"
            placeholder="/images/sri-balaji-devotional.jpg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Contact Phone *
            </label>
            <Input
              required
              value={form.contact_number}
              onChange={(e) =>
                setForm({ ...form, contact_number: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Email Address
            </label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Opening Hours Display Label *
            </label>
            <Input
              required
              value={form.opening_hours_label}
              onChange={(e) =>
                setForm({ ...form, opening_hours_label: e.target.value })
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#14452f]">
            Shop Address *
          </label>
          <Textarea
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="rounded-xl border border-[#e4dcc8] bg-[#faf6ec] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#14452f]">
              Homepage Top Announcement Banner
            </span>
            <Switch
              checked={form.announcement_active}
              onCheckedChange={(v) =>
                setForm({ ...form, announcement_active: v })
              }
            />
          </div>
          <Input
            value={form.announcement_text}
            onChange={(e) =>
              setForm({ ...form, announcement_text: e.target.value })
            }
            placeholder="Special announcement displayed at top of storefront..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Google Maps Link
            </label>
            <Input
              value={form.google_maps_url}
              onChange={(e) =>
                setForm({ ...form, google_maps_url: e.target.value })
              }
              placeholder="https://maps.google.com/..."
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Instagram URL
            </label>
            <Input
              value={form.instagram_url}
              onChange={(e) =>
                setForm({ ...form, instagram_url: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#14452f]">
              Facebook URL
            </label>
            <Input
              value={form.facebook_url}
              onChange={(e) =>
                setForm({ ...form, facebook_url: e.target.value })
              }
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </section>
    </form>
  );
}
