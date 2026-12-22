"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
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
  DEFAULT_SHIPPING_CONFIG,
} from "@/lib/shipping";
import {
  getCartItemKey,
  useActiveCartItems,
  useCartStore,
} from "@/store/cart-store";

export function CartDrawer() {
  const router = useRouter();
  const { status } = useSession();
  const { openModal } = useAuthModal();
  const t = useTranslations("cart");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const items = useActiveCartItems();
  const drawerOpen = useCartStore((s) => s.drawerOpen);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const [couponCode, setCouponCode] = React.useState("");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, setDrawerOpen]);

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
  });
  const totalPaise = subtotalPaise + shippingPaise;
  const remainingForFree = Math.max(
    0,
    DEFAULT_SHIPPING_CONFIG.freeShippingAbovePaise - subtotalPaise
  );
  const freeProgress = Math.min(
    100,
    Math.round(
      (subtotalPaise / DEFAULT_SHIPPING_CONFIG.freeShippingAbovePaise) * 100
    )
  );

  function handleCouponSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!couponCode.trim()) return;
    toast.info(
      t("couponToast", {
        threshold: formatInr(DEFAULT_SHIPPING_CONFIG.freeShippingAbovePaise),
      })
    );
  }

  if (!mounted) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-cinnamon-900/45"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-dvh w-full max-w-md flex-col border-l border-sand-300 bg-cream-50 shadow-warm-lg"
          >
            <div className="flex items-center justify-between border-b border-sand-300 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-chili-500" />
                <h2
                  id="cart-drawer-title"
                  className="font-serif text-xl font-bold text-cinnamon-700"
                >
                  {t("title")}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-cinnamon-500 hover:bg-sand-100 hover:text-cinnamon-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-sand-200 bg-sand-100/70 px-5 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-cinnamon-700">
                  <Truck className="h-4 w-4 shrink-0 text-cardamom-600" />
                  {remainingForFree === 0 ? (
                    <span className="font-semibold text-cardamom-700">
                      {t("freeUnlocked")}
                    </span>
                  ) : (
                    <span>
                      {t("addMoreForFree", {
                        amount: formatInr(remainingForFree),
                      })}
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sand-300">
                  <div
                    className="h-full rounded-full bg-cardamom-500 transition-all duration-300"
                    style={{ width: `${freeProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-turmeric-100 text-chili-500">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-cinnamon-700">
                    {t("emptyTitle")}
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm text-cinnamon-500">
                    {t("emptyDrawerDesc")}
                  </p>
                  <Button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      router.push("/shop");
                    }}
                    className="mt-5"
                  >
                    {t("browseShort")}
                  </Button>
                </div>
              ) : (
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
                      className="flex gap-3.5 rounded-2xl border border-sand-300 bg-card p-3 shadow-sm"
                    >
                      <Link
                        href={itemHref}
                        onClick={() => setDrawerOpen(false)}
                        className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-sand-100"
                      >
                        <SpiceImage
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            {isBlend ? (
                              <BlendCartLineDetails
                                item={item}
                                onNavigate={() => setDrawerOpen(false)}
                              />
                            ) : (
                              <>
                                <Link
                                  href={itemHref}
                                  onClick={() => setDrawerOpen(false)}
                                  className="font-serif text-sm font-semibold text-cinnamon-700 hover:text-chili-500"
                                >
                                  {item.productName}
                                </Link>
                                <p className="text-xs text-cinnamon-400">
                                  {t("packLabel", {
                                    weight: formatWeight(item.weightGram, locale),
                                  })}{" "}
                                  &bull; {formatInr(item.priceInr)}
                                </p>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(itemKey)}
                            aria-label={`${tCommon("remove")} ${item.productName}`}
                            className="rounded-lg p-1 text-cinnamon-400 hover:bg-chili-50 hover:text-chili-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-sand-300 bg-cream-50">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(itemKey, item.quantity - 1)
                              }
                              aria-label="-"
                              className="px-2 py-1 text-cinnamon-700 hover:bg-sand-100"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[1.75rem] text-center text-xs font-bold text-cinnamon-700">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={item.quantity >= item.maxStock}
                              onClick={() =>
                                updateQuantity(itemKey, item.quantity + 1)
                              }
                              aria-label="+"
                              className="px-2 py-1 text-cinnamon-700 hover:bg-sand-100 disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="font-serif text-sm font-bold text-cinnamon-700">
                            {formatInr(item.priceInr * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-sand-300 bg-card px-5 py-4">
                <form onSubmit={handleCouponSubmit} className="mb-4 flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cinnamon-400" />
                    <Input
                      value={couponCode}
                      onChange={(e) =>
                        setCouponCode(e.target.value.toUpperCase())
                      }
                      placeholder={t("couponPlaceholder")}
                      aria-label={t("couponPlaceholder")}
                      className="h-9 bg-cream-50 pl-8 text-xs"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    className="h-9"
                  >
                    {tCommon("apply")}
                  </Button>
                </form>

                <dl className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-cinnamon-500">
                    <dt>{t("totalWeight")}</dt>
                    <dd>{formatWeight(totalWeightGram, locale)}</dd>
                  </div>
                  <div className="flex justify-between text-cinnamon-500">
                    <dt>{t("subtotal")}</dt>
                    <dd>{formatInr(subtotalPaise)}</dd>
                  </div>
                  <div className="flex justify-between text-cinnamon-500">
                    <dt>{t("shippingEst")}</dt>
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
                  <div className="flex justify-between border-t border-sand-200 pt-2 font-serif text-base font-bold text-cinnamon-700">
                    <dt>{t("estimatedTotal")}</dt>
                    <dd>{formatInr(totalPaise)}</dd>
                  </div>
                </dl>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setDrawerOpen(false);
                      router.push("/cart");
                    }}
                  >
                    {t("viewBag")}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      if (status !== "authenticated") {
                        openModal({
                          callbackUrl: "/checkout",
                          fromRedirect: true,
                        });
                        return;
                      }
                      router.push("/checkout");
                    }}
                  >
                    {t("checkout")}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
