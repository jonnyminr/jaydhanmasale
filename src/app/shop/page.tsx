import type { Metadata } from "next";
import { AlertTriangle, Sparkles } from "lucide-react";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { RealtimeStockBadge } from "@/components/shop/realtime-stock-badge";
import { ShopCatalogClient } from "@/components/shop/shop-catalog-client";
import { SpiceAiAssistant } from "@/components/shop/spice-ai-assistant";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/config/site";
import { getOptionalSession } from "@/lib/session";
import {
  catalogFilterSchema,
  getCategories,
  listActiveProducts,
} from "@/server/services/catalog-service";

export const metadata: Metadata = {
  title: "Shop Pure Indian Masale",
  description:
    "Browse stone-ground haldi, Kashmiri lal mirch, garam masala, whole cardamom, and regional Indian spice blends in 50g to 500g packs.",
};

interface ShopPageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

function pickString(val: string | string[] | undefined): string | undefined {
  return typeof val === "string" ? val : Array.isArray(val) ? val[0] : undefined;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const session = await getOptionalSession();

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
      getCategories(),
      listActiveProducts(filters),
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
          {/* Storefront Banner */}
          <div className="mb-8 rounded-2xl border border-sand-300 bg-gradient-to-br from-cream-50 via-cream-100 to-sand-200 p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <Badge variant="turmeric" className="mb-3">
                  <Sparkles className="h-3.5 w-3.5 text-chili-500" />
                  100% Pure &bull; Cold-Ground Weekly Batches
                </Badge>
                <h1 className="font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
                  The {siteConfig.name} Pantry
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cinnamon-500 sm:text-base">
                  Choose your exact kitchen weight from 50g trial packs to 500g family
                  refills. Free India Post delivery on orders above Rs. 999.
                </p>
              </div>
              <div className="flex flex-col items-start gap-2 md:items-end">
                <RealtimeStockBadge />
                <div className="text-xs text-cinnamon-500">
                  {session?.user ? (
                    <>
                      Signed in as{" "}
                      <span className="font-semibold text-cinnamon-700">
                        {session.user.name}
                      </span>
                    </>
                  ) : (
                    <span>Browse freely &bull; Log in at checkout</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <SpiceAiAssistant />

          {dbError ? (
            <div className="rounded-2xl border border-chili-200 bg-chili-50 p-8 text-center">
              <AlertTriangle className="mx-auto h-8 w-8 text-chili-500" />
              <h2 className="mt-3 font-serif text-2xl font-bold text-cinnamon-700">
                Database Connection Required
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-cinnamon-600">
                Could not connect to PostgreSQL to load the spice catalog. Verify{" "}
                <code className="rounded bg-cream-50 px-1.5 py-0.5 text-xs">
                  DATABASE_URL
                </code>{" "}
                in <code className="rounded bg-cream-50 px-1.5 py-0.5 text-xs">.env</code>{" "}
                and run{" "}
                <code className="rounded bg-cream-50 px-1.5 py-0.5 text-xs">
                  npx prisma db push && npm run db:seed
                </code>
                .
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
