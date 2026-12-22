"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthModal } from "@/components/auth/auth-context";
import { BlendCartLineDetails } from "@/components/cart/blend-cart-details";
import { SpiceImage } from "@/components/shared/spice-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatInr, formatWeight } from "@/lib/format";
import {
  calculateShippingPaise,
  calculateShippingParcelWeightGram,
  type ShippingRatesConfig,
} from "@/lib/shipping";
import {
  getCartItemKey,
  useActiveCartItems,
  useCartStore,
} from "@/store/cart-store";

export function CartPageClient({
  shippingConfig,
}: {
  shippingConfig: ShippingRatesConfig;
}) {
  const router = useRouter();
  const { status } = useSession();
  const { openModal } = useAuthModal();
  const t = useTranslations("cart");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const items = useActiveCartItems();
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const [couponCode, setCouponCode] = React.useState("");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="rounded-2xl border border-sand-300 bg-card p-10 text-center text-sm text-cinnamon-500">
        {t("loading")}
      </div>
    );
  }

  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.priceInr * item.quantity,
    0
  );
  const totalWeightGram = items.reduce(
    (sum, item) => sum + item.weightGram * item.quantity,
    0
  );
  const parcelWeightGram = calculateShippingParcelWeightGram(
    items.map((item) => ({
      weightGram: item.weightGram,
      quantity: item.quantity,
      isCustomBlend: Boolean(item.customBlendId),
    }))
  );
  const shippingPaise = calculateShippingPaise({
    subtotalPaise,
    totalWeightGram: parcelWeightGram,
    config: shippingConfig,
  });
  const totalPaise = subtotalPaise + shippingPaise;
  const remainingForFree = Math.max(
    0,
    shippingConfig.freeShippingAbovePaise - subtotalPaise
  );

  function handleCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponCode.trim()) return;
    toast.info(
      t("couponToast", {
        threshold: formatInr(shippingConfig.freeShippingAbovePaise),
      })
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-sand-300 bg-card px-6 py-16 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-turmeric-100 text-chili-500">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="mt-5 font-serif text-3xl font-bold text-cinnamon-700">
          {t("emptyTitle")}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-cinnamon-500">
          {t("emptyPageDesc")}
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/shop">
            <ArrowLeft className="h-4 w-4" />
            {t("browseBtn")}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <div className="flex items-center justify-between">
          <p className="text-sm text-cinnamon-500">
            {items.length === 1
              ? t("packSingleCount", {
                  weight: formatWeight(totalWeightGram, locale),
                })
              : t("packsCount", {
                  count: items.length,
                  weight: formatWeight(totalWeightGram, locale),
                })}
          </p>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-chili-600 hover:underline"
          >
            {t("clearBag")}
          </button>
        </div>

        <ul className="space-y-4">
          {items.map((item) => {
            const itemKey = getCartItemKey(item);
            const isBlend = item.kind === "blend" || Boolean(item.customBlendId);
            const itemHref = isBlend && item.customBlendId
              ? `/create-your-masala?edit=${item.customBlendId}`
              : `/products/${item.productSlug}`;
            return (
            <li
              key={itemKey}
              className="flex flex-col gap-4 rounded-2xl border border-sand-300 bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-1 items-start gap-4">
                <Link
                  href={itemHref}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-sand-100"
                >
                  <SpiceImage
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  {isBlend ? (
                    <>
                      <BlendCartLineDetails item={item} />
                      <p className="mt-1.5 text-sm font-semibold text-cinnamon-700">
                        {t("perPack", { price: formatInr(item.priceInr) })}
                      </p>
                    </>
                  ) : (
                    <>
                      <Link
                        href={itemHref}
                        className="font-serif text-lg font-semibold text-cinnamon-700 hover:text-chili-500"
                      >
                        {item.productName}
                      </Link>
                      <p className="mt-0.5 text-xs text-cinnamon-500">
                        {formatWeight(item.weightGram, locale)} &bull; SKU:{" "}
                        {item.sku}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-cinnamon-700">
                        {t("perPack", { price: formatInr(item.priceInr) })}
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-sand-200 pt-3 sm:border-t-0 sm:pt-0">
                <div className="inline-flex h-10 items-center rounded-xl border border-sand-300 bg-cream-50">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(itemKey, item.quantity - 1)
                    }
                    aria-label="-"
                    className="px-3 py-2 text-cinnamon-700 hover:bg-sand-100"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[2.25rem] text-center text-sm font-bold text-cinnamon-700">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={item.quantity >= item.maxStock}
                    onClick={() =>
                      updateQuantity(itemKey, item.quantity + 1)
                    }
                    aria-label="+"
                    className="px-3 py-2 text-cinnamon-700 hover:bg-sand-100 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <div className="font-serif text-lg font-bold text-cinnamon-700">
                    {formatInr(item.priceInr * item.quantity)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(itemKey)}
                    className="mt-1 inline-flex items-center gap-1 text-xs text-cinnamon-400 hover:text-chili-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {tCommon("remove")}
                  </button>
                </div>
              </div>
            </li>
            );
          })}
        </ul>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-chili-500 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("continueShopping")}
        </Link>
      </div>

      <aside className="lg:col-span-4">
        <div className="sticky top-24 rounded-2xl border border-sand-300 bg-card p-6 shadow-warm">
          <h2 className="font-serif text-xl font-bold text-cinnamon-700">
            {t("orderSummary")}
          </h2>

          <div className="mt-4 rounded-xl border border-sand-200 bg-sand-100/70 p-3.5 text-xs">
            <div className="flex items-start gap-2">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-cardamom-600" />
              {remainingForFree === 0 ? (
                <span className="font-semibold text-cardamom-700">
                  {t("freeUnlocked")}
                </span>
              ) : (
                <span className="text-cinnamon-600">
                  {t("addMoreForFreeAbove", {
                    amount: formatInr(remainingForFree),
                    threshold: formatInr(shippingConfig.freeShippingAbovePaise),
                  })}
                </span>
              )}
            </div>
          </div>

          <form onSubmit={handleCoupon} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cinnamon-400" />
              <Input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder={t("couponPlaceholder")}
                aria-label={t("couponPlaceholder")}
                className="h-10 pl-9 text-xs"
              />
            </div>
            <Button type="submit" variant="outline" className="h-10">
              {tCommon("apply")}
            </Button>
          </form>

          <dl className="mt-5 space-y-2.5 border-t border-sand-200 pt-4 text-sm">
            <div className="flex justify-between text-cinnamon-600">
              <dt>{t("itemsSubtotal")}</dt>
              <dd>{formatInr(subtotalPaise)}</dd>
            </div>
            <div className="flex justify-between text-cinnamon-600">
              <dt>{t("parcelWeight")}</dt>
              <dd>{formatWeight(totalWeightGram, locale)}</dd>
            </div>
            <div className="flex justify-between text-cinnamon-600">
              <dt>{t("indiaPostShipping")}</dt>
              <dd>
                {shippingPaise === 0 ? (
                  <span className="font-semibold text-cardamom-600">
                    {tCommon("free")}
                  </span>
                ) : (
                  formatInr(shippingPaise)
                )}
              </dd>
            </div>
            <div className="flex justify-between border-t border-sand-200 pt-3 font-serif text-lg font-bold text-cinnamon-700">
              <dt>{t("total")}</dt>
              <dd>{formatInr(totalPaise)}</dd>
            </div>
          </dl>

          <Button
            type="button"
            size="lg"
            className="mt-6 w-full"
            onClick={() => {
              if (status !== "authenticated") {
                openModal({ callbackUrl: "/checkout", fromRedirect: true });
                return;
              }
              router.push("/checkout");
            }}
          >
            {t("proceedCheckout")}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-cinnamon-400">
            <ShieldCheck className="h-4 w-4 text-cardamom-600" />
            {t("razorpayTrust")}
          </p>
        </div>
      </aside>
    </div>
  );
}
