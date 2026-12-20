import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, CheckCircle2, Truck } from "lucide-react";
import { auth } from "@/auth";
import { Footer } from "@/components/landing/footer";
import { OrderTimeline } from "@/components/orders/order-timeline";
import {
  PrintableGstInvoice,
  TrackingAndInvoiceActions,
} from "@/components/orders/printable-invoice";
import { StoreHeader } from "@/components/shared/store-header";
import { Badge } from "@/components/ui/badge";
import { db } from "@/server/db";
import { getStoreShippingConfig } from "@/server/services/catalog-service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("orders");
  return {
    title: t("viewOrderInvoice"),
  };
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { paid?: string };
}) {
  const [session, t] = await Promise.all([
    auth(),
    getTranslations("orders"),
  ]);
  if (!session?.user) {
    redirect(`/?login=1&callbackUrl=/orders/${params.id}`);
  }

  const [order, storeConfig] = await Promise.all([
    db.order.findFirst({
      where: {
        id: params.id,
        ...(session.user.role === "ADMIN" ? {} : { userId: session.user.id }),
      },
      include: {
        items: true,
        payments: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    getStoreShippingConfig(),
  ]);

  if (!order) {
    notFound();
  }

  const addr = order.addressSnapshot as {
    fullName?: string;
    phone?: string;
    line1?: string;
    line2?: string | null;
    city?: string;
    state?: string;
    pincode?: string;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="container max-w-4xl flex-1 py-8 md:py-12">
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cinnamon-500 hover:text-chili-500"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("backToOrders")}
          </Link>

          <TrackingAndInvoiceActions trackingNumber={order.trackingNumber} />
        </div>

        {searchParams.paid === "1" && order.status === "PAID" && (
          <div className="no-print mb-6 flex items-start gap-3 rounded-2xl border border-cardamom-200 bg-cardamom-50 p-5 text-cardamom-800">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-cardamom-600" />
            <div>
              <h2 className="font-serif text-lg font-bold text-cardamom-800">
                {t("confirmedTitle")}
              </h2>
              <p className="mt-1 text-sm text-cardamom-700">
                {t("confirmedDesc")}
              </p>
            </div>
          </div>
        )}

        <div className="no-print space-y-6 rounded-2xl border border-sand-300 bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand-200 pb-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-cinnamon-400">
                {t("orderNumber")}
              </p>
              <h1 className="mt-1 font-serif text-2xl font-bold text-cinnamon-700 sm:text-3xl">
                {order.orderNumber}
              </h1>
            </div>
            <Badge
              variant={
                order.status === "CANCELLED"
                  ? "chili"
                  : order.status === "DELIVERED" || order.status === "PAID"
                    ? "cardamom"
                    : "turmeric"
              }
              className="px-3 py-1 text-xs"
            >
              {t(`statuses.${order.status}`)}
            </Badge>
          </div>

          <OrderTimeline
            status={order.status}
            createdAt={order.createdAt}
            paidAt={order.paidAt}
            packedAt={order.packedAt}
            shippedAt={order.shippedAt}
            deliveredAt={order.deliveredAt}
            cancelledAt={order.cancelledAt}
          />

          <div className="flex items-start gap-3 rounded-xl border border-sand-200 bg-cream-100 p-4 text-sm">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-chili-500" />
            <div>
              <p className="font-semibold text-cinnamon-700">
                {t("consignmentTitle")}
              </p>
              {order.trackingNumber ? (
                <p className="mt-0.5 text-cinnamon-600">
                  {t("trackingNumberLabel")}{" "}
                  <strong>{order.trackingNumber}</strong>{" "}
                  <span className="text-xs text-cinnamon-400">
                    {t("trackingHint")}
                  </span>
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-cinnamon-500">
                  {t("noTrackingHint")}
                </p>
              )}
            </div>
          </div>
        </div>

        <PrintableGstInvoice
          fssaiNumber={storeConfig.fssaiNumber}
          order={{
            orderNumber: order.orderNumber,
            createdAtIso: order.createdAt.toISOString(),
            status: order.status,
            subtotal: order.subtotal,
            shippingFee: order.shippingFee,
            total: order.total,
            totalWeightGram: order.totalWeightGram,
            trackingNumber: order.trackingNumber,
            razorpayPaymentId: order.payments[0]?.razorpayPaymentId ?? null,
            address: addr,
            items: order.items,
          }}
        />
      </main>
      <Footer />
    </div>
  );
}
