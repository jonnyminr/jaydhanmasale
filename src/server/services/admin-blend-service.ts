import { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import {
  getOrderItemSummary,
  parseBlendSnapshot,
  type BlendSnapshotIngredient,
} from "@/lib/blend";
import { db } from "@/server/db";

const QUEUE_STATUSES: OrderStatus[] = [
  "PAID",
  "BLENDING",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
];

const BATCH_PREFIX = "BATCH:";

export const updateBlendOrderActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("transition"),
    status: z.enum(["BLENDING", "PACKED"]),
    batchNumber: z.string().trim().max(40).optional(),
  }),
  z.object({
    action: z.literal("save_batch"),
    batchNumber: z.string().trim().min(1).max(40),
  }),
]);

export type UpdateBlendOrderAction = z.infer<typeof updateBlendOrderActionSchema>;

export interface AdminBlendLineDTO {
  orderItemId: string;
  customBlendId: string;
  blendName: string;
  totalGram: number;
  quantity: number;
  note: string | null;
  ingredients: BlendSnapshotIngredient[];
}

export interface AdminBlendOrderDTO {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string | null;
  cityStatePincode: string;
  total: number;
  batchNumber: string;
  createdAtIso: string;
  paidAtIso: string | null;
  packedAtIso: string | null;
  blendItems: AdminBlendLineDTO[];
}

export interface StoreLabelConfigDTO {
  storeName: string;
  fssaiNumber: string;
  supportPhone: string;
  supportEmail: string;
  addressLine: string;
}

function defaultBatchForOrder(orderNumber: string, date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const tail = orderNumber.replace(/[^A-Za-z0-9]/g, "").slice(-4).toUpperCase();
  return `JM-${y}${m}${d}-${tail || "0001"}`;
}

function extractBatchNumber(
  adminNotes: string | null,
  orderNumber: string,
  fallbackDate: Date
): string {
  if (adminNotes) {
    const line = adminNotes
      .split("\n")
      .find((entry) => entry.startsWith(BATCH_PREFIX));
    if (line) {
      const value = line.slice(BATCH_PREFIX.length).trim();
      if (value) return value;
    }
  }
  return defaultBatchForOrder(orderNumber, fallbackDate);
}

function upsertBatchInAdminNotes(
  existingNotes: string | null,
  batchNumber: string
): string {
  const cleanBatch = batchNumber.trim();
  const otherLines = (existingNotes ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith(BATCH_PREFIX));

  return [`${BATCH_PREFIX}${cleanBatch}`, ...otherLines].join("\n");
}

export async function getStoreLabelConfig(): Promise<StoreLabelConfigDTO> {
  const setting = await db.storeSetting.findUnique({
    where: { id: "default" },
  });

  const addr = siteConfig.address;
  return {
    storeName: setting?.storeName ?? siteConfig.name,
    fssaiNumber: setting?.fssaiNumber ?? siteConfig.fssaiNumber,
    supportPhone: setting?.supportPhone ?? siteConfig.supportPhone,
    supportEmail: setting?.supportEmail ?? siteConfig.supportEmail,
    addressLine: `${addr.line1}, ${addr.city}, ${addr.state} - ${addr.pincode}, ${addr.country}`,
  };
}

export async function listAdminBlendOrders(): Promise<AdminBlendOrderDTO[]> {
  const orders = await db.order.findMany({
    where: {
      status: { in: QUEUE_STATUSES },
      items: {
        some: {
          customBlendId: { not: null },
        },
      },
    },
    include: {
      user: { select: { name: true, phone: true } },
      items: {
        where: { customBlendId: { not: null } },
        include: {
          customBlend: {
            include: {
              items: {
                include: {
                  ingredient: {
                    include: {
                      translations: {
                        select: { locale: true, name: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    orderBy: [{ paidAt: "desc" }, { createdAt: "desc" }],
  });

  return orders.map((order) => {
    const addr = (order.addressSnapshot ?? {}) as {
      fullName?: string;
      phone?: string;
      city?: string;
      state?: string;
      pincode?: string;
    };

    const blendItems: AdminBlendLineDTO[] = order.items.map((item) => {
      const summary = getOrderItemSummary(item);
      const snapshot = parseBlendSnapshot(item.blendSnapshot);

      let ingredients: BlendSnapshotIngredient[] = [];
      if (snapshot?.ingredients?.length) {
        ingredients = snapshot.ingredients;
      } else if (item.customBlend) {
        ingredients = item.customBlend.items.map((bi) => {
          const enName =
            bi.ingredient.translations.find((tr) => tr.locale === "en")
              ?.name ?? bi.ingredient.slug;
          const hiName =
            bi.ingredient.translations.find((tr) => tr.locale === "hi")
              ?.name ?? null;
          const mrName =
            bi.ingredient.translations.find((tr) => tr.locale === "mr")
              ?.name ?? null;
          return {
            ingredientId: bi.ingredientId,
            slug: bi.ingredient.slug,
            name: enName,
            nameHi: hiName,
            nameMr: mrName,
            grams: bi.grams,
            pricePerGramPaise: bi.ingredient.pricePerGramPaise,
            linePaise: Math.ceil(bi.grams * bi.ingredient.pricePerGramPaise),
          };
        });
      }

      return {
        orderItemId: item.id,
        customBlendId: item.customBlendId ?? snapshot?.customBlendId ?? item.id,
        blendName: summary.name,
        totalGram: summary.weightGram,
        quantity: item.quantity,
        note: snapshot?.note ?? item.customBlend?.note ?? null,
        ingredients,
      };
    });

    const cityStatePincode = [addr.city, addr.state, addr.pincode]
      .filter(Boolean)
      .join(", ");

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      customerName: addr.fullName || order.user.name || "Customer",
      customerPhone: addr.phone || order.user.phone || null,
      cityStatePincode,
      total: order.total,
      batchNumber: extractBatchNumber(
        order.adminNotes,
        order.orderNumber,
        order.paidAt ?? order.createdAt
      ),
      createdAtIso: order.createdAt.toISOString(),
      paidAtIso: order.paidAt ? order.paidAt.toISOString() : null,
      packedAtIso: order.packedAt ? order.packedAt.toISOString() : null,
      blendItems,
    };
  });
}

export class BlendOrderTransitionError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "BlendOrderTransitionError";
    this.status = status;
  }
}

export async function updateAdminBlendOrder(
  orderId: string,
  payload: UpdateBlendOrderAction
) {
  const existing = await db.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      adminNotes: true,
      paidAt: true,
      packedAt: true,
      createdAt: true,
      items: {
        where: { customBlendId: { not: null } },
        select: { id: true },
      },
    },
  });

  if (!existing || existing.items.length === 0) {
    throw new BlendOrderTransitionError("Blend order not found.", 404);
  }

  if (payload.action === "save_batch") {
    const updatedNotes = upsertBatchInAdminNotes(
      existing.adminNotes,
      payload.batchNumber
    );
    await db.order.update({
      where: { id: orderId },
      data: { adminNotes: updatedNotes },
    });
    return {
      status: existing.status,
      packedAtIso: existing.packedAt ? existing.packedAt.toISOString() : null,
      batchNumber: payload.batchNumber.trim(),
    };
  }

  const target = payload.status;
  if (target === "BLENDING" && existing.status !== "PAID") {
    throw new BlendOrderTransitionError(
      `Only PAID orders can move to BLENDING (current: ${existing.status}).`,
      409
    );
  }

  if (target === "PACKED" && existing.status !== "BLENDING") {
    throw new BlendOrderTransitionError(
      `Only BLENDING orders can be marked as PACKED (current: ${existing.status}).`,
      409
    );
  }

  const packedAt = target === "PACKED" ? new Date() : existing.packedAt;
  const nextNotes =
    payload.batchNumber && payload.batchNumber.trim().length > 0
      ? upsertBatchInAdminNotes(existing.adminNotes, payload.batchNumber)
      : existing.adminNotes;

  await db.order.update({
    where: { id: orderId },
    data: {
      status: target,
      ...(target === "PACKED" ? { packedAt } : {}),
      adminNotes: nextNotes,
    },
  });

  return {
    status: target,
    packedAtIso: packedAt ? packedAt.toISOString() : null,
    batchNumber: extractBatchNumber(
      nextNotes,
      existing.orderNumber,
      existing.paidAt ?? existing.createdAt
    ),
  };
}
