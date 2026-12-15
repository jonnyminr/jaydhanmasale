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
    <section id="featured" className="py-16 md:py-24">
      <div className="container">
        <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
              Signature Pantry Staples
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
              Featured Masale From This Week&apos;s Grind
            </h2>
            <p className="mt-3 text-base text-cinnamon-500">
              Launching with 18 foundational Indian spices—single-origin powders, whole
              aromatics, and slow-roasted family blends.
            </p>
          </div>

          <Button asChild variant="outline" data-auth-gate="true" className="w-fit shrink-0">
            <Link href="/shop">
              Browse all 18 masale
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </FadeIn>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {siteConfig.featuredProducts.map((product, index) => (
            <FadeIn key={product.slug} delay={index * 0.05}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sand-300 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-warm">
                <Link
                  href={`/products/${product.slug}`}
                  data-auth-gate="true"
                  className="relative aspect-[4/5] w-full overflow-hidden bg-sand-100"
                >
                  <Image
                    src={product.image}
                    alt={`${product.name} — ${product.origin}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                    <Badge variant="turmeric" className="shadow-sm">
                      {product.badge}
                    </Badge>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-cinnamon-400">
                    <span className="font-medium uppercase tracking-wider">
                      {product.category}
                    </span>
                    <span>{product.origin}</span>
                  </div>

                  <Link
                    href={`/products/${product.slug}`}
                    data-auth-gate="true"
                    className="mt-1.5 font-serif text-xl font-semibold text-cinnamon-700 transition-colors group-hover:text-chili-500"
                  >
                    {product.name}
                  </Link>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-cinnamon-500">
                    {product.shortNote}
                  </p>

                  {/* Weight pills */}
                  <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Available pack sizes">
                    {product.weights.map((weight) => (
                      <span
                        key={weight}
                        className="rounded-lg border border-sand-300 bg-cream-100 px-2 py-0.5 text-xs font-medium text-cinnamon-600"
                      >
                        {formatWeight(weight)}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-sand-200 pt-4">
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
                      data-auth-gate="true"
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
      </div>
    </section>
  );
}
