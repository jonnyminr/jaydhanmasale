"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import type { OrderStatus } from "@prisma/client";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Flame,
  Loader2,
  PackageCheck,
  Printer,
  Save,
  Tag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getLocalizedSnapshotIngredientName } from "@/lib/blend";
import { formatDateLocalized, formatInr, formatWeight } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AdminBlendLineDTO,
  AdminBlendOrderDTO,
  StoreLabelConfigDTO,
} from "@/server/services/admin-blend-service";

type FilterTab = "queue" | "PAID" | "BLENDING" | "PACKED" | "all";

function toDateInputValue(iso?: string | null): string {
  const d = iso ? new Date(iso) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addMonthsToDateInput(dateStr: string, months: number): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, d || 1);
  dt.setMonth(dt.getMonth() + months);
  return dt;
}

function statusBadgeVariant(
  status: OrderStatus
): "turmeric" | "chili" | "cardamom" | "default" | "outline" {
  if (status === "PAID") return "turmeric";
  if (status === "BLENDING") return "chili";
  if (status === "PACKED" || status === "DELIVERED") return "cardamom";
  return "outline";
}

export function AdminBlendsClient({
  initialOrders,
  storeConfig,
}: {
  initialOrders: AdminBlendOrderDTO[];
  storeConfig: StoreLabelConfigDTO;
}) {
  const t = useTranslations("admin.blends");
  const locale = useLocale();

  const [orders, setOrders] = React.useState<AdminBlendOrderDTO[]>(initialOrders);
  const [filter, setFilter] = React.useState<FilterTab>("queue");
  const [batchDrafts, setBatchDrafts] = React.useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        initialOrders.map((o) => [o.id, o.batchNumber])
      )
  );
  const [busyOrderId, setBusyOrderId] = React.useState<string | null>(null);

  // Active print preview modal: either production sheet for an order, or pouch label for a specific line
  const [sheetOrder, setSheetOrder] = React.useState<AdminBlendOrderDTO | null>(
    null
  );
  const [labelTarget, setLabelTarget] = React.useState<{
    order: AdminBlendOrderDTO;
    item: AdminBlendLineDTO;
  } | null>(null);
  const [labelPackedDate, setLabelPackedDate] = React.useState<string>(() =>
    toDateInputValue(null)
  );

  const isPrintModalOpen = Boolean(sheetOrder || labelTarget);

  React.useEffect(() => {
    if (!isPrintModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheetOrder(null);
        setLabelTarget(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPrintModalOpen]);

  const counts = React.useMemo(() => {
    const paid = orders.filter((o) => o.status === "PAID").length;
    const blending = orders.filter((o) => o.status === "BLENDING").length;
    const packed = orders.filter((o) => o.status === "PACKED").length;
    return { paid, blending, packed, total: orders.length };
  }, [orders]);

  const filteredOrders = React.useMemo(() => {
    return orders.filter((order) => {
      if (filter === "queue") {
        return (
          order.status === "PAID" ||
          order.status === "BLENDING" ||
          order.status === "PACKED"
        );
      }
      if (filter === "all") return true;
      return order.status === filter;
    });
  }, [orders, filter]);

  function openSheet(order: AdminBlendOrderDTO) {
    setLabelTarget(null);
    setSheetOrder(order);
  }

  function openLabel(order: AdminBlendOrderDTO, item: AdminBlendLineDTO) {
    setSheetOrder(null);
    setLabelPackedDate(toDateInputValue(order.packedAtIso));
    setLabelTarget({ order, item });
  }

  async function handleSaveBatch(order: AdminBlendOrderDTO) {
    const batch = (batchDrafts[order.id] ?? order.batchNumber).trim();
    if (!batch) return;

    setBusyOrderId(order.id);
    try {
      const res = await fetch(`/api/admin/blends/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_batch", batchNumber: batch }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save batch number.");
      }

      setOrders((prev) =>
        prev.map((row) =>
          row.id === order.id ? { ...row, batchNumber: data.batchNumber } : row
        )
      );
      toast.success(t("batchSavedToast", { orderNumber: order.orderNumber }));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save batch number."
      );
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleTransitionStatus(
    order: AdminBlendOrderDTO,
    nextStatus: "BLENDING" | "PACKED"
  ) {
    const batch = (batchDrafts[order.id] ?? order.batchNumber).trim();
    setBusyOrderId(order.id);
    try {
      const res = await fetch(`/api/admin/blends/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "transition",
          status: nextStatus,
          batchNumber: batch || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to update order status.");
      }

      setOrders((prev) =>
        prev.map((row) =>
          row.id === order.id
            ? {
                ...row,
                status: data.status,
                packedAtIso: data.packedAtIso ?? row.packedAtIso,
                batchNumber: data.batchNumber ?? row.batchNumber,
              }
            : row
        )
      );
      toast.success(
        t("statusUpdatedToast", {
          orderNumber: order.orderNumber,
          status: t(`status.${nextStatus}`),
        })
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not transition order."
      );
    } finally {
      setBusyOrderId(null);
    }
  }

  const labelDescendingIngredients = React.useMemo(() => {
    if (!labelTarget) return [];
    return [...labelTarget.item.ingredients].sort((a, b) => b.grams - a.grams);
  }, [labelTarget]);

  const labelBestBeforeDate = React.useMemo(
    () => addMonthsToDateInput(labelPackedDate, 12),
    [labelPackedDate]
  );

  return (
    <>
      <div className={cn("space-y-6", isPrintModalOpen && "no-print")}>
        {/* Page Header */}
        <div className="rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
          <h1 className="font-serif text-2xl font-bold text-cinnamon-700 sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-cinnamon-500">
            {t("subtitle")}
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-2xl border border-turmeric-300 bg-turmeric-50/70 p-4 shadow-sm">
            <p className="text-xs font-medium text-cinnamon-600">
              {t("paidStat")}
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-cinnamon-700">
              {counts.paid}
            </p>
          </div>
          <div className="rounded-2xl border border-chili-200 bg-chili-50/70 p-4 shadow-sm">
            <p className="text-xs font-medium text-cinnamon-600">
              {t("blendingStat")}
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-chili-600">
              {counts.blending}
            </p>
          </div>
          <div className="rounded-2xl border border-cardamom-200 bg-cardamom-50/70 p-4 shadow-sm">
            <p className="text-xs font-medium text-cinnamon-600">
              {t("packedStat")}
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-cardamom-700">
              {counts.packed}
            </p>
          </div>
          <div className="rounded-2xl border border-sand-300 bg-card p-4 shadow-sm">
            <p className="text-xs font-medium text-cinnamon-500">
              {t("totalStat")}
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-cinnamon-700">
              {counts.total}
            </p>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-sand-300 bg-card p-4 shadow-sm">
          {(
            [
              { id: "queue", label: t("filterQueue") },
              { id: "PAID", label: `${t("filterPaid")} (${counts.paid})` },
              {
                id: "BLENDING",
                label: `${t("filterBlending")} (${counts.blending})`,
              },
              {
                id: "PACKED",
                label: `${t("filterPacked")} (${counts.packed})`,
              },
              { id: "all", label: t("filterAll") },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                filter === chip.id
                  ? "border-cinnamon-700 bg-cinnamon-700 text-cream-100"
                  : "border-sand-300 bg-cream-50 text-cinnamon-700 hover:bg-sand-100"
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Queue List */}
        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-sand-300 bg-card p-10 text-center shadow-sm">
            <Flame className="mx-auto h-8 w-8 text-cinnamon-400" />
            <h2 className="mt-3 font-serif text-lg font-semibold text-cinnamon-700">
              {t("emptyTitle")}
            </h2>
            <p className="mt-1 text-sm text-cinnamon-500">{t("emptyDesc")}</p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => {
              const isBusy = busyOrderId === order.id;
              const draftBatch = batchDrafts[order.id] ?? order.batchNumber;

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-sand-300 bg-card shadow-sm"
                >
                  {/* Order Top Bar */}
                  <div className="flex flex-col justify-between gap-4 border-b border-sand-200 bg-cream-100/80 p-4 sm:p-5 lg:flex-row lg:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-cinnamon-700">
                          {order.orderNumber}
                        </span>
                        <Badge variant={statusBadgeVariant(order.status)}>
                          {t(`status.${order.status}`)}
                        </Badge>
                        <span className="text-xs text-cinnamon-500">
                          {formatDateLocalized(
                            order.paidAtIso ?? order.createdAtIso,
                            locale
                          )}
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-cinnamon-700">
                        {order.customerName}
                        {order.customerPhone
                          ? ` • +91 ${order.customerPhone}`
                          : ""}
                        {order.cityStatePincode
                          ? ` • ${order.cityStatePincode}`
                          : ""}
                      </p>
                      <p className="text-xs text-cinnamon-500">
                        {formatInr(order.total)}
                      </p>
                    </div>

                    {/* Batch Number & Status Workflow Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1.5 rounded-xl border border-sand-300 bg-card px-2.5 py-1.5">
                        <label
                          htmlFor={`batch-${order.id}`}
                          className="text-[11px] font-semibold text-cinnamon-500"
                        >
                          {t("batchNumberLabel")}
                        </label>
                        <Input
                          id={`batch-${order.id}`}
                          value={draftBatch}
                          onChange={(e) =>
                            setBatchDrafts((prev) => ({
                              ...prev,
                              [order.id]: e.target.value,
                            }))
                          }
                          className="h-7 w-36 border-sand-200 px-2 font-mono text-xs"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveBatch(order)}
                          title={t("batchSaveBtn")}
                          className="inline-flex h-7 items-center gap-1 rounded-lg bg-sand-100 px-2 text-[11px] font-semibold text-cinnamon-700 hover:bg-sand-200"
                        >
                          <Save className="h-3 w-3" />
                          {t("batchSaveBtn")}
                        </button>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openSheet(order)}
                      >
                        <ClipboardList className="h-4 w-4" />
                        {t("productionSheetBtn")}
                      </Button>

                      {order.status === "PAID" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="turmeric"
                          disabled={isBusy}
                          onClick={() =>
                            handleTransitionStatus(order, "BLENDING")
                          }
                        >
                          {isBusy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Flame className="h-4 w-4" />
                          )}
                          {t("startBlendingBtn")}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      {order.status === "BLENDING" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="cardamom"
                          disabled={isBusy}
                          onClick={() =>
                            handleTransitionStatus(order, "PACKED")
                          }
                        >
                          {isBusy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <PackageCheck className="h-4 w-4" />
                          )}
                          {t("markPackedBtn")}
                        </Button>
                      )}

                      {order.status === "PACKED" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-cardamom-50 px-3 py-1.5 text-xs font-semibold text-cardamom-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {t("status.PACKED")}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Blend Lines Inside This Order */}
                  <div className="divide-y divide-sand-200 p-4 sm:p-5">
                    {order.blendItems.map((item) => (
                      <div
                        key={item.orderItemId}
                        className="flex flex-col justify-between gap-4 py-3 first:pt-0 last:pb-0 lg:flex-row lg:items-start"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-lg font-bold text-cinnamon-700">
                              {item.blendName}
                            </h3>
                            <Badge variant="outline">
                              {formatWeight(item.totalGram, locale)}
                            </Badge>
                            <Badge variant="turmeric">
                              {t("qtyPacks", { qty: item.quantity })}
                            </Badge>
                          </div>

                          {item.note && (
                            <p className="rounded-xl border border-turmeric-200 bg-turmeric-50 px-3 py-1.5 text-xs text-cinnamon-700">
                              <span className="font-semibold">
                                {t("makerNoteLabel")}:
                              </span>{" "}
                              {item.note}
                            </p>
                          )}

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {item.ingredients.map((ing) => (
                              <span
                                key={`${item.orderItemId}-${ing.ingredientId}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-sand-200 bg-cream-50 px-2.5 py-1 text-xs text-cinnamon-700"
                              >
                                <span className="font-medium">
                                  {getLocalizedSnapshotIngredientName(
                                    ing,
                                    locale
                                  )}
                                </span>
                                <span className="font-mono font-semibold text-chili-600">
                                  {ing.grams}g
                                  {item.quantity > 1
                                    ? ` (×${item.quantity} = ${ing.grams * item.quantity}g)`
                                    : ""}
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openLabel(order, item)}
                          >
                            <Tag className="h-4 w-4" />
                            {t("printLabelBtn")}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* PRINTABLE PRODUCTION SHEET MODAL */}
      {sheetOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("sheetTitle")}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-cinnamon-900/60 p-3 backdrop-blur-sm sm:p-6 print:static print:block print:overflow-visible print:bg-transparent print:p-0"
        >
          <div className="w-full max-w-3xl rounded-3xl border border-sand-300 bg-cream-50 p-5 shadow-warm-lg sm:p-8 print:max-w-none print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none">
            <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-4">
              <div className="flex items-center gap-2">
                <LabelAndBatchInput
                  label={t("batchNumberLabel")}
                  value={batchDrafts[sheetOrder.id] ?? sheetOrder.batchNumber}
                  onChange={(val) =>
                    setBatchDrafts((prev) => ({ ...prev, [sheetOrder.id]: val }))
                  }
                />
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="turmeric"
                  onClick={() => window.print()}
                >
                  <Printer className="h-4 w-4" />
                  {t("printNowBtn")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setSheetOrder(null)}
                >
                  <X className="h-4 w-4" />
                  {t("closeBtn")}
                </Button>
              </div>
            </div>

            {/* Printed Job Card */}
            <div className="space-y-6 rounded-2xl border border-cinnamon-300 bg-white p-6 text-cinnamon-900 print:rounded-none print:border-cinnamon-700">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cinnamon-200 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-chili-600">
                    {storeConfig.storeName}
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-cinnamon-900">
                    {t("sheetTitle")}
                  </h2>
                  <p className="text-xs text-cinnamon-600">
                    {t("sheetSubtitle")}
                  </p>
                </div>

                <div className="space-y-1 text-right text-xs">
                  <p>
                    <span className="font-semibold">{t("orderLabel")}:</span>{" "}
                    <span className="font-mono font-bold">
                      {sheetOrder.orderNumber}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold">{t("batchNumberLabel")}:</span>{" "}
                    <span className="font-mono font-bold">
                      {batchDrafts[sheetOrder.id] ?? sheetOrder.batchNumber}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold">{t("customerLabel")}:</span>{" "}
                    {sheetOrder.customerName}
                  </p>
                  <p>
                    <span className="font-semibold">{t("orderDateLabel")}:</span>{" "}
                    {formatDateLocalized(
                      sheetOrder.paidAtIso ?? sheetOrder.createdAtIso,
                      locale
                    )}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                {sheetOrder.blendItems.map((item, idx) => (
                  <div
                    key={item.orderItemId}
                    className="space-y-3 rounded-xl border border-cinnamon-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-200 pb-2">
                      <div>
                        <span className="text-xs font-semibold text-cinnamon-500">
                          #{idx + 1}
                        </span>
                        <h3 className="font-serif text-xl font-bold text-cinnamon-900">
                          {item.blendName}
                        </h3>
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <span>
                          <strong>{t("packSizeLabel")}:</strong>{" "}
                          {formatWeight(item.totalGram, locale)}
                        </span>
                        <span>
                          <strong>{t("totalPacksLabel")}:</strong>{" "}
                          {t("qtyPacks", { qty: item.quantity })}
                        </span>
                      </div>
                    </div>

                    {item.note && (
                      <div className="rounded-lg border border-turmeric-300 bg-turmeric-50/60 px-3 py-2 text-xs">
                        <strong>{t("makerNoteLabel")}:</strong> {item.note}
                      </div>
                    )}

                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-cinnamon-200 text-[11px] uppercase text-cinnamon-600">
                          <th className="py-1.5">{t("ingredientsHeading")}</th>
                          <th className="py-1.5 text-right">{t("perPouch")}</th>
                          <th className="py-1.5 text-right">
                            {t("totalBatchWeight")}
                          </th>
                          <th className="py-1.5 text-right">
                            {t("checkColumn")}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sand-200">
                        {item.ingredients.map((ing) => (
                          <tr key={ing.ingredientId}>
                            <td className="py-1.5 font-medium">
                              {getLocalizedSnapshotIngredientName(ing, locale)}
                              {locale !== "en" && ` (${ing.name})`}
                            </td>
                            <td className="py-1.5 text-right font-mono">
                              {ing.grams}g
                            </td>
                            <td className="py-1.5 text-right font-mono font-bold">
                              {ing.grams * item.quantity}g
                            </td>
                            <td className="py-1.5 text-right font-mono">[ ]</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE POUCH LABEL MODAL */}
      {labelTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("labelPreviewTitle")}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-cinnamon-900/60 p-3 backdrop-blur-sm sm:p-6 print:static print:block print:overflow-visible print:bg-transparent print:p-0"
        >
          <div className="w-full max-w-xl rounded-3xl border border-sand-300 bg-cream-50 p-5 shadow-warm-lg sm:p-6 print:max-w-[460px] print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none">
            <div className="no-print mb-4 space-y-3 border-b border-sand-200 pb-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-cinnamon-700">
                  {t("labelPreviewTitle")}
                </h2>
                <button
                  type="button"
                  onClick={() => setLabelTarget(null)}
                  aria-label={t("closeBtn")}
                  className="rounded-xl p-1.5 text-cinnamon-500 hover:bg-sand-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <LabelAndBatchInput
                  label={t("batchNumberLabel")}
                  value={
                    batchDrafts[labelTarget.order.id] ??
                    labelTarget.order.batchNumber
                  }
                  onChange={(val) =>
                    setBatchDrafts((prev) => ({
                      ...prev,
                      [labelTarget.order.id]: val,
                    }))
                  }
                />
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-cinnamon-600">
                    {t("packedDateLabel")}
                  </label>
                  <Input
                    type="date"
                    value={labelPackedDate}
                    onChange={(e) => setLabelPackedDate(e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="turmeric"
                  onClick={() => window.print()}
                >
                  <Printer className="h-4 w-4" />
                  {t("printNowBtn")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setLabelTarget(null)}
                >
                  {t("closeBtn")}
                </Button>
              </div>
            </div>

            {/* Printed Food Pouch Label */}
            <div className="rounded-2xl border-2 border-cinnamon-800 bg-white p-5 text-cinnamon-900 print:rounded-none">
              <div className="border-b-2 border-cinnamon-800 pb-3 text-center">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-chili-600">
                  {storeConfig.storeName}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-cinnamon-900">
                  {labelTarget.item.blendName}
                </h3>
                <p className="mt-0.5 text-[11px] font-medium text-cinnamon-600">
                  {t("labelHeading")}
                </p>
              </div>

              {/* Ingredients sorted strictly descending by grams */}
              <div className="mt-3 border-b border-sand-300 pb-3 text-xs leading-relaxed">
                <p className="font-bold text-cinnamon-800">
                  {t("labelIngredientsTitle")}
                </p>
                <p className="mt-1 text-cinnamon-800">
                  {labelDescendingIngredients
                    .map(
                      (ing) =>
                        `${getLocalizedSnapshotIngredientName(ing, locale)} (${ing.grams}g)`
                    )
                    .join(", ")}
                </p>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-b border-sand-300 pb-3 text-xs">
                <div>
                  <dt className="text-[10px] font-semibold uppercase text-cinnamon-500">
                    {t("netQtyLabel")}
                  </dt>
                  <dd className="font-bold text-cinnamon-900">
                    {formatWeight(labelTarget.item.totalGram, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase text-cinnamon-500">
                    {t("batchNumberLabel")}
                  </dt>
                  <dd className="font-mono font-bold text-cinnamon-900">
                    {batchDrafts[labelTarget.order.id] ??
                      labelTarget.order.batchNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase text-cinnamon-500">
                    {t("packedDateLabel")}
                  </dt>
                  <dd className="font-semibold text-cinnamon-900">
                    {formatDateLocalized(labelPackedDate, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase text-cinnamon-500">
                    {t("bestBeforeLabel")}
                  </dt>
                  <dd className="font-semibold text-cinnamon-900">
                    {t("bestBeforeValue", {
                      date: formatDateLocalized(labelBestBeforeDate, locale, {
                        month: "short",
                        year: "numeric",
                      }),
                    })}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 space-y-1 text-[11px] leading-snug text-cinnamon-700">
                <p className="font-bold text-cinnamon-900">
                  {t("fssaiTitle")}: {storeConfig.fssaiNumber}
                </p>
                <p>
                  <span className="font-semibold">{t("packedByTitle")}:</span>{" "}
                  {storeConfig.storeName}, {storeConfig.addressLine}
                </p>
                <p>
                  {storeConfig.supportPhone} &bull; {storeConfig.supportEmail}
                </p>
                <p className="pt-1 italic text-cinnamon-500">
                  {t("storageNote")}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function LabelAndBatchInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-semibold text-cinnamon-600">
        {label}
      </label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 font-mono text-xs"
      />
    </div>
  );
}
