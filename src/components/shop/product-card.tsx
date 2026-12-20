"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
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
  const t = useTranslations("shop");
  const locale = useLocale();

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
      const match = product.variants.find(
        (v) => v.weightGram === initialWeight
      );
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
      t("addedToast", {
        name: product.name,
        weight: formatWeight(activeVariant.weightGram, locale),
      })
    );
    window.setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sand-300 bg-card p-2.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-warm sm:p-0">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square w-full overflow-hidden rounded-xl bg-sand-100 sm:aspect-[4/5] sm:rounded-none"
      >
        <SpiceImage
          src={product.imageUrl}
          alt={`${product.name} — ${product.origin || product.category.name}`}
          fill
          sizes="(max-width: 640px) 48vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-2 top-2 hidden flex-wrap gap-1.5 sm:left-3 sm:top-3 sm:flex">
          {product.isFeatured && (
            <Badge variant="turmeric" className="shadow-sm">
              {t("signature")}
            </Badge>
          )}
          {isOutOfStock && (
            <Badge variant="chili" className="shadow-sm">
              {t("outOfStock")}
            </Badge>
          )}
          {isLowStock && (
            <Badge
              variant="outline"
              className="bg-cream-50/95 text-chili-600 shadow-sm"
            >
              {t("onlyLeft", { count: activeVariant.stock })}
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col pt-2.5 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[10px] text-cinnamon-400 sm:text-xs">
          <span className="font-medium uppercase tracking-wider">
            {product.category.name}
          </span>
          {product.origin && (
            <span className="hidden truncate sm:inline">{product.origin}</span>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1 font-serif text-sm font-bold leading-snug text-cinnamon-700 transition-colors group-hover:text-chili-500 sm:mt-1.5 sm:text-xl sm:font-semibold"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 hidden line-clamp-2 text-sm leading-relaxed text-cinnamon-500 sm:block">
          {product.description}
        </p>

        <div className="mt-2.5 sm:mt-4">
          <span className="sr-only">{t("weightLabel")}</span>
          <div className="flex flex-wrap gap-1 sm:gap-1.5">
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
                    "rounded-lg border px-2 py-0.5 text-[11px] font-medium transition-colors sm:px-2.5 sm:py-1 sm:text-xs",
                    selected
                      ? "border-cinnamon-700 bg-cinnamon-700 text-cream-50"
                      : "border-sand-300 bg-cream-100 text-cinnamon-700 hover:border-turmeric-400 hover:bg-turmeric-50",
                    depleted && !selected && "opacity-50 line-through"
                  )}
                >
                  {formatWeight(variant.weightGram, locale)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:border-t sm:border-sand-200 sm:pt-4">
          <div className="sm:pt-1">
            <span className="hidden text-[11px] uppercase tracking-wider text-cinnamon-400 sm:block">
              {activeVariant ? formatWeight(activeVariant.weightGram, locale) : ""}{" "}
              {t("packSuffix")}
            </span>
            <span className="font-serif text-base font-bold text-chili-500 sm:text-lg sm:text-cinnamon-700">
              {activeVariant ? formatInr(activeVariant.priceInr) : "—"}
            </span>
          </div>

          <Button
            type="button"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            variant={justAdded ? "cardamom" : "default"}
            className="w-full shrink-0 sm:mt-1 sm:w-auto"
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                {t("added")}
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                {isOutOfStock ? t("soldOut") : t("add")}
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
