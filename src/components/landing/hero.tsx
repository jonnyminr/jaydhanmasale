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
    <section className="relative overflow-hidden bg-spice-pattern pb-16 pt-8 md:pb-24 md:pt-12">
      {/* Subtle warm radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-turmeric-400/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[360px] w-[360px] rounded-full bg-chili-500/10 blur-3xl"
      />

      <div className="container relative grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left copy */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-start lg:col-span-7"
        >
          <Badge variant="turmeric" className="mb-5 px-3.5 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-chili-500" />
            Freshly Ground Batch &bull; {siteConfig.originCity} Harvest
          </Badge>

          <h1 className="font-serif text-4xl font-bold leading-[1.12] text-cinnamon-700 sm:text-5xl lg:text-6xl">
            Honest Indian Masale,{" "}
            <span className="text-chili-500">Stone-Ground</span> for Real Aroma.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-cinnamon-500 sm:text-lg">
            {siteConfig.description} Pick your kitchen pack from 50g to 500g—roasted in
            cast iron, cold-milled to lock in volatile oils, and sealed fresh for
            India Post delivery.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Button asChild size="lg" data-auth-gate="true" className="w-full sm:w-auto">
              <Link href="/shop">
                Shop masale
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              data-auth-gate="true"
              className="w-full border-cinnamon-300 bg-cream-50/70 sm:w-auto"
            >
              <Link href="#featured">Explore 18 Launch Spices</Link>
            </Button>
          </div>

          {/* Trust bar */}
          <dl className="mt-10 grid w-full grid-cols-2 gap-4 border-t border-sand-300 pt-6 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cardamom-500" />
              <div>
                <dt className="text-xs font-semibold text-cinnamon-700">100% Pure</dt>
                <dd className="text-xs text-cinnamon-400">Zero fillers or dye</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Award className="mt-0.5 h-5 w-5 shrink-0 text-turmeric-600" />
              <div>
                <dt className="text-xs font-semibold text-cinnamon-700">FSSAI Certified</dt>
                <dd className="text-xs text-cinnamon-400">Lab-tested purity</dd>
              </div>
            </div>
            <div className="col-span-2 flex items-start gap-2.5 sm:col-span-1">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-chili-500" />
              <div>
                <dt className="text-xs font-semibold text-cinnamon-700">India Post</dt>
                <dd className="text-xs text-cinnamon-400">Tracked pan-India</dd>
              </div>
            </div>
          </dl>
        </motion.div>

        {/* Right visual showcase */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"
        >
          <div className="relative overflow-hidden rounded-2xl border border-sand-300 bg-cream-50 p-3 shadow-warm-lg">
            <div className="relative aspect-[10/11] w-full overflow-hidden rounded-xl bg-sand-100">
              <Image
                src="/images/spices/hero-thali.svg"
                alt="Brass masala dabba platter featuring turmeric, Kashmiri chilli, garam masala, cardamom, coriander, and cumin"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>

            {/* Floating tasting note card */}
            <div className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-sand-200 bg-cream-100 px-4 py-3">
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
