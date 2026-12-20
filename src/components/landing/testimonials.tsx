import * as React from "react";
import { getTranslations } from "next-intl/server";
import { Quote, Star } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";

interface TestimonialItem {
  name: string;
  city: string;
  product: string;
  quote: string;
}

export async function TestimonialsSection() {
  const t = await getTranslations("testimonials");
  const items = t.raw("items") as TestimonialItem[];
  const lead = items[0];

  return (
    <section className="pb-10 sm:border-y sm:border-sand-300/80 sm:bg-sand-100/60 sm:py-16 md:py-24">
      <div className="container">
        {lead && (
          <figure className="rounded-2xl border border-turmeric-200/80 bg-turmeric-100/65 p-5 sm:hidden">
            <blockquote className="font-serif text-base leading-relaxed text-cinnamon-700">
              &ldquo;{lead.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-4">
              <div className="text-xs font-bold text-cinnamon-700">
                {lead.name}
              </div>
              <div className="mt-0.5 text-[11px] text-cinnamon-500">
                {lead.city.split(",")[0]} &bull; {lead.product}
              </div>
            </figcaption>
          </figure>
        )}

        <div className="hidden sm:block">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cardamom-600">
              {t("eyebrow")}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-3 text-base text-cinnamon-500">{t("subtitle")}</p>
          </FadeIn>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {items.map((item, idx) => (
              <FadeIn key={item.name} delay={idx * 0.07}>
                <figure className="flex h-full flex-col justify-between rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className="flex items-center gap-0.5 text-turmeric-500"
                        aria-label="5 out of 5 stars"
                      >
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className="h-4 w-4 fill-current"
                          />
                        ))}
                      </div>
                      <Quote
                        className="h-5 w-5 text-sand-400"
                        aria-hidden="true"
                      />
                    </div>

                    <blockquote className="mt-4 text-sm leading-relaxed text-cinnamon-600 sm:text-base">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>

                  <figcaption className="mt-6 border-t border-sand-200 pt-4">
                    <div className="font-serif text-base font-semibold text-cinnamon-700">
                      {item.name}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 text-xs text-cinnamon-400">
                      <span>{item.city}</span>
                      <span className="rounded-full bg-cream-200 px-2.5 py-0.5 font-medium text-cinnamon-600">
                        {item.product}
                      </span>
                    </div>
                  </figcaption>
                </figure>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
