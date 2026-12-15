"use client";

import * as React from "react";
import { Mail, Send } from "lucide-react";
import { toast } from "sonner";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterSection() {
  const [email, setEmail] = React.useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Thank you for joining the Jaydhan Harvest Dispatch!");
    setEmail("");
  }

  return (
    <section className="pb-16 md:pb-24">
      <div className="container">
        <FadeIn className="overflow-hidden rounded-2xl border border-turmeric-300/70 bg-gradient-to-br from-turmeric-50 via-cream-100 to-sand-200 p-8 shadow-warm sm:p-12">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-turmeric-100 px-3 py-1 text-xs font-semibold text-cinnamon-700">
                <Mail className="h-3.5 w-3.5 text-chili-500" />
                Seasonal Harvest Notes
              </div>
              <h2 className="mt-3 font-serif text-2xl font-bold text-cinnamon-700 sm:text-3xl">
                Get Early Access to Freshly Ground Batches &amp; Heirloom Recipes
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cinnamon-500 sm:text-base">
                Be the first to know when new regional masale (from our 50+ spice library)
                are released from the mill.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-3 sm:flex-row lg:col-span-5"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <Input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 bg-cream-50"
              />
              <Button type="submit" size="lg" className="shrink-0">
                Subscribe
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
