"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from "lucide-react";
import { BalajiBranding } from "@/components/brand/BalajiBranding";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/store/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/utils";

export function HomePageContent() {
  const { settings, categories, products } = useStore();

  const featuredCategories = categories.slice(0, 8);
  const popularProducts = products
    .filter((p) => p.is_featured)
    .slice(0, 8);
  const displayPopular =
    popularProducts.length > 0 ? popularProducts : products.slice(0, 8);

  const newlyAddedProducts = [...products]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 4);

  const specialOfferProducts = products
    .filter(
      (p) =>
        p.is_special_offer ||
        (p.compare_at_price !== null && p.compare_at_price > p.price)
    )
    .slice(0, 4);

  const quickWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.shop_name}! I would like to enquire about groceries.`
  );

  return (
    <div className="space-y-16 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#e4dcc8] bg-gradient-to-br from-[#faf6ec] via-[#fffdf8] to-[#f5edd6]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-16">
          {/* Left Copy & Devotional Greeting */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="gold" className="px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Traditional Trust • Modern Convenience
              </Badge>
              <Badge
                variant={settings.is_online ? "success" : "destructive"}
                className="px-3 py-1 text-xs"
              >
                {settings.is_online
                  ? "Open for WhatsApp Orders"
                  : "Currently Offline"}
              </Badge>
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-3xl font-bold tracking-tight text-[#14452f] sm:text-5xl leading-tight">
                Welcome to {settings.shop_name}
              </h1>
              <p className="text-lg sm:text-xl font-semibold text-[#926c0c]">
                {settings.tagline}
              </p>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[#4b524d]">
                {settings.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg" className="rounded-xl px-7">
                <Link href="/products">
                  Shop Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="rounded-xl"
              >
                <Link href="/categories">Browse Categories</Link>
              </Button>
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#15803d]/30 bg-white px-5 text-sm font-semibold text-[#15803d] shadow-xs transition hover:bg-emerald-50"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Us
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-[#e4dcc8]/80 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-[#14452f] font-medium">
                <BadgeCheck className="h-4 w-4 text-[#d4a017] shrink-0" />
                <span>Handpicked Grains & Dals</span>
              </div>
              <div className="flex items-center gap-2 text-[#14452f] font-medium">
                <Truck className="h-4 w-4 text-[#d4a017] shrink-0" />
                <span>Local Delivery & Pickup</span>
              </div>
              <div className="flex items-center gap-2 text-[#14452f] font-medium col-span-2 sm:col-span-1">
                <Clock className="h-4 w-4 text-[#d4a017] shrink-0" />
                <span>{settings.opening_hours_label}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Devotional Branding + Grocery Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 flex flex-col items-center gap-4"
          >
            <div className="relative w-full overflow-hidden rounded-3xl border-2 border-[#d4a017]/50 bg-white p-2.5 shadow-xl">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                <Image
                  src="/images/hero-kirana.jpg"
                  alt="Authentic Indian grocery spices, grains, and staples at Sri Balaji Kirana"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#14452f]/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#e5c158]">
                      Fresh Everyday Essentials
                    </p>
                    <p className="text-sm font-bold">
                      {products.length > 0
                        ? `${products.length}+ Quality Grocery Items`
                        : "Quality Neighbourhood Groceries"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl border border-[#d4a017]/40 bg-gradient-to-r from-[#fffdf7] to-[#f5edd6] p-3">
                <BalajiBranding
                  shopName={settings.shop_name}
                  tagline="Blessed Neighbourhood Service"
                  imageUrl={settings.balaji_image_url || settings.logo_url}
                  variant="header"
                />
                <span className="hidden sm:inline-block rounded-lg bg-[#14452f] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#e5c158]">
                  Om Namo Venkatesaya
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. FEATURED CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#926c0c]">
              Shop by Aisle
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
              Featured Grocery Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452f] hover:text-[#926c0c]"
          >
            View All {categories.length} Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredCategories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d9ceb4] bg-white p-10 text-center text-sm text-[#5c635e]">
            Categories will appear here once added in the Admin Dashboard or seeded in Supabase.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {featuredCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4dcc8] bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#d4a017] hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f5edd6]">
                  <Image
                    src={cat.image_url || "/images/hero-kirana.jpg"}
                    alt={cat.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-3.5">
                  <h3 className="text-sm font-bold text-[#14452f] line-clamp-1">
                    {cat.name}
                  </h3>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#926c0c] transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. POPULAR PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#926c0c]">
              Customer Favourites
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
              Popular Kirana Staples
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452f] hover:text-[#926c0c]"
          >
            Browse All Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {displayPopular.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d9ceb4] bg-white p-10 text-center text-sm text-[#5c635e]">
            No products found yet. Add grocery items from the Admin Dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {displayPopular.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. SPECIAL OFFERS SECTION */}
      {specialOfferProducts.length > 0 && (
        <section className="bg-[#f5edd6]/70 border-y border-[#e4dcc8] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <Badge variant="gold" className="mb-2">
                  <Tag className="h-3.5 w-3.5" />
                  Savings & Value Packs
                </Badge>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
                  Special Offers Today
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452f] hover:text-[#926c0c]"
              >
                See All Deals
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {specialOfferProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. NEWLY ADDED PRODUCTS */}
      {newlyAddedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#926c0c]">
                Fresh Arrivals
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
                Newly Added to Our Shelves
              </h2>
            </div>
            <Link
              href="/products?sort=newest"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452f] hover:text-[#926c0c]"
            >
              View Newest
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newlyAddedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 6. HOW ORDERING WORKS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#e4dcc8] bg-white p-8 sm:p-12 shadow-xs space-y-8">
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
            <div className="rounded-2xl border border-[#f2ece0] bg-[#faf6ec]/70 p-6 space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#14452f]">Easy Ordering</h3>
              <p className="text-sm leading-relaxed text-[#5c635e]">
                Choose your groceries online or order through WhatsApp.
              </p>
            </div>

            <div className="rounded-2xl border border-[#f2ece0] bg-[#faf6ec]/70 p-6 space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
                <Truck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#14452f]">Convenient Delivery</h3>
              <p className="text-sm leading-relaxed text-[#5c635e]">
                Get your essentials delivered to your doorstep.
              </p>
            </div>

            <div className="rounded-2xl border border-[#f2ece0] bg-[#faf6ec]/70 p-6 space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#14452f]">Free Delivery</h3>
              <p className="text-sm leading-relaxed text-[#5c635e]">
                Free delivery on orders above ₹499/-.
              </p>
            </div>

            <div className="rounded-2xl border border-[#f2ece0] bg-[#faf6ec]/70 p-6 space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
                <MapPin className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#14452f]">Local & Trusted</h3>
              <p className="text-sm leading-relaxed text-[#5c635e]">
                Serving customers around Bhudevi Hills, Jagadgirigutta.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE US */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#e4dcc8] bg-white p-8 sm:p-12 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-[#926c0c]">
              Our Promise
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#14452f]">
              Why Neighbourhood Families Trust {settings.shop_name}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Clean & Authentic Quality",
                desc: "Every grain, pulse, and spice is sourced from trusted suppliers and checked for purity.",
              },
              {
                icon: Tag,
                title: "Honest Kirana Pricing",
                desc: "Transparent Indian Rupee pricing with zero hidden platform charges or inflated markups.",
              },
              {
                icon: MessageCircle,
                title: "Direct WhatsApp Ordering",
                desc: "Build your grocery list online and send it straight to our owner on WhatsApp in one tap.",
              },
              {
                icon: HeartHandshake,
                title: "Personal Neighbourhood Care",
                desc: "Choose home delivery or quick store pickup with friendly local service in Bhudevi Hills.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#f2ece0] bg-[#faf6ec]/70 p-6 space-y-3"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14452f] text-[#e5c158]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#14452f]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#5c635e]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CONTACT & WHATSAPP INFO */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 overflow-hidden rounded-3xl bg-[#14452f] p-8 sm:p-10 text-[#faf6ec] lg:grid-cols-12 lg:items-center shadow-lg">
          <div className="lg:col-span-8 space-y-4">
            <Badge variant="gold">Visit or Order Today</Badge>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Need Monthly Groceries or Quick Home Delivery?
            </h2>
            <p className="text-sm sm:text-base text-[#e4dcc8] max-w-2xl">
              Add items to your cart and send your list directly to our store WhatsApp
              number, or visit us in person during store hours.
            </p>
            <div className="flex flex-wrap gap-5 pt-2 text-sm text-[#f5edd6]">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#e5c158]" />
                {settings.address}
              </span>
              <span className="inline-flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#e5c158]" />
                {settings.contact_number}
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <a
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#d4a017] px-6 text-sm font-bold text-[#1f2421] shadow-sm transition hover:bg-[#e5b842]"
            >
              <MessageCircle className="h-4 w-4" />
              Message on WhatsApp
            </a>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/contact">View Store Details</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
