import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { ProductCard } from "@/components/shop/product-card";
import { ProductDetailClient } from "@/components/shop/product-detail-client";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/request";
import {
  getActiveProductBySlug,
  getStoreShippingConfig,
} from "@/server/services/catalog-service";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  try {
    const [{ slug }, localeRaw] = await Promise.all([params, getLocale()]);
    const locale = localeRaw as Locale;
    const data = await getActiveProductBySlug(slug, locale);

    if (!data) {
      return { title: siteConfig.name };
    }

    const { product } = data;

    return {
      title: product.name,
      description: product.description,
      openGraph: {
        title: `${product.name} | ${siteConfig.name}`,
        description: product.description,
        images: [{ url: product.imageUrl }],
      },
    };
  } catch {
    return { title: siteConfig.name };
  }
}

export default async function ProductDetailPage({
  params,
}: ProductPageProps) {
  const [{ slug }, localeRaw, tNav, tProduct] = await Promise.all([
    params,
    getLocale(),
    getTranslations("nav"),
    getTranslations("product"),
  ]);
  const locale = localeRaw as Locale;

  const [data, storeConfig] = await Promise.all([
    getActiveProductBySlug(slug, locale),
    getStoreShippingConfig(),
  ]);

  if (!data) {
    notFound();
  }

  const { product, related } = data;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.imageUrl.startsWith("http")
      ? product.imageUrl
      : `${siteConfig.url}${product.imageUrl}`,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    category: product.category.name,
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      priceCurrency: "INR",
      price: (v.priceInr / 100).toFixed(2),
      availability:
        v.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${siteConfig.url}/products/${product.slug}`,
    })),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />

      <main className="flex-1 py-8 md:py-12">
        <div className="container">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(productJsonLd),
            }}
          />

          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-cinnamon-400 sm:text-sm"
          >
            <Link href="/shop" className="hover:text-chili-500">
              {tNav("shopMasale")}
            </Link>

            <ChevronRight className="h-3.5 w-3.5" />

            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-chili-500"
            >
              {product.category.name}
            </Link>

            <ChevronRight className="h-3.5 w-3.5" />

            <span className="font-medium text-cinnamon-700">
              {product.name}
            </span>
          </nav>

          <ProductDetailClient
            product={product}
            fssaiNumber={storeConfig.fssaiNumber}
          />

          {related.length > 0 && (
            <section className="mt-16 border-t border-sand-300 pt-12">
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
                    {tProduct("relatedEyebrow")}
                  </p>

                  <h2 className="mt-1 font-serif text-2xl font-bold text-cinnamon-700 sm:text-3xl">
                    {product.category.name}
                  </h2>
                </div>

                <Link
                  href={`/shop?category=${product.category.slug}`}
                  className="text-sm font-semibold text-chili-500 hover:underline"
                >
                  {tProduct("viewAll")}
                </Link>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
