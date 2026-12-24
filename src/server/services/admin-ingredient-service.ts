import { z } from "zod";
import { db } from "@/server/db";

export const LOW_STOCK_INGREDIENT_GRAM = 2000;

export const translationFieldsSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  flavourNotes: z
    .string()
    .trim()
    .max(160)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const adminIngredientInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens"),
  pricePerGramPaise: z.coerce.number().int().min(1).max(100_000),
  stockGram: z.coerce.number().int().min(0).max(10_000_000),
  heatLevel: z.coerce.number().int().min(0).max(5),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine(
      (v) =>
        v === null ||
        v.startsWith("/") ||
        v.startsWith("https://") ||
        v.startsWith("http://"),
      "Image URL must be a site path or http(s) URL"
    ),
  isActive: z.boolean(),
  translations: z.object({
    en: translationFieldsSchema,
    hi: translationFieldsSchema,
    mr: translationFieldsSchema,
  }),
});

export const adminIngredientToggleSchema = z.object({
  isActive: z.boolean(),
});

export type AdminIngredientInput = z.infer<typeof adminIngredientInputSchema>;

export interface AdminIngredientDTO {
  id: string;
  slug: string;
  pricePerGramPaise: number;
  stockGram: number;
  heatLevel: number;
  imageUrl: string | null;
  isActive: boolean;
  usedInBlendsCount: number;
  updatedAtIso: string;
  translations: {
    en: { name: string; flavourNotes: string | null };
    hi: { name: string; flavourNotes: string | null };
    mr: { name: string; flavourNotes: string | null };
  };
}

function mapAdminIngredient(row: {
  id: string;
  slug: string;
  pricePerGramPaise: number;
  stockGram: number;
  heatLevel: number;
  imageUrl: string | null;
  isActive: boolean;
  updatedAt: Date;
  _count: { blendItems: number };
  translations: Array<{
    locale: string;
    name: string;
    flavourNotes: string | null;
  }>;
}): AdminIngredientDTO {
  const byLocale = new Map(
    row.translations.map((t) => [
      t.locale,
      { name: t.name, flavourNotes: t.flavourNotes },
    ])
  );
  const en = byLocale.get("en") ?? { name: row.slug, flavourNotes: null };
  const hi = byLocale.get("hi") ?? { name: en.name, flavourNotes: null };
  const mr = byLocale.get("mr") ?? { name: en.name, flavourNotes: null };

  return {
    id: row.id,
    slug: row.slug,
    pricePerGramPaise: row.pricePerGramPaise,
    stockGram: row.stockGram,
    heatLevel: row.heatLevel,
    imageUrl: row.imageUrl,
    isActive: row.isActive,
    usedInBlendsCount: row._count.blendItems,
    updatedAtIso: row.updatedAt.toISOString(),
    translations: { en, hi, mr },
  };
}

export class IngredientConflictError extends Error {
  status: number;
  constructor(message: string, status = 409) {
    super(message);
    this.name = "IngredientConflictError";
    this.status = status;
  }
}

export async function listAdminIngredients(): Promise<AdminIngredientDTO[]> {
  const rows = await db.ingredient.findMany({
    include: {
      translations: {
        select: { locale: true, name: true, flavourNotes: true },
      },
      _count: { select: { blendItems: true } },
    },
    orderBy: [{ isActive: "desc" }, { slug: "asc" }],
  });

  return rows.map(mapAdminIngredient);
}

export async function createAdminIngredient(
  input: AdminIngredientInput
): Promise<AdminIngredientDTO> {
  const parsed = adminIngredientInputSchema.parse(input);

  const existing = await db.ingredient.findUnique({
    where: { slug: parsed.slug },
    select: { id: true },
  });
  if (existing) {
    throw new IngredientConflictError(
      `An ingredient with slug "${parsed.slug}" already exists.`,
      409
    );
  }

  const created = await db.ingredient.create({
    data: {
      slug: parsed.slug,
      pricePerGramPaise: parsed.pricePerGramPaise,
      stockGram: parsed.stockGram,
      heatLevel: parsed.heatLevel,
      imageUrl: parsed.imageUrl,
      isActive: parsed.isActive,
      translations: {
        create: (["en", "hi", "mr"] as const).map((locale) => ({
          locale,
          name: parsed.translations[locale].name,
          flavourNotes: parsed.translations[locale].flavourNotes,
        })),
      },
    },
    include: {
      translations: {
        select: { locale: true, name: true, flavourNotes: true },
      },
      _count: { select: { blendItems: true } },
    },
  });

  return mapAdminIngredient(created);
}

export async function updateAdminIngredient(
  id: string,
  input: AdminIngredientInput
): Promise<AdminIngredientDTO> {
  const parsed = adminIngredientInputSchema.parse(input);

  const existing = await db.ingredient.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });
  if (!existing) {
    throw new IngredientConflictError("Ingredient not found.", 404);
  }

  if (parsed.slug !== existing.slug) {
    const slugTaken = await db.ingredient.findUnique({
      where: { slug: parsed.slug },
      select: { id: true },
    });
    if (slugTaken) {
      throw new IngredientConflictError(
        `Slug "${parsed.slug}" is already used by another ingredient.`,
        409
      );
    }
  }

  const updated = await db.$transaction(async (tx) => {
    await tx.ingredient.update({
      where: { id },
      data: {
        slug: parsed.slug,
        pricePerGramPaise: parsed.pricePerGramPaise,
        stockGram: parsed.stockGram,
        heatLevel: parsed.heatLevel,
        imageUrl: parsed.imageUrl,
        isActive: parsed.isActive,
      },
    });

    for (const locale of ["en", "hi", "mr"] as const) {
      await tx.ingredientTranslation.upsert({
        where: {
          ingredientId_locale: { ingredientId: id, locale },
        },
        update: {
          name: parsed.translations[locale].name,
          flavourNotes: parsed.translations[locale].flavourNotes,
        },
        create: {
          ingredientId: id,
          locale,
          name: parsed.translations[locale].name,
          flavourNotes: parsed.translations[locale].flavourNotes,
        },
      });
    }

    return tx.ingredient.findUniqueOrThrow({
      where: { id },
      include: {
        translations: {
          select: { locale: true, name: true, flavourNotes: true },
        },
        _count: { select: { blendItems: true } },
      },
    });
  });

  return mapAdminIngredient(updated);
}

export async function toggleAdminIngredientActive(
  id: string,
  isActive: boolean
): Promise<AdminIngredientDTO> {
  const existing = await db.ingredient.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    throw new IngredientConflictError("Ingredient not found.", 404);
  }

  const updated = await db.ingredient.update({
    where: { id },
    data: { isActive },
    include: {
      translations: {
        select: { locale: true, name: true, flavourNotes: true },
      },
      _count: { select: { blendItems: true } },
    },
  });

  return mapAdminIngredient(updated);
}

export async function deleteAdminIngredient(id: string): Promise<void> {
  const existing = await db.ingredient.findUnique({
    where: { id },
    include: { _count: { select: { blendItems: true } } },
  });

  if (!existing) {
    throw new IngredientConflictError("Ingredient not found.", 404);
  }

  if (existing._count.blendItems > 0) {
    throw new IngredientConflictError(
      "This ingredient is used in existing customer blends. Hide it with the Active toggle instead of deleting.",
      409
    );
  }

  await db.ingredient.delete({ where: { id } });
}
