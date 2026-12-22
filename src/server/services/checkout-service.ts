import crypto from "crypto";
import { revalidateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import {
  assertExclusiveOrderItemReference,
  blendWeightSchema,
  calculateBlendUnitPricePaise,
  getMinIngredientGrams,
  MAX_BLEND_INGREDIENTS,
  MIN_BLEND_INGREDIENTS,
  type BlendSnapshotData,
} from "@/lib/blend";
import {
  calculateShippingPaise,
  calculateShippingParcelWeightGram,
} from "@/lib/shipping";
import { db } from "@/server/db";
import { getRazorpayClient } from "@/server/razorpay";
import { getStoreShippingConfig } from "@/server/services/catalog-service";

const checkoutLineItemSchema = z
  .object({
    variantId: z.string().trim().min(1).optional(),
    customBlendId: z.string().trim().min(1).optional(),
    quantity: z.number().int().min(1).max(25),
  })
  .refine(
    (item) => Boolean(item.variantId) !== Boolean(item.customBlendId),
    {
      message:
        "Each order item must specify either variantId or customBlendId, never both or neither.",
    }
  );

export const checkoutRequestSchema = z.object({
  addressId: z.string().trim().min(1, "Please select a delivery address"),
  items: z
    .array(checkoutLineItemSchema)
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

  // Deduplicate variant IDs & custom blend IDs separately
  const quantityByVariant = new Map<string, number>();
  const quantityByBlend = new Map<string, number>();

  for (const item of parsed.items) {
    assertExclusiveOrderItemReference(item);

    if (item.variantId) {
      const nextQty =
        (quantityByVariant.get(item.variantId) ?? 0) + item.quantity;
      if (nextQty > 25) {
        throw new Error("MAX_QUANTITY_EXCEEDED");
      }
      quantityByVariant.set(item.variantId, nextQty);
    } else if (item.customBlendId) {
      const nextQty =
        (quantityByBlend.get(item.customBlendId) ?? 0) + item.quantity;
      if (nextQty > 25) {
        throw new Error("MAX_QUANTITY_EXCEEDED");
      }
      quantityByBlend.set(item.customBlendId, nextQty);
    }
  }

  const address = await db.address.findFirst({
    where: { id: parsed.addressId, userId },
  });
  if (!address) {
    throw new Error("ADDRESS_NOT_FOUND");
  }

  const variantIds = Array.from(quantityByVariant.keys());
  const blendIds = Array.from(quantityByBlend.keys());

  const [variants, blends, shippingConfig] = await Promise.all([
    variantIds.length > 0
      ? db.productVariant.findMany({
          where: {
            id: { in: variantIds },
            product: { isActive: true },
          },
          include: {
            product: {
              select: { id: true, name: true, slug: true },
            },
          },
        })
      : Promise.resolve([]),
    blendIds.length > 0
      ? db.customBlend.findMany({
          where: {
            id: { in: blendIds },
            userId,
          },
          include: {
            items: {
              include: {
                ingredient: {
                  include: {
                    translations: true,
                  },
                },
              },
            },
          },
        })
      : Promise.resolve([]),
    getStoreShippingConfig(),
  ]);

  if (variants.length !== variantIds.length) {
    throw new Error("VARIANT_UNAVAILABLE");
  }

  if (blends.length !== blendIds.length) {
    throw new Error("BLEND_UNAVAILABLE");
  }

  let subtotal = 0;
  let totalWeightGram = 0;
  const parcelItems: Array<{
    weightGram: number;
    quantity: number;
    isCustomBlend?: boolean;
  }> = [];

  const lineItems: Prisma.OrderItemCreateWithoutOrderInput[] = [];

  for (const variant of variants) {
    const qty = quantityByVariant.get(variant.id) ?? 0;
    if (qty <= 0 || variant.stock < qty) {
      throw new Error(`INSUFFICIENT_STOCK:${variant.product.name}`);
    }
    subtotal += variant.priceInr * qty;
    totalWeightGram += variant.weightGram * qty;
    parcelItems.push({
      weightGram: variant.weightGram,
      quantity: qty,
      isCustomBlend: false,
    });
    lineItems.push({
      variant: { connect: { id: variant.id } },
      productNameSnapshot: variant.product.name,
      weightGramSnapshot: variant.weightGram,
      quantity: qty,
      unitPrice: variant.priceInr,
    });
  }

  // Validate custom blends and compute pricing strictly server-side
  const requiredIngredientGrams = new Map<
    string,
    { grams: number; name: string; stockGram: number }
  >();

  for (const blend of blends) {
    const qty = quantityByBlend.get(blend.id) ?? 0;
    const weightParsed = blendWeightSchema.safeParse(blend.totalGram);
    if (
      !weightParsed.success ||
      blend.items.length < MIN_BLEND_INGREDIENTS ||
      blend.items.length > MAX_BLEND_INGREDIENTS
    ) {
      throw new Error("INVALID_BLEND_COMPOSITION");
    }

    const totalGram = weightParsed.data;
    const minGrams = getMinIngredientGrams(totalGram);
    let blendSum = 0;

    for (const bi of blend.items) {
      if (!bi.ingredient.isActive || bi.grams < minGrams) {
        throw new Error("INVALID_BLEND_COMPOSITION");
      }
      blendSum += bi.grams;

      const enName =
        bi.ingredient.translations.find((tr) => tr.locale === "en")?.name ??
        bi.ingredient.slug;
      const prev = requiredIngredientGrams.get(bi.ingredientId);
      const nextRequired = (prev?.grams ?? 0) + bi.grams * qty;
      if (bi.ingredient.stockGram < nextRequired) {
        throw new Error(`INSUFFICIENT_INGREDIENT_STOCK:${enName}`);
      }
      requiredIngredientGrams.set(bi.ingredientId, {
        grams: nextRequired,
        name: enName,
        stockGram: bi.ingredient.stockGram,
      });
    }

    if (blendSum !== totalGram) {
      throw new Error("INVALID_BLEND_COMPOSITION");
    }

    const priced = calculateBlendUnitPricePaise({
      items: blend.items.map((bi) => ({
        grams: bi.grams,
        pricePerGramPaise: bi.ingredient.pricePerGramPaise,
      })),
      totalGram,
      makingFee100Paise: shippingConfig.blendMakingFee100Paise,
      makingFee1000Paise: shippingConfig.blendMakingFee1000Paise,
    });

    subtotal += priced.unitPricePaise * qty;
    totalWeightGram += totalGram * qty;
    parcelItems.push({
      weightGram: totalGram,
      quantity: qty,
      isCustomBlend: true,
    });

    const initialSnapshot: BlendSnapshotData = {
      kind: "custom_blend",
      customBlendId: blend.id,
      blendName: blend.name,
      totalGram,
      note: blend.note,
      makingFeePaise: priced.makingFeePaise,
      ingredientsPaise: priced.ingredientsPaise,
      unitPricePaise: priced.unitPricePaise,
      ingredients: blend.items.map((bi) => ({
        ingredientId: bi.ingredientId,
        slug: bi.ingredient.slug,
        name:
          bi.ingredient.translations.find((tr) => tr.locale === "en")?.name ??
          bi.ingredient.slug,
        nameHi:
          bi.ingredient.translations.find((tr) => tr.locale === "hi")?.name ??
          null,
        nameMr:
          bi.ingredient.translations.find((tr) => tr.locale === "mr")?.name ??
          null,
        grams: bi.grams,
        pricePerGramPaise: bi.ingredient.pricePerGramPaise,
        linePaise: Math.ceil(bi.grams * bi.ingredient.pricePerGramPaise),
      })),
    };

    lineItems.push({
      customBlend: { connect: { id: blend.id } },
      productNameSnapshot: blend.name,
      weightGramSnapshot: totalGram,
      quantity: qty,
      unitPrice: priced.unitPricePaise,
      blendSnapshot: initialSnapshot as unknown as Prisma.InputJsonValue,
    });
  }

  const shippingWeightGram = calculateShippingParcelWeightGram(parcelItems);
  const shippingFee = calculateShippingPaise({
    subtotalPaise: subtotal,
    totalWeightGram: shippingWeightGram,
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
  const shippingConfig = await getStoreShippingConfig();

  const outcome = await db.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { razorpayOrderId: params.razorpayOrderId },
      include: {
        order: {
          include: {
            items: {
              include: {
                customBlend: {
                  include: {
                    items: {
                      include: {
                        ingredient: {
                          include: { translations: true },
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
    });

    if (!payment) {
      throw new Error("PAYMENT_NOT_FOUND");
    }

    // Idempotent check: safe if both /api/payment/verify and /api/webhooks/razorpay execute
    if (
      payment.status === "CAPTURED" ||
      payment.order.status === "PAID" ||
      payment.order.status === "BLENDING" ||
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

    // Atomic stock reduction for standard product variants and custom blend ingredients
    const decrementedVariants: Array<{ variantId: string; quantity: number }> =
      [];
    const decrementedIngredients: Array<{
      ingredientId: string;
      grams: number;
    }> = [];
    const finalBlendSnapshots: Array<{
      orderItemId: string;
      blendSnapshot: BlendSnapshotData;
    }> = [];
    let insufficientItemName: string | null = null;

    for (const item of payment.order.items) {
      assertExclusiveOrderItemReference(item);

      if (item.variantId) {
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
        decrementedVariants.push({
          variantId: item.variantId,
          quantity: item.quantity,
        });
      } else if (item.customBlendId) {
        const blend = item.customBlend;
        const parsedWeight = blend
          ? blendWeightSchema.safeParse(blend.totalGram)
          : null;

        if (!blend || !parsedWeight?.success || blend.items.length === 0) {
          insufficientItemName = item.productNameSnapshot;
          break;
        }

        for (const blendItem of blend.items) {
          const requiredGrams = blendItem.grams * item.quantity;
          const updated = await tx.ingredient.updateMany({
            where: {
              id: blendItem.ingredientId,
              isActive: true,
              stockGram: { gte: requiredGrams },
            },
            data: {
              stockGram: { decrement: requiredGrams },
            },
          });

          if (updated.count === 0) {
            const enName =
              blendItem.ingredient.translations.find((tr) => tr.locale === "en")
                ?.name ?? blendItem.ingredient.slug;
            insufficientItemName = `${blend.name} (${enName})`;
            break;
          }

          decrementedIngredients.push({
            ingredientId: blendItem.ingredientId,
            grams: requiredGrams,
          });
        }

        if (insufficientItemName) {
          break;
        }

        const totalGram = parsedWeight.data;
        const priced = calculateBlendUnitPricePaise({
          items: blend.items.map((bi) => ({
            grams: bi.grams,
            pricePerGramPaise: bi.ingredient.pricePerGramPaise,
          })),
          totalGram,
          makingFee100Paise: shippingConfig.blendMakingFee100Paise,
          makingFee1000Paise: shippingConfig.blendMakingFee1000Paise,
        });

        finalBlendSnapshots.push({
          orderItemId: item.id,
          blendSnapshot: {
            kind: "custom_blend",
            customBlendId: blend.id,
            blendName: blend.name,
            totalGram,
            note: blend.note,
            makingFeePaise: priced.makingFeePaise,
            ingredientsPaise: priced.ingredientsPaise,
            unitPricePaise: priced.unitPricePaise,
            capturedAtIso: new Date().toISOString(),
            ingredients: blend.items.map((bi) => ({
              ingredientId: bi.ingredientId,
              slug: bi.ingredient.slug,
              name:
                bi.ingredient.translations.find((tr) => tr.locale === "en")
                  ?.name ?? bi.ingredient.slug,
              nameHi:
                bi.ingredient.translations.find((tr) => tr.locale === "hi")
                  ?.name ?? null,
              nameMr:
                bi.ingredient.translations.find((tr) => tr.locale === "mr")
                  ?.name ?? null,
              grams: bi.grams,
              pricePerGramPaise: bi.ingredient.pricePerGramPaise,
              linePaise: Math.ceil(
                bi.grams * bi.ingredient.pricePerGramPaise
              ),
            })),
          },
        });
      }
    }

    if (insufficientItemName) {
      // Roll back earlier variant & ingredient stock deductions before flagging for refund
      for (const prev of decrementedVariants) {
        await tx.productVariant.update({
          where: { id: prev.variantId },
          data: { stock: { increment: prev.quantity } },
        });
      }
      for (const prevIng of decrementedIngredients) {
        await tx.ingredient.update({
          where: { id: prevIng.ingredientId },
          data: { stockGram: { increment: prevIng.grams } },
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

    for (const snap of finalBlendSnapshots) {
      await tx.orderItem.update({
        where: { id: snap.orderItemId },
        data: {
          blendSnapshot: snap.blendSnapshot as unknown as Prisma.InputJsonValue,
        },
      });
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
