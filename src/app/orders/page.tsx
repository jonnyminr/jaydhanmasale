import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, Package, Truck } from "lucide-react";
import { auth } from "@/auth";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getLocalizedSnapshotIngredientName,
  getOrderItemSummary,
} from "@/lib/blend";
import { formatDateLocalized, formatInr, formatWeight } from "@/lib/format";
import { db } from "@/server/db";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("orders");
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function OrdersPage() {
  const [session, locale, t] = await Promise.all([
    auth(),
    getLocale(),
    getTranslations("orders"),
  ]);
  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/orders");
  }

  const orders = await db.order.findMany({
    where: { userId: session.user.id },
    include: {
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="container max-w-5xl flex-1 py-8 md:py-12">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
            {t("eyebrow")}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-cinnamon-500">{t("subtitle")}</p>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-sand-300 bg-card p-12 text-center shadow-sm">
            <Package className="mx-auto h-10 w-10 text-cinnamon-400" />
            <h2 className="mt-4 font-serif text-2xl font-bold text-cinnamon-700">
              {t("emptyTitle")}
            </h2>
            <p className="mt-2 text-sm text-cinnamon-500">{t("emptyDesc")}</p>
            <Button asChild className="mt-6">
              <Link href="/shop">{t("shopBtn")}</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-300 bg-card p-5 shadow-sm transition-shadow hover:shadow-warm sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-serif text-lg font-bold text-cinnamon-700">
                      {order.orderNumber}
                    </span>
                    <Badge
                      variant={
                        order.status === "CANCELLED"
                          ? "chili"
                          : order.status === "DELIVERED" ||
                              order.status === "PAID"
                            ? "cardamom"
                            : "turmeric"
                      }
                    >
                      {t(`statuses.${order.status}`)}
                    </Badge>
                    {order.trackingNumber && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-sand-300 bg-cream-100 px-2.5 py-0.5 text-xs font-medium text-cinnamon-600">
                        <Truck className="h-3 w-3 text-chili-500" />
                        {order.trackingNumber}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-cinnamon-500">
                    {t("placedLine", {
                      date: formatDateLocalized(order.createdAt, locale),
                      count: order.items.length,
                      weight: formatWeight(order.totalWeightGram, locale),
                    })}{" "}
                    <strong className="text-cinnamon-700">
                      {formatInr(order.total)}
                    </strong>
                  </p>

                  <div className="space-y-1 text-xs text-cinnamon-400">
                    {order.items.map((raw) => {
                      const summary = getOrderItemSummary(raw);
                      const blendList = summary.blendSnapshot?.ingredients
                        .map(
                          (ing) =>
                            `${getLocalizedSnapshotIngredientName(ing, locale)} (${formatWeight(ing.grams, locale)})`
                        )
                        .join(", ");
                      return (
                        <div key={raw.id}>
                          <span>
                            {summary.name} (
                            {formatWeight(summary.weightGram, locale)} &times;{" "}
                            {summary.quantity})
                          </span>
                          {blendList && (
                            <p className="text-[11px] text-cinnamon-500">
                              &bull; {blendList}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Button asChild variant="outline" size="sm" className="shrink-0">
                  <Link href={`/orders/${order.id}`}>
                    {t("viewOrderInvoice")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
