import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const MOBILE_TILE_BG: Record<string, string> = {
  "ground-spices": "bg-turmeric-100/80 border-turmeric-200/70",
  "blended-masale": "bg-chili-50 border-chili-100",
  "non-veg-biryani": "bg-cardamom-50 border-cardamom-100",
  "maharashtrian-special": "bg-sand-200/80 border-sand-300",
};

export async function CategoriesSection() {
  const t = await getTranslations("categories");

  return (
    <section
      id="categories"
      className="border-t border-sand-300/70 bg-cream-100 py-10 sm:border-y sm:bg-sand-100/70 sm:py-16 md:py-24"
    >
      <div className="container">
        <FadeIn className="max-w-2xl sm:mx-auto sm:text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-chili-500 sm:text-xs sm:text-cardamom-600">
            {t("eyebrow")}
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-bold text-cinnamon-700 sm:mt-2 sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 hidden text-base text-cinnamon-500 sm:block">
            {t("subtitle")}
          </p>
        </FadeIn>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:hidden">
          {siteConfig.featuredCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className={cn(
                "flex min-h-[116px] flex-col justify-between rounded-2xl border p-4 transition-transform active:scale-[0.98]",
                MOBILE_TILE_BG[cat.slug] ?? "bg-sand-100 border-sand-300"
              )}
            >
              <h3 className="font-serif text-base font-semibold leading-snug text-cinnamon-700">
                {t(`items.${cat.slug}.name`)}
              </h3>
              <span className="text-xs text-cinnamon-500">
                {t(`items.${cat.slug}.count`)}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {siteConfig.featuredCategories.map((cat, idx) => (
            <FadeIn key={cat.slug} delay={idx * 0.06}>
              <Link
                href={`/shop?category=${cat.slug}`}
                className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-sand-300 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-turmeric-400 hover:shadow-warm"
              >
                <div>
                  <div className="relative mb-4 aspect-[4/5] w-full overflow-hidden rounded-xl bg-sand-100">
                    <Image
                      src={cat.image}
                      alt={t(`items.${cat.slug}.name`)}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-chili-500">
                      {t(`items.${cat.slug}.count`)}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-cinnamon-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-chili-500" />
                  </div>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-cinnamon-700">
                    {t(`items.${cat.slug}.name`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cinnamon-500">
                    {t(`items.${cat.slug}.description`)}
                  </p>
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
