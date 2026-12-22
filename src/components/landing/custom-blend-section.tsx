import * as React from "react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, CheckCircle2, Flame, Scale, Sparkles } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export async function CustomBlendSection() {
  const t = await getTranslations("customBlendBanner");

  return (
    <section
      id="custom-blend"
      className="border-t border-sand-300/70 bg-gradient-to-br from-cream-50 via-cream-100 to-turmeric-50/70 py-10 sm:py-16 md:py-20"
    >
      <div className="container">
        <FadeIn>
          <div className="overflow-hidden rounded-3xl border border-sand-300 bg-card p-5 shadow-warm sm:p-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-10">
            <div className="lg:col-span-7">
              <Badge variant="turmeric" className="mb-3 px-3 py-1 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-chili-500" />
                {t("eyebrow")}
              </Badge>

              <h2 className="font-serif text-2xl font-bold text-cinnamon-700 sm:text-3xl lg:text-4xl">
                {t("title")}
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-cinnamon-500 sm:text-base">
                {t("subtitle")}
              </p>

              <ul className="mt-5 grid gap-2.5 text-xs font-medium text-cinnamon-700 sm:grid-cols-3 sm:text-sm">
                <li className="flex items-center gap-2 rounded-xl border border-sand-200 bg-cream-50 px-3 py-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cardamom-500" />
                  <span>{t("feature1")}</span>
                </li>
                <li className="flex items-center gap-2 rounded-xl border border-sand-200 bg-cream-50 px-3 py-2">
                  <Scale className="h-4 w-4 shrink-0 text-turmeric-600" />
                  <span>{t("feature2")}</span>
                </li>
                <li className="flex items-center gap-2 rounded-xl border border-sand-200 bg-cream-50 px-3 py-2">
                  <Flame className="h-4 w-4 shrink-0 text-chili-500" />
                  <span>{t("feature3")}</span>
                </li>
              </ul>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link href="/create-your-masala">
                    <Sparkles className="h-4 w-4" />
                    {t("cta")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <Link href="/shop">{t("secondaryCta")}</Link>
                </Button>
              </div>
            </div>

            <div className="mt-6 lg:col-span-5 lg:mt-0">
              <div className="rounded-2xl border border-sand-300 bg-gradient-to-br from-cream-100 to-sand-100 p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2 border-b border-sand-300/80 pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-chili-500">
                      {t("previewPack")}
                    </p>
                    <p className="font-serif text-lg font-bold text-cinnamon-700">
                      {t("previewTitle")}
                    </p>
                  </div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-turmeric-100 text-chili-500">
                    <Sparkles className="h-5 w-5" />
                  </span>
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-xl bg-card px-3 py-2 text-cinnamon-700">
                    <span className="font-medium">{t("previewMix")}</span>
                    <span className="font-mono font-semibold text-chili-600">
                      100g
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                    <span className="h-2 rounded-full bg-turmeric-500" />
                    <span className="h-2 rounded-full bg-chili-500" />
                    <span className="h-2 rounded-full bg-cinnamon-500" />
                    <span className="h-2 rounded-full bg-cardamom-500" />
                  </div>
                  <p className="pt-1 text-center font-medium text-cinnamon-500">
                    {t("previewHeat")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
