"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FadeIn } from "@/components/motion/fade-in";

interface FaqItem {
  question: string;
  answer: string;
}

export function FaqSection() {
  const t = useTranslations("faq");
  const faqs = t.raw("items") as FaqItem[];

  return (
    <section id="faq" className="py-16 md:py-24">
      <div className="container max-w-4xl">
        <FadeIn className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 text-base text-cinnamon-500">{t("subtitle")}</p>
        </FadeIn>

        <FadeIn
          delay={0.08}
          className="mt-10 rounded-2xl border border-sand-300 bg-card px-6 py-2 shadow-sm sm:px-8"
        >
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, idx) => (
              <AccordionItem key={faq.question} value={`item-${idx}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </FadeIn>
      </div>
    </section>
  );
}
