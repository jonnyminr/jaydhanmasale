import * as React from "react";
import { getTranslations } from "next-intl/server";
import { Award, CheckCircle2, PackageCheck, Sprout } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";

export async function WhyUsSection() {
  const t = await getTranslations("whyUs");

  const pillars = [
    {
      icon: Sprout,
      key: "sourced" as const,
      colorClass: "bg-cardamom-50 text-cardamom-600 border-cardamom-200",
    },
    {
      icon: CheckCircle2,
      key: "fresh" as const,
      colorClass: "bg-turmeric-50 text-turmeric-700 border-turmeric-200",
    },
    {
      icon: Award,
      key: "fssai" as const,
      colorClass: "bg-chili-50 text-chili-600 border-chili-200",
    },
    {
      icon: PackageCheck,
      key: "packed" as const,
      colorClass: "bg-sand-100 text-cinnamon-700 border-sand-300",
    },
  ];

  return (
    <section id="why-us" className="py-10 sm:py-16 md:py-24">
      <div className="container">
        <FadeIn className="max-w-2xl sm:mx-auto sm:text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-chili-500 sm:text-xs">
            {t("eyebrow")}
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-bold leading-snug text-cinnamon-700 sm:mt-2 sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 hidden text-base text-cinnamon-500 sm:block">
            {t("subtitle")}
          </p>
        </FadeIn>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:grid-cols-4">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <FadeIn key={item.key} delay={idx * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border border-sand-300 bg-card p-4 shadow-sm sm:p-6">
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border sm:h-12 sm:w-12 ${item.colorClass}`}
                  >
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-serif text-base font-bold leading-snug text-cinnamon-700 sm:mt-5 sm:text-xl sm:font-semibold">
                    {t(`pillars.${item.key}.title`)}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-cinnamon-500 sm:hidden">
                    {t(`pillars.${item.key}.mobileDesc`)}
                  </p>
                  <p className="mt-2 hidden text-sm leading-relaxed text-cinnamon-500 sm:block">
                    {t(`pillars.${item.key}.description`)}
                  </p>
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
