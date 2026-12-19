"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { formatInr, formatWeight } from "@/lib/format";

export function FeaturedProductsSection() {
  return (
    <section id="featured" className="py-10 sm:py-16 md:py-24">
      <div className="container">
        <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-chili-500 sm:text-xs">
              Signature Pantry Staples
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-bold leading-snug text-cinnamon-700 sm:mt-2 sm:text-4xl">
              Featured masale from this week&apos;s grind
            </h2>
            <p className="mt-2 hidden text-base text-cinnamon-500 sm:block">
              Launching with 15 foundational Indian spices—Maharashtrian special
              masale, non-veg &amp; biryani blends, and pure ground powders.
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            className="hidden w-fit shrink-0 sm:inline-flex"
          >
            <Link href="/shop">
              Browse all 15 masale
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </FadeIn>

        {/* 2-column compact grid on mobile (4 cards), 3-column full grid on sm/lg (6 cards) */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:grid-cols-3">
          {siteConfig.featuredProducts.map((product, index) => (
            <FadeIn
              key={product.slug}
              delay={index * 0.04}
              className={index >= 4 ? "hidden sm:block" : undefined}
            >
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sand-300 bg-card p-2.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-warm sm:p-0">
                <Link
                  href={`/products/${product.slug}`}
                  className="relative aspect-square w-full overflow-hidden rounded-xl bg-sand-100 sm:aspect-[4/5] sm:rounded-none"
                >
                  <Image
                    src={product.image}
                    alt={`${product.name} — ${product.origin}`}
                    fill
                    sizes="(max-width: 640px) 48vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 hidden sm:flex">
                    <Badge variant="turmeric" className="shadow-sm">
                      {product.badge}
                    </Badge>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col pt-2.5 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-[10px] text-cinnamon-400 sm:text-xs">
                    <span className="font-medium uppercase tracking-wider">
                      {product.category}
                    </span>
                    <span className="hidden sm:inline">{product.origin}</span>
                  </div>

                  <Link
                    href={`/products/${product.slug}`}
                    className="mt-1 font-serif text-sm font-bold leading-snug text-cinnamon-700 transition-colors group-hover:text-chili-500 sm:mt-1.5 sm:text-xl sm:font-semibold"
                  >
                    {product.name}
                  </Link>

                  <p className="mt-2 hidden line-clamp-2 text-sm leading-relaxed text-cinnamon-500 sm:block">
                    {product.shortNote}
                  </p>

                  {/* Weight pills on sm+ */}
                  <div
                    className="mt-4 hidden flex-wrap gap-1.5 sm:flex"
                    aria-label="Available pack sizes"
                  >
                    {product.weights.map((weight) => (
                      <span
                        key={weight}
                        className="rounded-lg border border-sand-300 bg-cream-100 px-2 py-0.5 text-xs font-medium text-cinnamon-600"
                      >
                        {formatWeight(weight)}
                      </span>
                    ))}
                  </div>

                  {/* Mobile compact price + button */}
                  <div className="mt-auto pt-2 sm:hidden">
                    <p className="text-xs font-semibold text-chili-500">
                      From {formatInr(product.pricePaise)}
                    </p>
                    <Link
                      href={`/products/${product.slug}`}
                      className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-xl border border-cinnamon-400/50 bg-cream-50 text-xs font-semibold text-cinnamon-700 transition-colors hover:bg-sand-100"
                    >
                      Select weight
                    </Link>
                  </div>

                  {/* Desktop price + button */}
                  <div className="mt-5 hidden items-center justify-between border-t border-sand-200 pt-4 sm:flex">
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-cinnamon-400">
                        Starts at
                      </span>
                      <span className="font-serif text-lg font-bold text-cinnamon-700">
                        {formatInr(product.pricePaise)}
                      </span>
                    </div>

                    <Button
                      asChild
                      size="sm"
                      variant="secondary"
                      className="hover:bg-chili-500 hover:text-cream-50"
                    >
                      <Link href={`/products/${product.slug}`}>
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Select Weight
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>

        {/* Mobile bottom full-width dark CTA */}
        <div className="mt-6 text-center sm:hidden">
          <Link
            href="/shop"
            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-cinnamon-700 px-6 text-sm font-semibold text-cream-50 shadow-sm transition-colors hover:bg-cinnamon-600"
          >
            Browse all 15 masale
          </Link>
          <p className="mt-2.5 text-xs text-cinnamon-400">
            Showing 4 of 15 launch spices
          </p>
        </div>
      </div>
    </section>
  );
}
