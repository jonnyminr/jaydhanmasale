import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AlertTriangle, Sparkles } from "lucide-react";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { RealtimeStockBadge } from "@/components/shop/realtime-stock-badge";
import { ShopCatalogClient } from "@/components/shop/shop-catalog-client";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/i18n/request";
import { getOptionalSession } from "@/lib/session";
import {
  catalogFilterSchema,
  getCategories,
  listActiveProducts,
} from "@/server/services/catalog-service";

export async function generateMetadata(): Promise<Metadata> {
  const tShop = await getTranslations("shop");
  return {
    title: tShop("metaTitle"),
    description: tShop("subtitle"),
  };
}

interface ShopPageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

function pickString(val: string | string[] | undefined): string | undefined {
  return typeof val === "string" ? val : Array.isArray(val) ? val[0] : undefined;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const [session, localeRaw, tShop, tNav] = await Promise.all([
    getOptionalSession(),
    getLocale(),
    getTranslations("shop"),
    getTranslations("nav"),
  ]);
  const locale = localeRaw as Locale;

  const parsedFilters = catalogFilterSchema.safeParse({
    category: pickString(searchParams.category),
    search: pickString(searchParams.search),
    weight: pickString(searchParams.weight),
    sort: pickString(searchParams.sort),
    page: pickString(searchParams.page),
  });

  const filters = parsedFilters.success
    ? parsedFilters.data
    : {
        category: undefined,
        search: undefined,
        weight: undefined,
        sort: "popular" as const,
        page: 1,
        limit: 12,
      };

  let categories: Awaited<ReturnType<typeof getCategories>> = [];
  let catalogResult: Awaited<ReturnType<typeof listActiveProducts>> = {
    items: [],
    total: 0,
    page: 1,
    totalPages: 1,
  };
  let dbError = false;

  try {
    [categories, catalogResult] = await Promise.all([
      getCategories(locale),
      listActiveProducts(filters, locale),
    ]);
  } catch (error) {
    console.error("Failed to load catalog from PostgreSQL:", error);
    dbError = true;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />

      <main className="flex-1 py-8 md:py-12">
        <div className="container">
          <div className="mb-8 rounded-2xl border border-sand-300 bg-gradient-to-br from-cream-50 via-cream-100 to-sand-200 p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <Badge variant="turmeric" className="mb-3">
                  <Sparkles className="h-3.5 w-3.5 text-chili-500" />
                  {tShop("eyebrow")}
                </Badge>
                <h1 className="font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
                  {tShop("title")}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cinnamon-500 sm:text-base">
                  {tShop("subtitle")}
                </p>
              </div>
              <div className="flex flex-col items-start gap-2 md:items-end">
                <RealtimeStockBadge />
                <Link
                  href="/create-your-masala"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-turmeric-400 bg-turmeric-50 px-3.5 py-2 text-xs font-semibold text-cinnamon-700 shadow-sm transition-colors hover:border-chili-400 hover:bg-turmeric-100 hover:text-chili-600"
                >
                  <Sparkles className="h-3.5 w-3.5 text-chili-500" />
                  {tNav("createMasala")}
                </Link>
                {session?.user && (
                  <div className="text-xs text-cinnamon-500">
                    <span className="font-semibold text-cinnamon-700">
                      {session.user.name}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {dbError ? (
            <div className="rounded-2xl border border-chili-200 bg-chili-50 p-8 text-center">
              <AlertTriangle className="mx-auto h-8 w-8 text-chili-500" />
              <p className="mx-auto mt-3 max-w-lg text-sm text-cinnamon-600">
                {tShop("dbError")}
              </p>
            </div>
          ) : (
            <ShopCatalogClient
              categories={categories}
              products={catalogResult.items}
              total={catalogResult.total}
              page={catalogResult.page}
              totalPages={catalogResult.totalPages}
              initialFilters={{
                category: filters.category ?? "all",
                search: filters.search ?? "",
                weight: filters.weight,
                sort: filters.sort,
              }}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
