"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { siteConfig } from "@/config/site";

export function CategoriesSection() {
  return (
    <section
      id="categories"
      className="border-y border-sand-300/80 bg-sand-100/70 py-16 md:py-24"
    >
      <div className="container">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cardamom-600">
            Curated Spice Pantry
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
            Shop by Spice Craft
          </h2>
          <p className="mt-3 text-base text-cinnamon-500">
            Whether you temper whole cumin in hot ghee or finish a curry with freshly
            milled garam masala, every jar starts at the harvest.
          </p>
        </FadeIn>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {siteConfig.featuredCategories.map((cat, idx) => (
            <FadeIn key={cat.slug} delay={idx * 0.06}>
              <Link
                href={`/shop?category=${cat.slug}`}
                data-auth-gate="true"
                className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-sand-300 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-turmeric-400 hover:shadow-warm"
              >
                <div>
                  <div className="relative mb-4 aspect-[4/5] w-full overflow-hidden rounded-xl bg-sand-100">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-chili-500">
                      {cat.count}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-cinnamon-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-chili-500" />
                  </div>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-cinnamon-700">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cinnamon-500">
                    {cat.description}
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
