"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Award, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-cream-100 pb-10 pt-5 sm:pb-16 sm:pt-8 md:bg-spice-pattern lg:pb-24 lg:pt-12">
      {/* Subtle warm radial ambient glow on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 hidden h-[420px] w-[420px] rounded-full bg-turmeric-400/15 blur-3xl lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 hidden h-[360px] w-[360px] rounded-full bg-chili-500/10 blur-3xl lg:block"
      />

      <div className="container relative grid items-center gap-7 lg:grid-cols-12 lg:gap-12">
        {/* Copy Column */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-start lg:col-span-7"
        >
          {/* Mobile uppercase crimson eyebrow */}
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-chili-500 sm:hidden">
            Fresh Batch &bull; {siteConfig.originCity} Harvest
          </p>

          {/* Desktop turmeric pill */}
          <Badge
            variant="turmeric"
            className="mb-5 hidden px-3.5 py-1 text-xs font-semibold sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-chili-500" />
            Freshly Ground Batch &bull; {siteConfig.originCity} Harvest
          </Badge>

          <h1 className="font-serif text-[2rem] font-bold leading-[1.12] text-cinnamon-700 sm:text-5xl lg:text-6xl">
            Honest Indian Masale,{" "}
            <span className="lg:text-chili-500">Stone-Ground</span> for Real Aroma.
          </h1>

          <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-cinnamon-500 sm:mt-5 sm:text-base lg:text-lg">
            100% pure, no added colour. Roasted in cast iron, cold-milled and
            delivered across India via India Post.
          </p>

          {/* CTA Buttons: full-width stacked on mobile */}
          <div className="mt-6 flex w-full flex-col gap-2.5 sm:mt-8 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/shop">
                Shop masale
                <ArrowRight className="hidden h-4 w-4 sm:inline" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full border-cinnamon-700/40 bg-cream-50 sm:w-auto"
            >
              <Link href="#featured">Explore 18 launch spices</Link>
            </Button>
          </div>

          {/* Mobile 3-card compact trust strip */}
          <dl className="mt-5 grid w-full grid-cols-3 gap-2 sm:hidden">
            <div className="rounded-xl border border-sand-300/80 bg-sand-200/70 px-2 py-2.5 text-center">
              <dt className="text-xs font-bold text-cinnamon-700">100% Pure</dt>
              <dd className="mt-0.5 text-[10px] leading-tight text-cinnamon-500">
                Zero fillers or dye
              </dd>
            </div>
            <div className="rounded-xl border border-sand-300/80 bg-sand-200/70 px-2 py-2.5 text-center">
              <dt className="text-xs font-bold text-cinnamon-700">
                FSSAI Certified
              </dt>
              <dd className="mt-0.5 text-[10px] leading-tight text-cinnamon-500">
                Lab-tested purity
              </dd>
            </div>
            <div className="rounded-xl border border-sand-300/80 bg-sand-200/70 px-2 py-2.5 text-center">
              <dt className="text-xs font-bold text-cinnamon-700">India Post</dt>
              <dd className="mt-0.5 text-[10px] leading-tight text-cinnamon-500">
                Tracked pan-India
              </dd>
            </div>
          </dl>

          {/* Desktop trust bar */}
          <dl className="mt-10 hidden w-full grid-cols-3 gap-4 border-t border-sand-300 pt-6 sm:grid">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cardamom-500" />
              <div>
                <dt className="text-xs font-semibold text-cinnamon-700">
                  100% Pure
                </dt>
                <dd className="text-xs text-cinnamon-400">Zero fillers or dye</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Award className="mt-0.5 h-5 w-5 shrink-0 text-turmeric-600" />
              <div>
                <dt className="text-xs font-semibold text-cinnamon-700">
                  FSSAI Certified
                </dt>
                <dd className="text-xs text-cinnamon-400">Lab-tested purity</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-chili-500" />
              <div>
                <dt className="text-xs font-semibold text-cinnamon-700">
                  India Post
                </dt>
                <dd className="text-xs text-cinnamon-400">Tracked pan-India</dd>
              </div>
            </div>
          </dl>
        </motion.div>

        {/* Visual Showcase */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full lg:col-span-5"
        >
          <div className="relative overflow-hidden rounded-2xl border border-sand-300 bg-cream-50 p-2 shadow-warm sm:p-3 lg:shadow-warm-lg">
            <div className="relative aspect-[10/11] w-full overflow-hidden rounded-xl bg-turmeric-100/70">
              <Image
                src="/images/spices/hero-thali.svg"
                alt="Brass masala dabba platter featuring turmeric, Kashmiri chilli, garam masala, cardamom, coriander, and cumin"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>

            <div className="mt-2.5 hidden items-center justify-between gap-4 rounded-xl border border-sand-200 bg-cream-100 px-4 py-3 sm:flex">
              <div>
                <p className="font-serif text-sm font-semibold text-cinnamon-700">
                  The Everyday Masala Dabba
                </p>
                <p className="text-xs text-cinnamon-400">
                  50g &bull; 100g &bull; 250g &bull; 500g moisture-lock pouches
                </p>
              </div>
              <Badge variant="cardamom" className="shrink-0">
                Fresh Batch
              </Badge>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
