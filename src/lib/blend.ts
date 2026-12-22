import { z } from "zod";

export const BLEND_WEIGHTS = [100, 1000] as const;
export type BlendWeight = (typeof BLEND_WEIGHTS)[number];

export const MIN_INGREDIENT_PERCENT = 5;
export const MIN_BLEND_INGREDIENTS = 2;
export const MAX_BLEND_INGREDIENTS = 10;

/**
 * Extra packaging allowance (kraft zip pouch + outer protective box) for custom blends
 * so a 1000g (1kg) blend crosses into the 1001g-1500g India Post slab.
 */
export const BLEND_PACKAGING_GRAM_BY_SIZE: Record<BlendWeight, number> = {
  100: 40,
  1000: 80,
};

export const blendWeightSchema = z.union([z.literal(100), z.literal(1000)]);

export function isBlendWeight(value: number): value is BlendWeight {
  return value === 100 || value === 1000;
}

export function getMinIngredientGrams(totalGram: BlendWeight): number {
  return Math.ceil((totalGram * MIN_INGREDIENT_PERCENT) / 100);
}

export function getBlendPackagingWeightGram(totalGram: number): number {
  if (totalGram === 1000) return BLEND_PACKAGING_GRAM_BY_SIZE[1000];
  if (totalGram === 100) return BLEND_PACKAGING_GRAM_BY_SIZE[100];
  return 0;
}

export const customBlendInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Blend name must be at least 2 characters")
      .max(40, "Blend name must be 40 characters or less"),
    totalGram: blendWeightSchema,
    note: z
      .string()
      .trim()
      .max(200, "Note to maker must be 200 characters or less")
      .optional(),
    items: z
      .array(
        z.object({
          ingredientId: z.string().trim().min(1),
          grams: z.number().int().positive(),
        })
      )
      .min(MIN_BLEND_INGREDIENTS, "Select at least 2 spice ingredients")
      .max(MAX_BLEND_INGREDIENTS, "Select at most 10 spice ingredients"),
  })
  .superRefine((data, ctx) => {
    const minGrams = getMinIngredientGrams(data.totalGram);
    const seen = new Set<string>();
    let sum = 0;

    data.items.forEach((item, idx) => {
      if (seen.has(item.ingredientId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Duplicate ingredients are not allowed in a blend",
          path: ["items", idx, "ingredientId"],
        });
      }
      seen.add(item.ingredientId);

      if (item.grams < minGrams) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Minimum ${minGrams}g required per ingredient for a ${data.totalGram}g blend`,
          path: ["items", idx, "grams"],
        });
      }
      sum += item.grams;
    });

    if (sum !== data.totalGram) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Ingredient weights must add up to exactly ${data.totalGram}g (got ${sum}g)`,
        path: ["items"],
      });
    }
  });

export type CustomBlendInput = z.infer<typeof customBlendInputSchema>;

export function calculateBlendUnitPricePaise(params: {
  items: Array<{ grams: number; pricePerGramPaise: number }>;
  totalGram: BlendWeight;
  makingFee100Paise: number;
  makingFee1000Paise: number;
}): {
  ingredientsPaise: number;
  makingFeePaise: number;
  unitPricePaise: number;
} {
  const ingredientsPaise = params.items.reduce(
    (sum, item) => sum + Math.ceil(item.grams * item.pricePerGramPaise),
    0
  );
  const makingFeePaise =
    params.totalGram === 1000
      ? params.makingFee1000Paise
      : params.makingFee100Paise;

  return {
    ingredientsPaise,
    makingFeePaise,
    unitPricePaise: ingredientsPaise + makingFeePaise,
  };
}

export interface BlendSnapshotIngredient {
  ingredientId: string;
  slug: string;
  name: string;
  nameHi?: string | null;
  nameMr?: string | null;
  grams: number;
  pricePerGramPaise: number;
  linePaise: number;
}

export interface BlendSnapshotData {
  kind: "custom_blend";
  customBlendId: string;
  blendName: string;
  totalGram: BlendWeight;
  note?: string | null;
  makingFeePaise: number;
  ingredientsPaise: number;
  unitPricePaise: number;
  capturedAtIso?: string;
  ingredients: BlendSnapshotIngredient[];
}

export interface OrderItemLike {
  variantId: string | null;
  customBlendId: string | null;
  productNameSnapshot: string;
  weightGramSnapshot: number;
  quantity: number;
  unitPrice: number;
  blendSnapshot?: unknown;
}

export interface OrderItemDisplaySummary {
  kind: "variant" | "blend";
  name: string;
  weightGram: number;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  blendSnapshot: BlendSnapshotData | null;
}

export function assertExclusiveOrderItemReference(item: {
  variantId?: string | null;
  customBlendId?: string | null;
}) {
  const hasVariant = Boolean(item.variantId);
  const hasBlend = Boolean(item.customBlendId);
  if (hasVariant === hasBlend) {
    throw new Error("INVALID_ORDER_ITEM_REFERENCE");
  }
}

export function parseBlendSnapshot(raw: unknown): BlendSnapshotData | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (
    obj.kind !== "custom_blend" ||
    typeof obj.blendName !== "string" ||
    !Array.isArray(obj.ingredients)
  ) {
    return null;
  }
  return obj as unknown as BlendSnapshotData;
}

export function getLocalizedSnapshotIngredientName(
  ing: Pick<BlendSnapshotIngredient, "name" | "nameHi" | "nameMr">,
  locale: string
): string {
  if (locale === "hi" && ing.nameHi) return ing.nameHi;
  if (locale === "mr" && ing.nameMr) return ing.nameMr;
  return ing.name;
}

/**
 * Unified helper that returns normalized display name, weight, and pricing
 * for either a standard ProductVariant OrderItem or a CustomBlend OrderItem.
 */
export function getOrderItemSummary(
  item: OrderItemLike
): OrderItemDisplaySummary {
  assertExclusiveOrderItemReference(item);

  const snapshot = item.customBlendId
    ? parseBlendSnapshot(item.blendSnapshot)
    : null;

  const kind: "variant" | "blend" = item.customBlendId ? "blend" : "variant";
  const name = snapshot?.blendName || item.productNameSnapshot;
  const weightGram = snapshot?.totalGram || item.weightGramSnapshot;
  const unitPrice = item.unitPrice;

  return {
    kind,
    name,
    weightGram,
    unitPrice,
    quantity: item.quantity,
    lineTotal: unitPrice * item.quantity,
    blendSnapshot: snapshot,
  };
}
