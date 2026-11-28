"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export function CategoriesPageClient() {
  const { categories, products } = useStore();

  const countsByCategoryId = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#926c0c]">
          Grocery Aisles
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#14452f]">
          Shop by Category
        </h1>
        <p className="mt-1 text-sm text-[#5c635e]">
          Explore {categories.length} dynamic grocery categories managed directly
          by Sri Balaji Kirana.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d9ceb4] bg-white p-12 text-center space-y-2">
          <PackageOpen className="mx-auto h-10 w-10 text-[#926c0c]" />
          <p className="text-base font-bold text-[#14452f]">
            No active categories yet
          </p>
          <p className="text-sm text-[#5c635e]">
            Categories added from the Admin Dashboard will appear here immediately.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const count = countsByCategoryId.get(cat.id) ?? 0;
            return (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4dcc8] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#d4a017] hover:shadow-md"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#f5edd6]">
                  <Image
                    src={cat.image_url || "/images/hero-kirana.jpg"}
                    alt={cat.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#14452f] shadow-xs">
                    {count} {count === 1 ? "item" : "items"}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-bold text-[#14452f] group-hover:text-[#926c0c] transition-colors">
                    {cat.name}
                  </h2>
                  {cat.description && (
                    <p className="mt-1.5 text-sm text-[#5c635e] line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                  <div className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452f]">
                    Browse {cat.name}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
