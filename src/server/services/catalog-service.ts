import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import type { Locale } from "@/i18n/request";
import { calculateShippingPaise as calcShipping } from "@/lib/shipping";
import { db } from "@/server/db";

export const catalogFilterSchema = z.object({
  category: z.string().trim().optional(),
  search: z.string().trim().max(100).optional(),
  weight: z.coerce.number().int().positive().optional(),
  sort: z
    .enum(["popular", "price_asc", "price_desc", "newest"])
    .optional()
    .default("popular"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(48).optional().default(12),
});

export type CatalogFilters = z.infer<typeof catalogFilterSchema>;

export interface ProductVariantDTO {
  id: string;
  weightGram: number;
  priceInr: number;
  stock: number;
  sku: string;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  ingredients: string;
  usageTips: string | null;
  shelfLife: string | null;
  origin: string | null;
  imageUrl: string;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: Date;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  variants: ProductVariantDTO[];
}

function pickLocalizedText(
  locale: Locale,
  en: string,
  hi?: string | null,
  mr?: string | null
): string {
  if (locale === "hi" && hi?.trim()) return hi;
  if (locale === "mr" && mr?.trim()) return mr;
  return en;
}

function pickLocalizedNullable(
  locale: Locale,
  en: string | null,
  hi?: string | null,
  mr?: string | null
): string | null {
  if (locale === "hi" && hi?.trim()) return hi;
  if (locale === "mr" && mr?.trim()) return mr;
  return en;
}

function mapLocalizedProduct(
  p: {
    id: string;
    name: string;
    nameHi: string | null;
    nameMr: string | null;
    slug: string;
    description: string;
    descriptionHi: string | null;
    descriptionMr: string | null;
    ingredients: string;
    ingredientsHi: string | null;
    ingredientsMr: string | null;
    usageTips: string | null;
    usageTipsHi: string | null;
    usageTipsMr: string | null;
    shelfLife: string | null;
    shelfLifeHi: string | null;
    shelfLifeMr: string | null;
    origin: string | null;
    originHi: string | null;
    originMr: string | null;
    imageUrl: string;
    isFeatured: boolean;
    isActive: boolean;
    createdAt: Date;
    category: {
      id: string;
      name: string;
      nameHi: string | null;
      nameMr: string | null;
      slug: string;
    };
    variants: ProductVariantDTO[];
  },
  locale: Locale
): ProductDTO {
  return {
    id: p.id,
    name: pickLocalizedText(locale, p.name, p.nameHi, p.nameMr),
    slug: p.slug,
    description: pickLocalizedText(
      locale,
      p.description,
      p.descriptionHi,
      p.descriptionMr
    ),
    ingredients: pickLocalizedText(
      locale,
      p.ingredients,
      p.ingredientsHi,
      p.ingredientsMr
    ),
    usageTips: pickLocalizedNullable(
      locale,
      p.usageTips,
      p.usageTipsHi,
      p.usageTipsMr
    ),
    shelfLife: pickLocalizedNullable(
      locale,
      p.shelfLife,
      p.shelfLifeHi,
      p.shelfLifeMr
    ),
    origin: pickLocalizedNullable(locale, p.origin, p.originHi, p.originMr),
    imageUrl: p.imageUrl,
    isFeatured: p.isFeatured,
    isActive: p.isActive,
    createdAt: p.createdAt,
    category: {
      id: p.category.id,
      name: pickLocalizedText(
        locale,
        p.category.name,
        p.category.nameHi,
        p.category.nameMr
      ),
      slug: p.category.slug,
    },
    variants: p.variants,
  };
}

export async function getCategories(locale: Locale = "en") {
  const fetchCached = unstable_cache(
    async (loc: Locale) => {
      const rows = await db.category.findMany({
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          nameHi: true,
          nameMr: true,
          slug: true,
          description: true,
          descriptionHi: true,
          descriptionMr: true,
          imageUrl: true,
          _count: {
            select: {
              products: {
                where: { isActive: true },
              },
            },
          },
        },
      });

      return rows.map((row) => ({
        id: row.id,
        name: pickLocalizedText(loc, row.name, row.nameHi, row.nameMr),
        slug: row.slug,
        description: pickLocalizedNullable(
          loc,
          row.description,
          row.descriptionHi,
          row.descriptionMr
        ),
        imageUrl: row.imageUrl,
        _count: row._count,
      }));
    },
    ["catalog-categories", locale],
    { revalidate: 60, tags: ["catalog"] }
  );

  return fetchCached(locale);
}

export async function listActiveProducts(
  rawFilters: Partial<CatalogFilters>,
  locale: Locale = "en"
) {
  const filters = catalogFilterSchema.parse(rawFilters);

  const fetchCached = unstable_cache(
    async (f: CatalogFilters, loc: Locale) => {
      const where: Prisma.ProductWhereInput = {
        isActive: true,
      };

      if (f.category && f.category !== "all") {
        where.category = { slug: f.category };
      }

      if (f.search) {
        where.OR = [
          { name: { contains: f.search, mode: "insensitive" } },
          { nameHi: { contains: f.search, mode: "insensitive" } },
          { nameMr: { contains: f.search, mode: "insensitive" } },
          { description: { contains: f.search, mode: "insensitive" } },
          { descriptionHi: { contains: f.search, mode: "insensitive" } },
          { descriptionMr: { contains: f.search, mode: "insensitive" } },
          { ingredients: { contains: f.search, mode: "insensitive" } },
          { ingredientsHi: { contains: f.search, mode: "insensitive" } },
          { ingredientsMr: { contains: f.search, mode: "insensitive" } },
          { origin: { contains: f.search, mode: "insensitive" } },
        ];
      }

      if (f.weight) {
        where.variants = {
          some: {
            weightGram: f.weight,
          },
        };
      }

      const rawMatching = await db.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              nameHi: true,
              nameMr: true,
              slug: true,
            },
          },
          variants: {
            orderBy: { weightGram: "asc" },
            select: {
              id: true,
              weightGram: true,
              priceInr: true,
              stock: true,
              sku: true,
            },
          },
        },
        orderBy:
          f.sort === "newest"
            ? [{ createdAt: "desc" }]
            : [{ isFeatured: "desc" }, { name: "asc" }],
      });

      const allMatching = rawMatching.map((p) => mapLocalizedProduct(p, loc));

      const getEffectivePrice = (p: ProductDTO) => {
        if (f.weight) {
          const matched = p.variants.find((v) => v.weightGram === f.weight);
          if (matched) return matched.priceInr;
        }
        return p.variants[0]?.priceInr ?? 0;
      };

      if (f.sort === "price_asc") {
        allMatching.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      } else if (f.sort === "price_desc") {
        allMatching.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      }

      const total = allMatching.length;
      const totalPages = Math.max(1, Math.ceil(total / f.limit));
      const safePage = Math.min(f.page, totalPages);
      const start = (safePage - 1) * f.limit;
      const items = allMatching.slice(start, start + f.limit);

      return {
        items,
        total,
        page: safePage,
        totalPages,
      };
    },
    ["catalog-products", locale, JSON.stringify(filters)],
    { revalidate: 60, tags: ["catalog"] }
  );

  return fetchCached(filters, locale);
}

export async function getActiveProductBySlug(
  slug: string,
  locale: Locale = "en"
) {
  const fetchCached = unstable_cache(
    async (productSlug: string, loc: Locale) => {
      const product = await db.product.findFirst({
        where: {
          slug: productSlug,
          isActive: true,
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              nameHi: true,
              nameMr: true,
              slug: true,
            },
          },
          variants: {
            orderBy: { weightGram: "asc" },
            select: {
              id: true,
              weightGram: true,
              priceInr: true,
              stock: true,
              sku: true,
            },
          },
        },
      });

      if (!product) {
        return null;
      }

      const relatedRaw = await db.product.findMany({
        where: {
          isActive: true,
          id: { not: product.id },
          categoryId: product.categoryId,
        },
        take: 4,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              nameHi: true,
              nameMr: true,
              slug: true,
            },
          },
          variants: {
            orderBy: { weightGram: "asc" },
            select: {
              id: true,
              weightGram: true,
              priceInr: true,
              stock: true,
              sku: true,
            },
          },
        },
        orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
      });

      return {
        product: mapLocalizedProduct(product, loc),
        related: relatedRaw.map((r) => mapLocalizedProduct(r, loc)),
      };
    },
    ["catalog-product-detail", locale, slug],
    { revalidate: 60, tags: ["catalog"] }
  );

  return fetchCached(slug, locale);
}

export const getStoreShippingConfig = unstable_cache(
  async () => {
    try {
      const setting = await db.storeSetting.findUnique({
        where: { id: "default" },
      });
      return {
        storeName: setting?.storeName ?? "Jaydhan Masale",
        fssaiNumber: setting?.fssaiNumber ?? "11524000000000",
        supportEmail: setting?.supportEmail ?? "namaste@jaydhanmasale.in",
        supportPhone: setting?.supportPhone ?? "+91 98200 00000",
        freeShippingAbovePaise: setting?.freeShippingAbovePaise ?? 99900,
        baseShippingPaise: setting?.baseShippingPaise ?? 5500,
        per500gAdditionalPaise: setting?.per500gAdditionalPaise ?? 2500,
        blendMakingFee100Paise: setting?.blendMakingFee100Paise ?? 2500,
        blendMakingFee1000Paise: setting?.blendMakingFee1000Paise ?? 9500,
      };
    } catch {
      return {
        storeName: "Jaydhan Masale",
        fssaiNumber: "11524000000000",
        supportEmail: "namaste@jaydhanmasale.in",
        supportPhone: "+91 98200 00000",
        freeShippingAbovePaise: 99900,
        baseShippingPaise: 5500,
        per500gAdditionalPaise: 2500,
        blendMakingFee100Paise: 2500,
        blendMakingFee1000Paise: 9500,
      };
    }
  },
  ["store-settings"],
  { revalidate: 60, tags: ["settings"] }
);

export function calculateShippingPaise(params: {
  subtotalPaise: number;
  totalWeightGram: number;
  freeShippingAbovePaise?: number;
  baseShippingPaise?: number;
  per500gAdditionalPaise?: number;
}): number {
  return calcShipping({
    subtotalPaise: params.subtotalPaise,
    totalWeightGram: params.totalWeightGram,
    config: {
      freeShippingAbovePaise: params.freeShippingAbovePaise,
      baseShippingPaise: params.baseShippingPaise,
      per500gAdditionalPaise: params.per500gAdditionalPaise,
    },
  });
}
