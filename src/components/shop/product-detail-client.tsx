"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Award,
  Check,
  Clock,
  Leaf,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthModal } from "@/components/auth/auth-context";
import { SpiceImage } from "@/components/shared/spice-image";
import { PincodeChecker } from "@/components/shop/pincode-checker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { formatInr, formatWeight } from "@/lib/format";
import type { ProductDTO } from "@/server/services/catalog-service";
import { useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";

interface ProductDetailClientProps {
  product: ProductDTO;
  fssaiNumber: string;
}

export function ProductDetailClient({
  product,
  fssaiNumber,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { status } = useSession();
  const { openModal } = useAuthModal();
  const addItem = useCartStore((s) => s.addItem);

  const initialVariant =
    product.variants.find((v) => v.weightGram === 100 && v.stock > 0) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0];

  const [selectedVariantId, setSelectedVariantId] = React.useState(
    initialVariant?.id ?? ""
  );
  const [quantity, setQuantity] = React.useState(1);
  const [addedFeedback, setAddedFeedback] = React.useState(false);

  const gallerySlides = React.useMemo(
    () => [
      {
        id: "main",
        src: product.imageUrl,
        label: `${product.name} — Fresh Batch`,
      },
      {
        id: "dabba",
        src: "/images/spices/hero-thali.svg",
        label: "Packed in Moisture-Lock Pouches",
      },
    ],
    [product.imageUrl, product.name]
  );

  const [activeSlideIndex, setActiveSlideIndex] = React.useState(0);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const isOutOfStock = !activeVariant || activeVariant.stock <= 0;

  React.useEffect(() => {
    if (activeVariant && quantity > activeVariant.stock && activeVariant.stock > 0) {
      setQuantity(activeVariant.stock);
    } else if (activeVariant && activeVariant.stock > 0 && quantity < 1) {
      setQuantity(1);
    }
  }, [activeVariant, quantity]);

  function addSelectedToCart() {
    if (!activeVariant || isOutOfStock) return false;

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
      quantity
    );
    return true;
  }

  function handleAddToCart() {
    if (!addSelectedToCart() || !activeVariant) return;
    setAddedFeedback(true);
    toast.success(
      `Added ${quantity} × ${product.name} (${formatWeight(activeVariant.weightGram)}) to bag`
    );
    window.setTimeout(() => setAddedFeedback(false), 1400);
  }

  function handleBuyNow() {
    if (!addSelectedToCart()) return;
    if (status !== "authenticated") {
      openModal({ callbackUrl: "/checkout", fromRedirect: true });
      return;
    }
    router.push("/checkout");
  }

  const activeSlide = gallerySlides[activeSlideIndex] ?? gallerySlides[0];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      {/* Left: Image Gallery */}
      <div className="lg:col-span-6">
        <div className="overflow-hidden rounded-2xl border border-sand-300 bg-card p-3 shadow-warm">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-sand-100">
            <SpiceImage
              src={activeSlide.src}
              alt={activeSlide.label}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover"
            />
            {product.isFeatured && (
              <Badge variant="turmeric" className="absolute left-4 top-4 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-chili-500" />
                Small-Batch Signature
              </Badge>
            )}
          </div>

          {/* Thumbnail selector */}
          <div className="mt-3 grid grid-cols-4 gap-3">
            {gallerySlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlideIndex(idx)}
                aria-label={`View image: ${slide.label}`}
                className={cn(
                  "relative aspect-[4/5] overflow-hidden rounded-xl border-2 bg-sand-100 transition-all",
                  idx === activeSlideIndex
                    ? "border-chili-500 ring-2 ring-turmeric-400/50"
                    : "border-sand-300 opacity-75 hover:opacity-100"
                )}
              >
                <SpiceImage
                  src={slide.src}
                  alt={slide.label}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Product Info & Purchase Controls */}
      <div className="flex flex-col space-y-6 lg:col-span-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-chili-500">
            <span>{product.category.name}</span>
            {product.origin && (
              <>
                <span aria-hidden="true">&bull;</span>
                <span className="text-cinnamon-500">{product.origin}</span>
              </>
            )}
          </div>

          <h1 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-cinnamon-500">
            {product.description}
          </p>
        </div>

        {/* Price & Stock Status */}
        <div className="flex flex-wrap items-baseline justify-between gap-4 rounded-2xl border border-sand-300 bg-card px-5 py-4 shadow-sm">
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-cinnamon-400">
              MRP (Inclusive of all taxes)
            </span>
            <div className="mt-0.5 flex items-baseline gap-2.5">
              <span className="font-serif text-3xl font-bold text-cinnamon-700">
                {activeVariant ? formatInr(activeVariant.priceInr) : "—"}
              </span>
              {activeVariant && (
                <span className="text-sm font-medium text-cinnamon-400">
                  / {formatWeight(activeVariant.weightGram)}
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            {isOutOfStock ? (
              <Badge variant="chili">Out of Stock</Badge>
            ) : activeVariant.stock <= 8 ? (
              <Badge variant="turmeric">
                Low Stock ({activeVariant.stock} packs left)
              </Badge>
            ) : (
              <Badge variant="cardamom">
                In Stock ({activeVariant.stock} packs ready)
              </Badge>
            )}
            {activeVariant && (
              <p className="mt-1 text-xs text-cinnamon-400">
                SKU: {activeVariant.sku}
              </p>
            )}
          </div>
        </div>

        {/* Weight Selector */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-cinnamon-700">
              Select Pack Weight
            </span>
            <span className="text-xs text-cinnamon-400">
              Moisture-barrier zip pouch
            </span>
          </div>

          <div
            className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
            role="radiogroup"
            aria-label="Pack weight options"
          >
            {product.variants.map((variant) => {
              const selected = variant.id === activeVariant?.id;
              const depleted = variant.stock <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-3 text-left transition-all",
                    selected
                      ? "border-chili-500 bg-chili-50/60 ring-2 ring-chili-500/25"
                      : "border-sand-300 bg-card hover:border-turmeric-400",
                    depleted && "opacity-60"
                  )}
                >
                  <span className="text-sm font-bold text-cinnamon-700">
                    {formatWeight(variant.weightGram)}
                  </span>
                  <span className="mt-0.5 text-xs font-medium text-cinnamon-500">
                    {formatInr(variant.priceInr)}
                  </span>
                  {depleted && (
                    <span className="mt-1 text-[10px] font-semibold uppercase text-chili-600">
                      Sold out
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity Stepper + Add to Cart / Buy Now */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex h-12 items-center justify-between rounded-xl border border-sand-300 bg-card px-2 sm:w-36">
            <button
              type="button"
              disabled={isOutOfStock || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-cinnamon-700 hover:bg-sand-100 disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>

            <span
              aria-live="polite"
              className="min-w-[2rem] text-center text-sm font-bold text-cinnamon-700"
            >
              {isOutOfStock ? 0 : quantity}
            </span>

            <button
              type="button"
              disabled={
                isOutOfStock ||
                !activeVariant ||
                quantity >= activeVariant.stock
              }
              onClick={() =>
                setQuantity((q) =>
                  activeVariant ? Math.min(activeVariant.stock, q + 1) : q
                )
              }
              aria-label="Increase quantity"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-cinnamon-700 hover:bg-sand-100 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <Button
            type="button"
            size="lg"
            variant={addedFeedback ? "cardamom" : "default"}
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="flex-1"
          >
            {addedFeedback ? (
              <>
                <Check className="h-4 w-4" />
                Added to Bag
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </Button>

          <Button
            type="button"
            size="lg"
            variant="turmeric"
            disabled={isOutOfStock}
            onClick={handleBuyNow}
            className="flex-1"
          >
            <Zap className="h-4 w-4" />
            Buy Now
          </Button>
        </div>

        {/* Pincode Checker */}
        <PincodeChecker />

        {/* Ingredients, Usage, Shelf Life & FSSAI */}
        <div className="space-y-4 rounded-2xl border border-sand-300 bg-card p-5 shadow-sm">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-cinnamon-700">
              <Leaf className="h-4 w-4 text-cardamom-500" />
              Ingredients
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-cinnamon-500">
              {product.ingredients}
            </p>
          </div>

          {product.usageTips && (
            <div className="border-t border-sand-200 pt-4">
              <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-cinnamon-700">
                <Sparkles className="h-4 w-4 text-turmeric-600" />
                Chef&apos;s Usage Tip
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-cinnamon-500">
                {product.usageTips}
              </p>
            </div>
          )}

          <div className="grid gap-3 border-t border-sand-200 pt-4 text-xs text-cinnamon-500 sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-cinnamon-400" />
              <div>
                <p className="font-semibold text-cinnamon-700">Shelf Life</p>
                <p>{product.shelfLife || "12 months from packaging"}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Award className="mt-0.5 h-4 w-4 shrink-0 text-cardamom-500" />
              <div>
                <p className="font-semibold text-cinnamon-700">
                  FSSAI &amp; Batch Purity
                </p>
                <p>Lic. No. {fssaiNumber} &bull; {siteConfig.trustSignals[0]}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-sand-100 px-3.5 py-2.5 text-xs text-cinnamon-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-cardamom-600" />
            <span>
              Packed hygienically in small batches. Easy replacement if seal is
              damaged in transit.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
