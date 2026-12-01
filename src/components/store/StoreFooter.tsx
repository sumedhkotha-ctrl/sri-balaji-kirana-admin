"use client";

import React from "react";
import Link from "next/link";
import {
  Clock,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { BalajiBranding } from "@/components/brand/BalajiBranding";
import { useStore } from "@/components/providers/StoreProvider";
import { buildWhatsAppUrl } from "@/lib/utils";

export function StoreFooter() {
  const { settings } = useStore();
  const quickChatUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.shop_name}! I have a question about groceries.`
  );

  return (
    <footer className="border-t-4 border-[#d4a017]/70 bg-[#14452f] text-[#faf6ec]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Brand Column */}
        <div className="space-y-4">
          <BalajiBranding
            shopName={settings.shop_name}
            tagline={settings.tagline}
            imageUrl={settings.balaji_image_url || settings.logo_url}
            variant="footer"
            darkText={false}
          />
          <p className="text-sm leading-relaxed text-[#e4dcc8]">
            {settings.description}
          </p>
        </div>

        {/* Quick Navigation */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5c158]">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#e4dcc8]">
            <li>
              <Link href="/" className="hover:text-white transition">
                Home
              </Link>
            </li>
            <li>
              <Link href="/products" className="hover:text-white transition">
                All Grocery Products
              </Link>
            </li>
            <li>
              <Link href="/categories" className="hover:text-white transition">
                Browse Categories
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-white transition">
                Shopping Cart & WhatsApp Order
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white transition">
                About Our Shop
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition">
                Contact & Location
              </Link>
            </li>
          </ul>
        </div>

        {/* Store Details */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5c158]">
            Store Information
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-[#e4dcc8]">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-[#e5c158] mt-1" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[#e5c158]" />
              <span>{settings.opening_hours_label}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#e5c158]" />
              <a
                href={`tel:${settings.contact_number.replace(/\s+/g, "")}`}
                className="hover:text-white"
              >
                {settings.contact_number}
              </a>
            </li>
            {settings.email && (
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#e5c158]" />
                <a href={`mailto:${settings.email}`} className="hover:text-white">
                  {settings.email}
                </a>
              </li>
            )}
          </ul>
        </div>

        {/* WhatsApp & Owner Portal */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5c158]">
            Order via WhatsApp
          </h3>
          <p className="text-sm text-[#e4dcc8]">
            Need help with monthly groceries or bulk staples? Message us directly on
            WhatsApp.
          </p>
          <a
            href={quickChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#d4a017] px-4 py-2.5 text-sm font-bold text-[#1f2421] shadow-sm transition hover:bg-[#e5b842]"
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </a>
          <div className="pt-2 flex flex-wrap gap-3 text-xs text-[#c9bfa4]">
            {settings.facebook_url && (
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline"
              >
                Facebook
              </a>
            )}
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline"
              >
                Instagram
              </a>
            )}
            {settings.google_maps_url && (
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline"
              >
                Google Maps
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Delivery Policy Banner */}
      <div className="border-t border-white/10 bg-[#113b28]">
        <div className="mx-auto max-w-7xl px-4 py-3 text-center text-xs text-[#e4dcc8] sm:px-6">
          <strong className="text-[#e5c158]">Free delivery on orders above ₹999.</strong>{" "}
          We deliver around Budhavilas, Jadirgutta — for orders of ₹999 or less, a delivery fee of ₹30 applies (Cash on Delivery).
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/10 bg-[#0f3624]">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-4 py-4 text-xs text-[#c9bfa4] sm:px-6">
          <p>
            © {new Date().getFullYear()} {settings.shop_name}. All rights reserved.
          </p>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-[#e5c158] hover:underline"
          >
            <Lock className="h-3.5 w-3.5" />
            Shop Owner Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
