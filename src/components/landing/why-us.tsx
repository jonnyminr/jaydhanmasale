import * as React from "react";
import { Award, CheckCircle2, PackageCheck, Sprout } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";

const pillars = [
  {
    icon: Sprout,
    title: "Sourced directly",
    mobileDesc: "Heritage farms in Lakadong, Pampore, Idukki, Unjha & Sangli.",
    description:
      "We partner with heritage spice farms across Lakadong, Pampore, Idukki, Unjha, and Sangli—cutting out middlemen so harvests stay traceable.",
    colorClass: "bg-cardamom-50 text-cardamom-600 border-cardamom-200",
  },
  {
    icon: CheckCircle2,
    title: "Freshly ground",
    mobileDesc: "Weekly micro-batch roasting and cold stone-grinding.",
    description:
      "Micro-batch roasting and cold stone-grinding every week ensure vibrant colour, rich natural oil retention, and unmistakable kitchen aroma.",
    colorClass: "bg-turmeric-50 text-turmeric-700 border-turmeric-200",
  },
  {
    icon: Award,
    title: "FSSAI certified",
    mobileDesc: "Lab-screened lots. No fillers or artificial dyes.",
    description:
      "Every lot is lab-screened for moisture, pesticide residue, and natural curcumin/piperine levels. 100% pure spices—zero fillers or artificial dyes.",
    colorClass: "bg-chili-50 text-chili-600 border-chili-200",
  },
  {
    icon: PackageCheck,
    title: "Packed hygienically",
    mobileDesc: "Kraft zip pouches, tracked India Post parcels.",
    description:
      "Sealed in food-grade, light-blocking kraft zip pouches inside cushioned parcels and dispatched via India Post with end-to-end tracking.",
    colorClass: "bg-sand-100 text-cinnamon-700 border-sand-300",
  },
];

export function WhyUsSection() {
  return (
    <section id="why-us" className="py-10 sm:py-16 md:py-24">
      <div className="container">
        <FadeIn className="max-w-2xl sm:mx-auto sm:text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-chili-500 sm:text-xs">
            The Jaydhan Standard
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-bold leading-snug text-cinnamon-700 sm:mt-2 sm:text-4xl">
            Why Indian home cooks trust our masale
          </h2>
          <p className="mt-3 hidden text-base text-cinnamon-500 sm:block">
            Every pouch carries four non-negotiable promises—from the farm gate to your
            tadka pan.
          </p>
        </FadeIn>

        {/* 2x2 compact grid on mobile, 4-column desktop grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:grid-cols-4">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <FadeIn key={item.title} delay={idx * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border border-sand-300 bg-card p-4 shadow-sm sm:p-6">
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border sm:h-12 sm:w-12 ${item.colorClass}`}
                  >
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-serif text-base font-bold leading-snug text-cinnamon-700 sm:mt-5 sm:text-xl sm:font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-cinnamon-500 sm:hidden">
                    {item.mobileDesc}
                  </p>
                  <p className="mt-2 hidden text-sm leading-relaxed text-cinnamon-500 sm:block">
                    {item.description}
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
