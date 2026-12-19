import * as React from "react";
import Link from "next/link";
import { ArrowRight, Flame, Leaf, Scale } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const MOBILE_PILLARS = [
  {
    num: "1",
    title: "Single-harvest sourcing",
    text: "Every batch tracks back to one harvest.",
  },
  {
    num: "2",
    title: "Cold-milled precision",
    text: "Low-temperature stone grinding keeps the oils.",
  },
  {
    num: "3",
    title: "Honest kitchen sizes",
    text: "50g to 500g nitrogen-flushed zip pouches.",
  },
];

export function BrandStorySection() {
  return (
    <section id="story" className="sm:py-16 md:py-24">
      {/* Mobile full-bleed dark cinnamon block matching mockup */}
      <div className="bg-cinnamon-700 px-5 py-10 text-cream-100 sm:hidden">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-turmeric-400">
          Our Heritage Since {siteConfig.establishedYear}
        </p>
        <h2 className="mt-2 font-serif text-[1.65rem] font-bold leading-snug text-cream-100">
          Great spices should smell like a kitchen, not a warehouse.
        </h2>

        <ol className="mt-6 space-y-4">
          {MOBILE_PILLARS.map((item) => (
            <li key={item.num} className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-turmeric-500 text-xs font-bold text-cinnamon-700">
                {item.num}
              </span>
              <div>
                <h3 className="font-sans text-sm font-bold text-cream-100">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-cream-200/80">
                  {item.text}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <Link
          href="/shop"
          className="mt-6 inline-block text-sm font-semibold text-turmeric-400 underline underline-offset-4"
        >
          Explore our craft
        </Link>
      </div>

      {/* Desktop & Tablet rounded showcase */}
      <div className="container hidden sm:block">
        <div className="overflow-hidden rounded-2xl border border-cinnamon-500/20 bg-cinnamon-700 text-cream-100 shadow-warm-lg">
          <div className="grid items-center gap-8 bg-spice-pattern-light p-10 lg:grid-cols-12 lg:p-16">
            <FadeIn className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-turmeric-400">
                Our Heritage Since {siteConfig.establishedYear}
              </p>
              <h2 className="mt-3 font-serif text-3xl font-bold leading-snug text-cream-100 sm:text-4xl">
                Great Spices Should Smell Like a Kitchen, Not a Warehouse.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-cream-200/90">
                Most commercial spice packets lose over half their aromatic essential oils
                to high-heat industrial pulverisers and months in transit. At{" "}
                {siteConfig.name}, we source single-harvest lots directly from growers in
                Meghalaya, Kerala, Unjha, and Sangli.
              </p>
              <p className="mt-4 text-base leading-relaxed text-cream-200/90">
                Each week, our master blenders slow-roast whole spices in heavy iron
                kadhais and stone-mill them at low RPMs—keeping the kitchen warm, the
                grind cool, and every pouch brimming with natural flavour.
              </p>

              <div className="mt-8">
                <Button asChild variant="turmeric" size="lg">
                  <Link href="/shop">
                    Explore Our Craft
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </FadeIn>

            <FadeIn delay={0.1} className="grid gap-4 lg:col-span-5">
              <div className="rounded-2xl border border-cream-100/15 bg-cinnamon-600/70 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-turmeric-500/20 text-turmeric-400">
                    <Leaf className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-cream-100">
                      Single-Harvest Sourcing
                    </h3>
                    <p className="text-sm text-cream-200/80">
                      No mixed-year leftovers; every batch tracks back to one harvest.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-cream-100/15 bg-cinnamon-600/70 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-chili-400/20 text-chili-300">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-cream-100">
                      Cold-Milled Precision
                    </h3>
                    <p className="text-sm text-cream-200/80">
                      Low-temperature stone grinding preserves volatile oils and natural colour.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-cream-100/15 bg-cinnamon-600/70 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cardamom-400/25 text-cardamom-200">
                    <Scale className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-cream-100">
                      Honest Kitchen Sizes
                    </h3>
                    <p className="text-sm text-cream-200/80">
                      50g, 100g, 250g &amp; 500g nitrogen-flushed zip pouches for peak aroma.
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}
