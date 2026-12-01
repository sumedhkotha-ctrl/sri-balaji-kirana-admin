"use client";

import React from "react";
import Link from "next/link";
import { Award, CheckCircle2, HeartHandshake, MapPin, Sparkles, Truck } from "lucide-react";
import { BalajiBranding } from "@/components/brand/BalajiBranding";
import { useStore } from "@/components/providers/StoreProvider";
import { Button } from "@/components/ui/button";

export function AboutPageClient() {
  const { settings } = useStore();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-12">
      <div className="grid grid-cols-1 gap-8 items-center rounded-3xl border border-[#e4dcc8] bg-white p-8 sm:p-10 shadow-xs md:grid-cols-12">
        <div className="md:col-span-5 flex justify-center">
          <BalajiBranding
            shopName={settings.shop_name}
            tagline="Serving Bhudevi Hills, Jagadgirigutta"
            imageUrl={settings.balaji_image_url || settings.logo_url}
            variant="hero"
          />
        </div>
        <div className="md:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1 text-xs font-bold text-[#92400e] border border-[#d4a017]/40">
            <Sparkles className="h-3.5 w-3.5" />
            Your Neighborhood Kirana Store
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#14452f]">
            About Us
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#4b524d]">
            Sri Balaji Kirana and General Store has been serving customers around Budhavilas, Kama, and Jadirgutta with everyday groceries, snacks, beverages, household essentials, and more. We believe good service starts with knowing our customers. That&apos;s why we focus on fair prices, fresh stock, and quick, reliable delivery right to your door.
          </p>
          <p className="text-sm leading-relaxed text-[#5c635e]">
            Whether you are stocking up on monthly essentials or just need something in a hurry, we are here to make grocery shopping smile, online or on WhatsApp.
          </p>
          <div className="pt-2">
            <Button asChild>
              <Link href="/products">Explore Our Groceries</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* How Ordering Works Section */}
      <section className="rounded-3xl border border-[#e4dcc8] bg-white p-8 sm:p-10 shadow-xs space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[#926c0c]">
            Neighborhood Grocery Shopping
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
            How Ordering Works
          </h2>
          <p className="text-sm text-[#5c635e]">
            Simple, fast, and made for how our neighborhood actually shops.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#f2ece0] bg-[#faf6ec]/70 p-6 space-y-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-[#14452f]">Easy Ordering</h3>
            <p className="text-sm text-[#5c635e]">
              Choose your groceries online or order through WhatsApp.
            </p>
          </div>

          <div className="rounded-2xl border border-[#f2ece0] bg-[#faf6ec]/70 p-6 space-y-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
              <Truck className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-[#14452f]">Convenient Delivery</h3>
            <p className="text-sm text-[#5c635e]">
              Get your essentials delivered to your doorstep.
            </p>
          </div>

          <div className="rounded-2xl border border-[#f2ece0] bg-[#faf6ec]/70 p-6 space-y-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
              <Award className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-[#14452f]">Free Delivery</h3>
            <p className="text-sm text-[#5c635e]">
              Free delivery on orders above ₹999.
            </p>
          </div>

          <div className="rounded-2xl border border-[#f2ece0] bg-[#faf6ec]/70 p-6 space-y-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
              <MapPin className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-[#14452f]">Local & Trusted</h3>
            <p className="text-sm text-[#5c635e]">
              We deliver around Budhavilas, Jadirgutta. For orders of ₹999 or less, a delivery fee of ₹30 applies (Cash on Delivery).
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#e4dcc8] bg-white p-6 space-y-2.5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <h2 className="text-base font-bold text-[#14452f]">Fair Local Pricing</h2>
          <p className="text-sm text-[#5c635e]">
            Honest rates with clear measurement units and zero hidden fees.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4dcc8] bg-white p-6 space-y-2.5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
            <Award className="h-5 w-5" />
          </div>
          <h2 className="text-base font-bold text-[#14452f]">Fresh Daily Stock</h2>
          <p className="text-sm text-[#5c635e]">
            High-grade grains, spices, oils, dairy, and household essentials inspected for purity.
          </p>
        </div>
      </div>
    </div>
  );
}
