import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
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

export const getCategories = unstable_cache(
  async () => {
    return db.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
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
  },
  ["catalog-categories"],
  { revalidate: 60, tags: ["catalog"] }
);

export async function listActiveProducts(rawFilters: Partial<CatalogFilters>) {
  const filters = catalogFilterSchema.parse(rawFilters);

  const fetchCached = unstable_cache(
    async (f: CatalogFilters) => {
      const where: Prisma.ProductWhereInput = {
        isActive: true,
      };

      if (f.category && f.category !== "all") {
        where.category = { slug: f.category };
      }

      if (f.search) {
        where.OR = [
          { name: { contains: f.search, mode: "insensitive" } },
          { description: { contains: f.search, mode: "insensitive" } },
          { ingredients: { contains: f.search, mode: "insensitive" } },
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

      const allMatching = await db.product.findMany({
        where,
        include: {
          category: {
            select: { id: true, name: true, slug: true },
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

      // Price sorting uses the lowest variant price (or the filtered weight variant price)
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
    ["catalog-products", JSON.stringify(filters)],
    { revalidate: 60, tags: ["catalog"] }
  );

  return fetchCached(filters);
}

export async function getActiveProductBySlug(slug: string) {
  const fetchCached = unstable_cache(
    async (productSlug: string) => {
      const product = await db.product.findFirst({
        where: {
          slug: productSlug,
          isActive: true,
        },
        include: {
          category: {
            select: { id: true, name: true, slug: true },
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

      const related = await db.product.findMany({
        where: {
          isActive: true,
          id: { not: product.id },
          categoryId: product.categoryId,
        },
        take: 4,
        include: {
          category: {
            select: { id: true, name: true, slug: true },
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

      return { product, related };
    },
    ["catalog-product-detail", slug],
    { revalidate: 60, tags: ["catalog"] }
  );

  return fetchCached(slug);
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
