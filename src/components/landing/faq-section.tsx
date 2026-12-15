"use client";

import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FadeIn } from "@/components/motion/fade-in";
import { siteConfig } from "@/config/site";

export function FaqSection() {
  return (
    <section id="faq" className="py-16 md:py-24">
      <div className="container max-w-4xl">
        <FadeIn className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
            Good to Know
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-base text-cinnamon-500">
            Everything about freshness, pack sizes, India Post delivery, and purity.
          </p>
        </FadeIn>

        <FadeIn delay={0.08} className="mt-10 rounded-2xl border border-sand-300 bg-card px-6 py-2 shadow-sm sm:px-8">
          <Accordion type="single" collapsible className="w-full">
            {siteConfig.faqs.map((faq, idx) => (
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
