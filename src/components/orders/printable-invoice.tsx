"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Copy, ExternalLink, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import {
  getLocalizedSnapshotIngredientName,
  getOrderItemSummary,
  type OrderItemDisplaySummary,
} from "@/lib/blend";
import { formatDateLocalized, formatInr, formatWeight } from "@/lib/format";

export interface InvoiceOrderData {
  orderNumber: string;
  createdAtIso: string;
  status: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  totalWeightGram: number;
  trackingNumber: string | null;
  razorpayPaymentId: string | null;
  address: {
    fullName?: string;
    phone?: string;
    line1?: string;
    line2?: string | null;
    city?: string;
    state?: string;
    pincode?: string;
  };
  items: Array<{
    id: string;
    variantId: string | null;
    customBlendId: string | null;
    productNameSnapshot: string;
    weightGramSnapshot: number;
    quantity: number;
    unitPrice: number;
    blendSnapshot?: unknown;
  }>;
}

const INDIA_POST_TRACK_URL =
  "https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx";

export function TrackingAndInvoiceActions({
  trackingNumber,
}: {
  trackingNumber: string | null;
}) {
  const t = useTranslations("orders");
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    if (!trackingNumber) return;
    await navigator.clipboard.writeText(trackingNumber);
    setCopied(true);
    toast.success(t("copiedToast"));
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2.5">
      {trackingNumber && (
        <>
          <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
            {copied ? (
              <Check className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {t("copyBtn", { tracking: trackingNumber })}
          </Button>
          <Button asChild variant="secondary" size="sm">
            <a
              href={INDIA_POST_TRACK_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("trackIndiaPost")}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>
        </>
      )}

      <Button
        type="button"
        variant="turmeric"
        size="sm"
        onClick={() => window.print()}
      >
        <Printer className="h-4 w-4" />
        {t("printInvoice")}
      </Button>
    </div>
  );
}

export function PrintableGstInvoice({
  order,
  fssaiNumber,
}: {
  order: InvoiceOrderData;
  fssaiNumber: string;
}) {
  const locale = useLocale();
  const t = useTranslations("orders.invoice");
  const tCommon = useTranslations("common");

  const taxableTotal = Math.round(order.subtotal / 1.05);
  const totalGst = order.subtotal - taxableTotal;
  const cgst = Math.floor(totalGst / 2);
  const sgst = totalGst - cgst;

  return (
    <section
      aria-label={t("taxInvoiceLabel")}
      className="print-invoice mt-8 rounded-2xl border border-sand-300 bg-cream-50 p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-sand-300 pb-5 sm:flex-row">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-chili-500">
            {t("taxInvoiceLabel")}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-cinnamon-700">
            {tCommon("brandName")}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-cinnamon-500">
            {siteConfig.address.line1}, {siteConfig.address.city},{" "}
            {siteConfig.address.state} - {siteConfig.address.pincode}
            <br />
            GSTIN: <strong>{siteConfig.gstin}</strong> &bull; FSSAI:{" "}
            <strong>{fssaiNumber}</strong>
          </p>
        </div>

        <div className="text-left text-xs text-cinnamon-600 sm:text-right">
          <p>
            {t("invoiceNo")}{" "}
            <strong className="text-cinnamon-700">{order.orderNumber}</strong>
          </p>
          <p className="mt-0.5">
            {t("date")}{" "}
            {formatDateLocalized(order.createdAtIso, locale, {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
          {order.razorpayPaymentId && (
            <p className="mt-0.5">
              {t("paymentRef")} <strong>{order.razorpayPaymentId}</strong>
            </p>
          )}
          {order.trackingNumber && (
            <p className="mt-0.5">
              {t("awb")} <strong>{order.trackingNumber}</strong>
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-4 border-b border-sand-200 pb-5 text-xs sm:grid-cols-2">
        <div>
          <p className="font-semibold uppercase tracking-wider text-cinnamon-400">
            {t("billedTo")}
          </p>
          <p className="mt-1 text-sm font-semibold text-cinnamon-700">
            {order.address.fullName}
          </p>
          <p className="mt-0.5 leading-relaxed text-cinnamon-600">
            {order.address.line1}
            {order.address.line2 ? `, ${order.address.line2}` : ""}
            <br />
            {order.address.city}, {order.address.state} -{" "}
            {order.address.pincode}
            <br />
            {t("phonePrefix", { phone: order.address.phone ?? "" })}
          </p>
        </div>

        <div className="sm:text-right">
          <p className="font-semibold uppercase tracking-wider text-cinnamon-400">
            {t("carrierHeading")}
          </p>
          <p className="mt-1 text-sm font-semibold text-cinnamon-700">
            {siteConfig.delivery.carrier}
          </p>
          <p className="mt-0.5 text-cinnamon-600">
            {t("grossWeight", {
              weight: formatWeight(order.totalWeightGram, locale),
            })}
          </p>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-sand-300 text-[11px] uppercase tracking-wider text-cinnamon-500">
              <th className="py-2.5 pr-3">{t("colItem")}</th>
              <th className="py-2.5 px-2">{t("colHsn")}</th>
              <th className="py-2.5 px-2 text-right">{t("colQty")}</th>
              <th className="py-2.5 px-2 text-right">{t("colRate")}</th>
              <th className="py-2.5 pl-2 text-right">{t("colAmount")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-200">
            {order.items.map((item) => {
              const summary: OrderItemDisplaySummary =
                getOrderItemSummary(item);
              const blendIngredients = summary.blendSnapshot?.ingredients
                .map((ing) => {
                  const localizedName = getLocalizedSnapshotIngredientName(
                    ing,
                    locale
                  );
                  return `${localizedName} (${formatWeight(ing.grams, locale)} · ${formatInr(ing.linePaise)})`;
                })
                .join(", ");

              return (
                <tr key={item.id} className="text-cinnamon-700">
                  <td className="py-3 pr-3 font-medium">
                    <div>
                      {summary.name}{" "}
                      <span className="text-xs text-cinnamon-400">
                        ({formatWeight(summary.weightGram, locale)})
                      </span>
                    </div>
                    {blendIngredients && (
                      <p className="mt-0.5 text-[11px] font-normal text-cinnamon-500">
                        {blendIngredients}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-2 text-xs text-cinnamon-500">0910</td>
                  <td className="py-3 px-2 text-right">{summary.quantity}</td>
                  <td className="py-3 px-2 text-right">
                    {formatInr(summary.unitPrice)}
                  </td>
                  <td className="py-3 pl-2 text-right font-semibold">
                    {formatInr(summary.lineTotal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-col justify-between gap-4 border-t border-sand-300 pt-5 sm:flex-row sm:items-end">
        <div className="text-[11px] text-cinnamon-500">
          <p className="font-semibold text-cinnamon-700">{t("gstSummary")}</p>
          <p className="mt-0.5">
            {t("gstBreakdown", {
              taxable: formatInr(taxableTotal, { showDecimals: true }),
              cgst: formatInr(cgst, { showDecimals: true }),
              sgst: formatInr(sgst, { showDecimals: true }),
            })}
          </p>
          <p className="mt-2">
            {t("computerGenerated", { email: siteConfig.supportEmail })}
          </p>
        </div>

        <dl className="min-w-[230px] space-y-1.5 text-sm">
          <div className="flex justify-between text-cinnamon-600">
            <dt>{t("itemsSubtotal")}</dt>
            <dd>{formatInr(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-cinnamon-600">
            <dt>{t("shipping")}</dt>
            <dd>
              {order.shippingFee === 0
                ? tCommon("free")
                : formatInr(order.shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-sand-300 pt-2 font-serif text-base font-bold text-cinnamon-700">
            <dt>{t("grandTotal")}</dt>
            <dd>{formatInr(order.total)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
