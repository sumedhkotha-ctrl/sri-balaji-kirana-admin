"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  FilterX,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type SortOption = "newest" | "price-asc" | "price-desc" | "alpha-asc" | "alpha-desc";

export function ProductsCatalogClient() {
  const { products, categories } = useStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "all";
  const initialSort = (searchParams.get("sort") as SortOption) || "newest";

  const paramsKey = searchParams.toString();
  const [prevParamsKey, setPrevParamsKey] = useState(paramsKey);

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [availableOnly, setAvailableOnly] = useState(false);

  if (paramsKey !== prevParamsKey) {
    setPrevParamsKey(paramsKey);
    setSearchTerm(searchParams.get("q") ?? "");
    setSelectedCategory(searchParams.get("category") ?? "all");
    const sortParam = searchParams.get("sort") as SortOption | null;
    if (sortParam) setSortBy(sortParam);
  }

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const list = products.filter((product) => {
      if (selectedCategory !== "all") {
        if (product.category?.slug !== selectedCategory) {
          return false;
        }
      }

      if (availableOnly) {
        if (!product.is_available || product.stock_quantity <= 0) {
          return false;
        }
      }

      if (query.length > 0) {
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesCat = (product.category?.name ?? "")
          .toLowerCase()
          .includes(query);
        const matchesDesc = (product.description ?? "")
          .toLowerCase()
          .includes(query);
        if (!matchesName && !matchesCat && !matchesDesc) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "alpha-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "alpha-desc":
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "newest":
      default:
        sorted.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
    }

    return sorted;
  }, [products, searchTerm, selectedCategory, availableOnly, sortBy]);

  const hasActiveFilters =
    searchTerm.trim().length > 0 ||
    selectedCategory !== "all" ||
    availableOnly ||
    sortBy !== "newest";

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSortBy("newest");
    setAvailableOnly(false);
    router.replace("/products");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#926c0c]">
            Sri Balaji Kirana Catalogue
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#14452f]">
            All Grocery Products
          </h1>
          <p className="mt-1 text-sm text-[#5c635e]">
            Showing {filteredProducts.length} of {products.length} products
          </p>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="self-start sm:self-auto"
          >
            <FilterX className="h-4 w-4" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-[#e4dcc8] bg-white p-4 shadow-xs space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5c635e]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by product name or category..."
              aria-label="Search products by name or category"
              className="h-10 w-full rounded-xl border border-[#d9ceb4] bg-[#faf6ec]/50 pl-9 pr-3 text-sm text-[#1f2421] focus:bg-white focus:border-[#14452f] focus:outline-none focus:ring-2 focus:ring-[#14452f]/20"
            />
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-3">
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5c635e]" />
              <select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#d9ceb4] bg-white pl-9 pr-3 text-sm text-[#1f2421] focus:border-[#14452f] focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-2">
            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5c635e]" />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 w-full rounded-xl border border-[#d9ceb4] bg-white pl-9 pr-3 text-sm text-[#1f2421] focus:border-[#14452f] focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="alpha-asc">Name: A to Z</option>
                <option value="alpha-desc">Name: Z to A</option>
              </select>
            </div>
          </div>

          {/* Available Only Switch */}
          <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2 rounded-xl border border-[#f2ece0] bg-[#faf6ec]/70 px-3 py-2">
            <label
              htmlFor="available-only-toggle"
              className="text-xs font-semibold text-[#14452f] cursor-pointer"
            >
              In Stock Only
            </label>
            <Switch
              id="available-only-toggle"
              checked={availableOnly}
              onCheckedChange={setAvailableOnly}
            />
          </div>
        </div>

        {/* Category Quick Pills */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                selectedCategory === "all"
                  ? "bg-[#14452f] text-[#faf6ec]"
                  : "bg-[#f5edd6] text-[#14452f] hover:bg-[#eadcb7]"
              )}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                  selectedCategory === cat.slug
                    ? "bg-[#14452f] text-[#faf6ec]"
                    : "bg-[#f5edd6] text-[#14452f] hover:bg-[#eadcb7]"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d9ceb4] bg-white p-12 text-center space-y-3">
          <p className="text-base font-bold text-[#14452f]">
            No grocery items match your search
          </p>
          <p className="text-sm text-[#5c635e]">
            Try searching another product name or clearing active filters.
          </p>
          {hasActiveFilters && (
            <Button variant="secondary" onClick={clearFilters}>
              Reset All Filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
