import * as React from "react";
import { Award, CheckCircle2, PackageCheck, Sprout } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";

const pillars = [
  {
    icon: Sprout,
    title: "Sourced Directly",
    description:
      "We partner with heritage spice farms across Lakadong, Pampore, Idukki, Unjha, and Sangli—cutting out middlemen so harvests stay traceable.",
    colorClass: "bg-cardamom-50 text-cardamom-600 border-cardamom-200",
  },
  {
    icon: CheckCircle2,
    title: "Freshly Ground",
    description:
      "Micro-batch roasting and cold stone-grinding every week ensure vibrant colour, rich natural oil retention, and unmistakable kitchen aroma.",
    colorClass: "bg-turmeric-50 text-turmeric-700 border-turmeric-200",
  },
  {
    icon: Award,
    title: "FSSAI Certified",
    description:
      "Every lot is lab-screened for moisture, pesticide residue, and natural curcumin/piperine levels. 100% pure spices—zero fillers or artificial dyes.",
    colorClass: "bg-chili-50 text-chili-600 border-chili-200",
  },
  {
    icon: PackageCheck,
    title: "Packed Hygienically",
    description:
      "Sealed in food-grade, light-blocking kraft zip pouches inside cushioned parcels and dispatched via India Post with end-to-end tracking.",
    colorClass: "bg-sand-100 text-cinnamon-700 border-sand-300",
  },
];

export function WhyUsSection() {
  return (
    <section id="why-us" className="py-16 md:py-24">
      <div className="container">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
            The Jaydhan Standard
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
            Why Indian Home Cooks Trust Our Masale
          </h2>
          <p className="mt-3 text-base text-cinnamon-500">
            Every pouch carries four non-negotiable promises—from the farm gate to your
            tadka pan.
          </p>
        </FadeIn>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <FadeIn key={item.title} delay={idx * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
                  <div
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${item.colorClass}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-semibold text-cinnamon-700">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cinnamon-500">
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
