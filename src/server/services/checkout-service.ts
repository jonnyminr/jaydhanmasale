import crypto from "crypto";
import { revalidateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { calculateShippingPaise } from "@/lib/shipping";
import { db } from "@/server/db";
import { getRazorpayClient } from "@/server/razorpay";
import { getStoreShippingConfig } from "@/server/services/catalog-service";

export const checkoutRequestSchema = z.object({
  addressId: z.string().trim().min(1, "Please select a delivery address"),
  items: z
    .array(
      z.object({
        variantId: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(25),
      })
    )
    .min(1, "Your spice bag is empty")
    .max(50),
});

export type CheckoutRequestInput = z.infer<typeof checkoutRequestSchema>;

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `JM-${y}${m}${d}-${suffix}`;
}

export async function createCheckoutOrder(
  userId: string,
  input: CheckoutRequestInput
) {
  const parsed = checkoutRequestSchema.parse(input);

  // Deduplicate variant IDs if client sent duplicates
  const quantityByVariant = new Map<string, number>();
  for (const item of parsed.items) {
    const nextQty = (quantityByVariant.get(item.variantId) ?? 0) + item.quantity;
    if (nextQty > 25) {
      throw new Error("MAX_QUANTITY_EXCEEDED");
    }
    quantityByVariant.set(item.variantId, nextQty);
  }

  const address = await db.address.findFirst({
    where: { id: parsed.addressId, userId },
  });
  if (!address) {
    throw new Error("ADDRESS_NOT_FOUND");
  }

  const variantIds = Array.from(quantityByVariant.keys());
  const variants = await db.productVariant.findMany({
    where: {
      id: { in: variantIds },
      product: { isActive: true },
    },
    include: {
      product: {
        select: { id: true, name: true, slug: true },
      },
    },
  });

  if (variants.length !== variantIds.length) {
    throw new Error("VARIANT_UNAVAILABLE");
  }

  let subtotal = 0;
  let totalWeightGram = 0;

  const lineItems = variants.map((variant) => {
    const qty = quantityByVariant.get(variant.id) ?? 0;
    if (qty <= 0 || variant.stock < qty) {
      throw new Error(`INSUFFICIENT_STOCK:${variant.product.name}`);
    }
    subtotal += variant.priceInr * qty;
    totalWeightGram += variant.weightGram * qty;
    return {
      variantId: variant.id,
      productNameSnapshot: variant.product.name,
      weightGramSnapshot: variant.weightGram,
      quantity: qty,
      unitPrice: variant.priceInr,
    };
  });

  const shippingConfig = await getStoreShippingConfig();
  const shippingFee = calculateShippingPaise({
    subtotalPaise: subtotal,
    totalWeightGram,
    config: {
      freeShippingAbovePaise: shippingConfig.freeShippingAbovePaise,
      baseShippingPaise: shippingConfig.baseShippingPaise,
      per500gAdditionalPaise: shippingConfig.per500gAdditionalPaise,
    },
  });

  const total = subtotal + shippingFee;
  const orderNumber = generateOrderNumber();
  const razorpay = getRazorpayClient();

  const result = await db.$transaction(
    async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          addressId: address.id,
          addressSnapshot: {
            fullName: address.fullName,
            phone: address.phone,
            line1: address.line1,
            line2: address.line2,
            city: address.city,
            state: address.state,
            pincode: address.pincode,
          },
          subtotal,
          shippingFee,
          total,
          totalWeightGram,
          status: "PENDING_PAYMENT",
          items: {
            create: lineItems,
          },
        },
      });

      const rzpOrder = await razorpay.orders.create({
        amount: total,
        currency: "INR",
        receipt: orderNumber,
        notes: {
          orderId: order.id,
          orderNumber,
          userId,
        },
      });

      await tx.payment.create({
        data: {
          orderId: order.id,
          razorpayOrderId: rzpOrder.id,
          amount: total,
          currency: "INR",
          status: "CREATED",
        },
      });

      return {
        orderId: order.id,
        orderNumber,
        razorpayOrderId: rzpOrder.id,
        amount: total,
        currency: "INR",
        subtotal,
        shippingFee,
        customer: {
          name: address.fullName,
          phone: address.phone,
        },
      };
    },
    { timeout: 15000 }
  );

  return result;
}

export async function markOrderPaid(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  rawWebhook?: Prisma.InputJsonValue;
}) {
  const outcome = await db.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { razorpayOrderId: params.razorpayOrderId },
      include: {
        order: {
          include: { items: true },
        },
      },
    });

    if (!payment) {
      throw new Error("PAYMENT_NOT_FOUND");
    }

    // Idempotent check: safe if both /api/payment/verify and /api/webhooks/razorpay execute
    if (
      payment.status === "CAPTURED" ||
      payment.order.status === "PAID" ||
      payment.order.status === "PACKED" ||
      payment.order.status === "SHIPPED" ||
      payment.order.status === "DELIVERED"
    ) {
      return {
        alreadyProcessed: true,
        insufficientStock: false,
        orderId: payment.orderId,
        orderNumber: payment.order.orderNumber,
        status: payment.order.status,
      };
    }

    // Atomic stock reduction per line item
    const decremented: Array<{ variantId: string; quantity: number }> = [];
    let insufficientItemName: string | null = null;

    for (const item of payment.order.items) {
      const updated = await tx.productVariant.updateMany({
        where: {
          id: item.variantId,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      if (updated.count === 0) {
        insufficientItemName = item.productNameSnapshot;
        break;
      }
      decremented.push({ variantId: item.variantId, quantity: item.quantity });
    }

    if (insufficientItemName) {
      // Restore stock for earlier items in the same order before flagging refund
      for (const prev of decremented) {
        await tx.productVariant.update({
          where: { id: prev.variantId },
          data: { stock: { increment: prev.quantity } },
        });
      }

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "REFUND_PENDING",
          razorpayPaymentId: params.razorpayPaymentId,
          ...(params.rawWebhook ? { rawWebhook: params.rawWebhook } : {}),
        },
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          adminNotes: `Insufficient stock for ${insufficientItemName} during payment capture — flagged for Razorpay refund.`,
        },
      });

      return {
        alreadyProcessed: false,
        insufficientStock: true,
        orderId: payment.orderId,
        orderNumber: payment.order.orderNumber,
        status: "CANCELLED" as const,
      };
    }

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "CAPTURED",
        razorpayPaymentId: params.razorpayPaymentId,
        ...(params.rawWebhook ? { rawWebhook: params.rawWebhook } : {}),
      },
    });

    await tx.order.update({
      where: { id: payment.orderId },
      data: {
        status: "PAID",
        paidAt: new Date(),
      },
    });

    return {
      alreadyProcessed: false,
      insufficientStock: false,
      orderId: payment.orderId,
      orderNumber: payment.order.orderNumber,
      status: "PAID" as const,
    };
  });

  if (!outcome.alreadyProcessed && !outcome.insufficientStock) {
    revalidateTag("catalog");
  }

  return outcome;
}

export async function markOrderPaymentFailed(params: {
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  rawWebhook: Prisma.InputJsonValue;
}) {
  const payment = await db.payment.findUnique({
    where: { razorpayOrderId: params.razorpayOrderId },
    select: { id: true, status: true },
  });
  if (!payment || payment.status === "CAPTURED") {
    return;
  }

  await db.payment.update({
    where: { id: payment.id },
    data: {
      status: "FAILED",
      ...(params.razorpayPaymentId
        ? { razorpayPaymentId: params.razorpayPaymentId }
        : {}),
      rawWebhook: params.rawWebhook,
    },
  });
}
