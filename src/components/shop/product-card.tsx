"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { SpiceImage } from "@/components/shared/spice-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatInr, formatWeight } from "@/lib/format";
import type { ProductDTO } from "@/server/services/catalog-service";
import { useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: ProductDTO;
  initialWeight?: number;
}

export function ProductCard({ product, initialWeight }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);

  const defaultVariant =
    (initialWeight
      ? product.variants.find((v) => v.weightGram === initialWeight)
      : undefined) ??
    product.variants.find((v) => v.weightGram === 100 && v.stock > 0) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0];

  const [selectedVariantId, setSelectedVariantId] = React.useState(
    defaultVariant?.id ?? ""
  );
  const [justAdded, setJustAdded] = React.useState(false);

  React.useEffect(() => {
    if (initialWeight) {
      const match = product.variants.find((v) => v.weightGram === initialWeight);
      if (match) setSelectedVariantId(match.id);
    }
  }, [initialWeight, product.variants]);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const isOutOfStock = !activeVariant || activeVariant.stock <= 0;
  const isLowStock =
    activeVariant && activeVariant.stock > 0 && activeVariant.stock <= 8;

  function handleQuickAdd() {
    if (!activeVariant || isOutOfStock) return;

    addItem(
      {
        variantId: activeVariant.id,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        imageUrl: product.imageUrl,
        weightGram: activeVariant.weightGram,
        priceInr: activeVariant.priceInr,
        sku: activeVariant.sku,
        maxStock: activeVariant.stock,
      },
      1
    );

    setJustAdded(true);
    toast.success(
      `Added ${product.name} (${formatWeight(activeVariant.weightGram)}) to bag`
    );
    window.setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sand-300 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-warm">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-sand-100"
      >
        <SpiceImage
          src={product.imageUrl}
          alt={`${product.name} — ${product.origin || product.category.name}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.isFeatured && (
            <Badge variant="turmeric" className="shadow-sm">
              Signature
            </Badge>
          )}
          {isOutOfStock && (
            <Badge variant="chili" className="shadow-sm">
              Out of stock
            </Badge>
          )}
          {isLowStock && (
            <Badge variant="outline" className="bg-cream-50/95 text-chili-600 shadow-sm">
              Only {activeVariant.stock} left
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-cinnamon-400">
          <span className="font-medium uppercase tracking-wider">
            {product.category.name}
          </span>
          {product.origin && (
            <span className="truncate">{product.origin}</span>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 font-serif text-xl font-semibold text-cinnamon-700 transition-colors group-hover:text-chili-500"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-cinnamon-500">
          {product.description}
        </p>

        {/* Interactive weight selector */}
        <div className="mt-4">
          <span className="sr-only">Choose pack weight</span>
          <div className="flex flex-wrap gap-1.5">
            {product.variants.map((variant) => {
              const selected = variant.id === activeVariant?.id;
              const depleted = variant.stock <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  aria-pressed={selected}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                    selected
                      ? "border-cinnamon-700 bg-cinnamon-700 text-cream-50"
                      : "border-sand-300 bg-cream-100 text-cinnamon-700 hover:border-turmeric-400 hover:bg-turmeric-50",
                    depleted && !selected && "opacity-50 line-through"
                  )}
                >
                  {formatWeight(variant.weightGram)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-sand-200 pt-4">
          <div className="pt-1">
            <span className="block text-[11px] uppercase tracking-wider text-cinnamon-400">
              {activeVariant ? formatWeight(activeVariant.weightGram) : ""} Pack
            </span>
            <span className="font-serif text-lg font-bold text-cinnamon-700">
              {activeVariant ? formatInr(activeVariant.priceInr) : "—"}
            </span>
          </div>

          <Button
            type="button"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            variant={justAdded ? "cardamom" : "default"}
            className="mt-1 shrink-0"
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                {isOutOfStock ? "Sold out" : "Add"}
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
