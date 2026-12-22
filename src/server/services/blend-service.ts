import type { Locale } from "@/i18n/request";
import {
  calculateBlendUnitPricePaise,
  customBlendInputSchema,
  getMinIngredientGrams,
  isBlendWeight,
  MAX_BLEND_INGREDIENTS,
  MIN_BLEND_INGREDIENTS,
  type BlendWeight,
  type CustomBlendInput,
} from "@/lib/blend";
import { db } from "@/server/db";
import { getStoreShippingConfig } from "@/server/services/catalog-service";

export interface IngredientDTO {
  id: string;
  slug: string;
  name: string;
  flavourNotes: string | null;
  pricePerGramPaise: number;
  pricePer100gPaise: number;
  stockGram: number;
  heatLevel: number;
  imageUrl: string | null;
  isActive: boolean;
}

export interface CustomBlendItemDTO {
  ingredientId: string;
  slug: string;
  name: string;
  flavourNotes: string | null;
  grams: number;
  pricePerGramPaise: number;
  linePaise: number;
  heatLevel: number;
  stockGram: number;
  isActive: boolean;
  imageUrl: string | null;
}

export interface CustomBlendDTO {
  id: string;
  name: string;
  totalGram: BlendWeight;
  note: string | null;
  createdAtIso: string;
  ingredientsPaise: number;
  makingFeePaise: number;
  unitPricePaise: number;
  avgHeatLevel: number;
  isAvailable: boolean;
  items: CustomBlendItemDTO[];
}

function resolveTranslation(
  translations: Array<{
    locale: string;
    name: string;
    flavourNotes: string | null;
  }>,
  locale: Locale,
  fallbackSlug: string
) {
  const exact = translations.find((t) => t.locale === locale);
  const en = translations.find((t) => t.locale === "en");
  const picked = exact ?? en ?? translations[0];
  return {
    name: picked?.name ?? fallbackSlug,
    flavourNotes: picked?.flavourNotes ?? null,
  };
}

export async function listActiveIngredients(
  locale: Locale = "en"
): Promise<IngredientDTO[]> {
  const rows = await db.ingredient.findMany({
    where: { isActive: true },
    include: {
      translations: {
        select: { locale: true, name: true, flavourNotes: true },
      },
    },
    orderBy: [{ heatLevel: "asc" }, { slug: "asc" }],
  });

  return rows.map((row) => {
    const tr = resolveTranslation(row.translations, locale, row.slug);
    return {
      id: row.id,
      slug: row.slug,
      name: tr.name,
      flavourNotes: tr.flavourNotes,
      pricePerGramPaise: row.pricePerGramPaise,
      pricePer100gPaise: row.pricePerGramPaise * 100,
      stockGram: row.stockGram,
      heatLevel: row.heatLevel,
      imageUrl: row.imageUrl,
      isActive: row.isActive,
    };
  });
}

export async function getBlendMakingFees() {
  const cfg = await getStoreShippingConfig();
  return {
    100: cfg.blendMakingFee100Paise,
    1000: cfg.blendMakingFee1000Paise,
  };
}

async function validateAndPriceBlend(
  input: CustomBlendInput,
  locale: Locale = "en"
) {
  const parsed = customBlendInputSchema.parse(input);
  const ingredientIds = parsed.items.map((item) => item.ingredientId);

  const [ingredients, fees] = await Promise.all([
    db.ingredient.findMany({
      where: {
        id: { in: ingredientIds },
        isActive: true,
      },
      include: {
        translations: {
          select: { locale: true, name: true, flavourNotes: true },
        },
      },
    }),
    getBlendMakingFees(),
  ]);

  if (ingredients.length !== ingredientIds.length) {
    throw new Error("UNKNOWN_OR_INACTIVE_INGREDIENT");
  }

  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const minGrams = getMinIngredientGrams(parsed.totalGram);

  for (const item of parsed.items) {
    const ing = byId.get(item.ingredientId);
    if (!ing || !ing.isActive) {
      throw new Error("UNKNOWN_OR_INACTIVE_INGREDIENT");
    }
    if (item.grams < minGrams) {
      throw new Error(`MIN_INGREDIENT_GRAMS:${minGrams}`);
    }
    if (ing.stockGram < item.grams) {
      const tr = resolveTranslation(ing.translations, locale, ing.slug);
      throw new Error(`INSUFFICIENT_INGREDIENT_STOCK:${tr.name}`);
    }
  }

  const priced = calculateBlendUnitPricePaise({
    items: parsed.items.map((item) => {
      const ing = byId.get(item.ingredientId)!;
      return {
        grams: item.grams,
        pricePerGramPaise: ing.pricePerGramPaise,
      };
    }),
    totalGram: parsed.totalGram,
    makingFee100Paise: fees[100],
    makingFee1000Paise: fees[1000],
  });

  return { parsed, byId, priced };
}

function formatCustomBlendDTO(
  blend: {
    id: string;
    name: string;
    totalGram: number;
    note: string | null;
    createdAt: Date;
    items: Array<{
      ingredientId: string;
      grams: number;
      ingredient: {
        id: string;
        slug: string;
        pricePerGramPaise: number;
        stockGram: number;
        heatLevel: number;
        imageUrl: string | null;
        isActive: boolean;
        translations: Array<{
          locale: string;
          name: string;
          flavourNotes: string | null;
        }>;
      };
    }>;
  },
  fees: { 100: number; 1000: number },
  locale: Locale
): CustomBlendDTO {
  const totalGram: BlendWeight = isBlendWeight(blend.totalGram)
    ? blend.totalGram
    : 100;

  const priced = calculateBlendUnitPricePaise({
    items: blend.items.map((bi) => ({
      grams: bi.grams,
      pricePerGramPaise: bi.ingredient.pricePerGramPaise,
    })),
    totalGram,
    makingFee100Paise: fees[100],
    makingFee1000Paise: fees[1000],
  });

  const minGrams = getMinIngredientGrams(totalGram);
  const items: CustomBlendItemDTO[] = blend.items.map((bi) => {
    const tr = resolveTranslation(
      bi.ingredient.translations,
      locale,
      bi.ingredient.slug
    );
    return {
      ingredientId: bi.ingredientId,
      slug: bi.ingredient.slug,
      name: tr.name,
      flavourNotes: tr.flavourNotes,
      grams: bi.grams,
      pricePerGramPaise: bi.ingredient.pricePerGramPaise,
      linePaise: Math.ceil(bi.grams * bi.ingredient.pricePerGramPaise),
      heatLevel: bi.ingredient.heatLevel,
      stockGram: bi.ingredient.stockGram,
      isActive: bi.ingredient.isActive,
      imageUrl: bi.ingredient.imageUrl,
    };
  });

  const weightedHeat =
    blend.items.reduce(
      (sum, bi) => sum + bi.grams * bi.ingredient.heatLevel,
      0
    ) / Math.max(1, totalGram);

  const isAvailable =
    blend.items.length >= MIN_BLEND_INGREDIENTS &&
    blend.items.length <= MAX_BLEND_INGREDIENTS &&
    blend.items.every(
      (bi) =>
        bi.ingredient.isActive &&
        bi.grams >= minGrams &&
        bi.ingredient.stockGram >= bi.grams
    );

  return {
    id: blend.id,
    name: blend.name,
    totalGram,
    note: blend.note,
    createdAtIso: blend.createdAt.toISOString(),
    ingredientsPaise: priced.ingredientsPaise,
    makingFeePaise: priced.makingFeePaise,
    unitPricePaise: priced.unitPricePaise,
    avgHeatLevel: Number(weightedHeat.toFixed(1)),
    isAvailable,
    items,
  };
}

export async function createUserCustomBlend(
  userId: string,
  input: CustomBlendInput,
  locale: Locale = "en"
): Promise<CustomBlendDTO> {
  const [{ parsed }, fees] = await Promise.all([
    validateAndPriceBlend(input, locale),
    getBlendMakingFees(),
  ]);

  const created = await db.customBlend.create({
    data: {
      userId,
      name: parsed.name,
      totalGram: parsed.totalGram,
      note: parsed.note || null,
      items: {
        create: parsed.items.map((item) => ({
          ingredientId: item.ingredientId,
          grams: item.grams,
        })),
      },
    },
    include: {
      items: {
        orderBy: { grams: "desc" },
        include: {
          ingredient: {
            include: {
              translations: {
                select: { locale: true, name: true, flavourNotes: true },
              },
            },
          },
        },
      },
    },
  });

  return formatCustomBlendDTO(created, fees, locale);
}

export async function updateUserCustomBlend(
  userId: string,
  blendId: string,
  input: CustomBlendInput,
  locale: Locale = "en"
): Promise<CustomBlendDTO> {
  const existing = await db.customBlend.findFirst({
    where: { id: blendId, userId },
    select: {
      id: true,
      _count: { select: { orderItems: true } },
    },
  });

  if (!existing) {
    throw new Error("BLEND_NOT_FOUND");
  }

  // If this blend has already been ordered, create a fresh CustomBlend record instead of mutating historical links
  if (existing._count.orderItems > 0) {
    return createUserCustomBlend(userId, input, locale);
  }

  const [{ parsed }, fees] = await Promise.all([
    validateAndPriceBlend(input, locale),
    getBlendMakingFees(),
  ]);

  const updated = await db.$transaction(async (tx) => {
    await tx.customBlendItem.deleteMany({
      where: { blendId: existing.id },
    });

    return tx.customBlend.update({
      where: { id: existing.id },
      data: {
        name: parsed.name,
        totalGram: parsed.totalGram,
        note: parsed.note || null,
        items: {
          create: parsed.items.map((item) => ({
            ingredientId: item.ingredientId,
            grams: item.grams,
          })),
        },
      },
      include: {
        items: {
          orderBy: { grams: "desc" },
          include: {
            ingredient: {
              include: {
                translations: {
                  select: { locale: true, name: true, flavourNotes: true },
                },
              },
            },
          },
        },
      },
    });
  });

  return formatCustomBlendDTO(updated, fees, locale);
}

export async function listUserCustomBlends(
  userId: string,
  locale: Locale = "en"
): Promise<CustomBlendDTO[]> {
  const [rows, fees] = await Promise.all([
    db.customBlend.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        items: {
          orderBy: { grams: "desc" },
          include: {
            ingredient: {
              include: {
                translations: {
                  select: { locale: true, name: true, flavourNotes: true },
                },
              },
            },
          },
        },
      },
    }),
    getBlendMakingFees(),
  ]);

  return rows.map((row) => formatCustomBlendDTO(row, fees, locale));
}

export async function getUserCustomBlendById(
  userId: string,
  blendId: string,
  locale: Locale = "en"
): Promise<CustomBlendDTO | null> {
  const [row, fees] = await Promise.all([
    db.customBlend.findFirst({
      where: { id: blendId, userId },
      include: {
        items: {
          orderBy: { grams: "desc" },
          include: {
            ingredient: {
              include: {
                translations: {
                  select: { locale: true, name: true, flavourNotes: true },
                },
              },
            },
          },
        },
      },
    }),
    getBlendMakingFees(),
  ]);

  if (!row) return null;
  return formatCustomBlendDTO(row, fees, locale);
}
