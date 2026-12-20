import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CartPageClient } from "@/components/cart/cart-page-client";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { getStoreShippingConfig } from "@/server/services/catalog-service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("cart");
  return {
    title: t("title"),
    description: t("pageSubtitle"),
  };
}

export default async function CartPage() {
  const [shippingConfig, t] = await Promise.all([
    getStoreShippingConfig(),
    getTranslations("cart"),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-6xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
              {t("eyebrow")}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
              {t("title")}
            </h1>
          </div>

          <CartPageClient
            shippingConfig={{
              freeShippingAbovePaise: shippingConfig.freeShippingAbovePaise,
              baseShippingPaise: shippingConfig.baseShippingPaise,
              per500gAdditionalPaise: shippingConfig.per500gAdditionalPaise,
            }}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
