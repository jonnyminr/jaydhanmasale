"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatWeight } from "@/lib/format";
import type { ProductDTO } from "@/server/services/catalog-service";
import { cn } from "@/lib/utils";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  _count: { products: number };
}

interface ShopCatalogClientProps {
  categories: CategoryItem[];
  products: ProductDTO[];
  total: number;
  page: number;
  totalPages: number;
  initialFilters: {
    category: string;
    search: string;
    weight?: number;
    sort: "popular" | "price_asc" | "price_desc" | "newest";
  };
}

const WEIGHT_OPTIONS = [50, 100, 250, 500];

export function ShopCatalogClient({
  categories,
  products,
  total,
  page,
  totalPages,
  initialFilters,
}: ShopCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchText, setSearchText] = React.useState(initialFilters.search);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setSearchText(initialFilters.search);
  }, [initialFilters.search]);

  React.useEffect(() => {
    if (searchParams.get("focus") === "search") {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);

  const updateUrl = React.useCallback(
    (updates: Record<string, string | number | undefined | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("focus");

      Object.entries(updates).forEach(([key, val]) => {
        if (val === undefined || val === null || val === "" || val === "all") {
          params.delete(key);
        } else {
          params.set(key, String(val));
        }
      });

      const query = params.toString();
      router.push(query ? `/shop?${query}` : "/shop", { scroll: false });
    },
    [router, searchParams]
  );

  // Instant debounced search synced with URL
  React.useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed === initialFilters.search) return;

    const timer = window.setTimeout(() => {
      updateUrl({ search: trimmed || null, page: 1 });
    }, 260);

    return () => window.clearTimeout(timer);
  }, [searchText, initialFilters.search, updateUrl]);

  const hasActiveFilters =
    (initialFilters.category && initialFilters.category !== "all") ||
    Boolean(initialFilters.search) ||
    Boolean(initialFilters.weight) ||
    initialFilters.sort !== "popular";

  return (
    <div className="space-y-8">
      {/* Search & Sort Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-sand-300 bg-card p-4 shadow-sm sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cinnamon-400" />
          <Input
            ref={searchInputRef}
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search haldi, garam masala, Lakadong, Kerala..."
            aria-label="Search masale"
            className="pl-10 pr-9"
          />
          {searchText && (
            <button
              type="button"
              onClick={() => {
                setSearchText("");
                updateUrl({ search: null, page: 1 });
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-cinnamon-400 hover:bg-sand-100 hover:text-cinnamon-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Weight filter chips */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by pack weight">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-cinnamon-400">
              Weight:
            </span>
            <button
              type="button"
              onClick={() => updateUrl({ weight: null, page: 1 })}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
                !initialFilters.weight
                  ? "border-cinnamon-700 bg-cinnamon-700 text-cream-50"
                  : "border-sand-300 bg-cream-100 text-cinnamon-700 hover:bg-sand-100"
              )}
            >
              All
            </button>
            {WEIGHT_OPTIONS.map((w) => {
              const active = initialFilters.weight === w;
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() =>
                    updateUrl({ weight: active ? null : w, page: 1 })
                  }
                  className={cn(
                    "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-cinnamon-700 bg-cinnamon-700 text-cream-50"
                      : "border-sand-300 bg-cream-100 text-cinnamon-700 hover:bg-sand-100"
                  )}
                >
                  {formatWeight(w)}
                </button>
              );
            })}
          </div>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="shop-sort" className="sr-only">
              Sort products
            </label>
            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-cinnamon-400" />
              <select
                id="shop-sort"
                value={initialFilters.sort}
                onChange={(e) =>
                  updateUrl({ sort: e.target.value, page: 1 })
                }
                className="h-10 rounded-xl border border-input bg-cream-50 pl-9 pr-4 text-sm font-medium text-cinnamon-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-500"
              >
                <option value="popular">Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest Batches</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="navigation"
        aria-label="Spice categories"
      >
        <button
          type="button"
          onClick={() => updateUrl({ category: null, page: 1 })}
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            !initialFilters.category || initialFilters.category === "all"
              ? "border-chili-500 bg-chili-500 text-cream-50 shadow-sm"
              : "border-sand-300 bg-cream-50 text-cinnamon-700 hover:border-turmeric-400 hover:bg-turmeric-50"
          )}
        >
          All Masale
        </button>

        {categories
          .filter((cat) => cat._count.products > 0)
          .map((cat) => {
            const active = initialFilters.category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  updateUrl({ category: active ? null : cat.slug, page: 1 })
                }
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-chili-500 bg-chili-500 text-cream-50 shadow-sm"
                    : "border-sand-300 bg-cream-50 text-cinnamon-700 hover:border-turmeric-400 hover:bg-turmeric-50"
                )}
              >
                {cat.name}{" "}
                <span
                  className={cn(
                    "ml-1 text-xs",
                    active ? "text-cream-100" : "text-cinnamon-400"
                  )}
                >
                  ({cat._count.products})
                </span>
              </button>
            );
          })}
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-cinnamon-500">
          Showing{" "}
          <span className="font-semibold text-cinnamon-700">{products.length}</span>{" "}
          of <span className="font-semibold text-cinnamon-700">{total}</span>{" "}
          freshly ground masale
        </p>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchText("");
              router.push("/shop", { scroll: false });
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </Button>
        )}
      </div>

      {/* Product Grid or Empty State */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-sand-300 bg-card px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-turmeric-100 text-chili-500">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-bold text-cinnamon-700">
            No Masale Match Your Selection
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-cinnamon-500">
            Try clearing your search term or selecting another weight or category chip
            to view all active spices.
          </p>
          <Button
            type="button"
            onClick={() => {
              setSearchText("");
              router.push("/shop");
            }}
            className="mt-6"
          >
            Show All Active Masale
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              initialWeight={initialFilters.weight}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-2 pt-4"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => updateUrl({ page: page - 1 })}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          {Array.from({ length: totalPages }).map((_, idx) => {
            const p = idx + 1;
            return (
              <Button
                key={p}
                type="button"
                variant={p === page ? "default" : "outline"}
                size="sm"
                onClick={() => updateUrl({ page: p })}
              >
                {p}
              </Button>
            );
          })}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => updateUrl({ page: page + 1 })}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </nav>
      )}
    </div>
  );
}
