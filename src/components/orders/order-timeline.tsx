import * as React from "react";
import { OrderStatus } from "@prisma/client";
import { Check, Package, PackageCheck, Truck, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrderTimelineProps {
  status: OrderStatus;
  createdAt: Date;
  paidAt: Date | null;
  packedAt: Date | null;
  shippedAt: Date | null;
  deliveredAt: Date | null;
  cancelledAt: Date | null;
}

function formatDate(d: Date | null) {
  if (!d) return null;
  return new Date(d).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function OrderTimeline({
  status,
  createdAt,
  paidAt,
  packedAt,
  shippedAt,
  deliveredAt,
  cancelledAt,
}: OrderTimelineProps) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-chili-200 bg-chili-50 p-4 text-sm text-chili-700">
        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-chili-500" />
        <div>
          <p className="font-semibold">Order Cancelled</p>
          <p className="mt-0.5 text-xs">
            {cancelledAt
              ? `Cancelled on ${formatDate(cancelledAt)}.`
              : "This order was cancelled."}{" "}
            If your payment was captured, refunds reflect via Razorpay within 5–7
            business days.
          </p>
        </div>
      </div>
    );
  }

  const stepIndex =
    status === "DELIVERED"
      ? 3
      : status === "SHIPPED"
        ? 2
        : status === "PACKED"
          ? 1
          : status === "PAID"
            ? 0
            : -1;

  const steps = [
    {
      label: "Placed & Paid",
      time: formatDate(paidAt ?? (stepIndex >= 0 ? createdAt : null)),
      icon: Package,
    },
    {
      label: "Packed",
      time: formatDate(packedAt),
      icon: PackageCheck,
    },
    {
      label: "Shipped (India Post)",
      time: formatDate(shippedAt),
      icon: Truck,
    },
    {
      label: "Delivered",
      time: formatDate(deliveredAt),
      icon: Check,
    },
  ];

  return (
    <div className="rounded-2xl border border-sand-300 bg-cream-50/70 p-5">
      {status === "PENDING_PAYMENT" && (
        <p className="mb-4 rounded-xl border border-turmeric-300 bg-turmeric-50 px-3.5 py-2 text-xs font-medium text-cinnamon-700">
          Awaiting Razorpay payment confirmation. If you already paid, webhook
          sync will update this automatically.
        </p>
      )}

      <ol className="grid gap-4 sm:grid-cols-4">
        {steps.map((step, idx) => {
          const completed = stepIndex >= idx;
          const isCurrent = stepIndex === idx;
          const Icon = step.icon;

          return (
            <li key={step.label} className="relative flex items-start gap-3 sm:flex-col sm:gap-2">
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm transition-colors",
                  completed
                    ? "border-cardamom-500 bg-cardamom-500 text-cream-50"
                    : "border-sand-300 bg-cream-100 text-cinnamon-400",
                  isCurrent && "ring-4 ring-cardamom-200/60"
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p
                  className={cn(
                    "text-sm font-semibold",
                    completed ? "text-cinnamon-700" : "text-cinnamon-400"
                  )}
                >
                  {step.label}
                </p>
                <p className="text-[11px] text-cinnamon-400">
                  {step.time || (completed ? "Confirmed" : "Pending")}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
