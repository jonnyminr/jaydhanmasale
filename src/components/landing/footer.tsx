import * as React from "react";
import Link from "next/link";
import { Lock, Mail, MapPin, Phone, ShieldCheck, Truck } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { siteConfig } from "@/config/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-cinnamon-500/20 bg-cinnamon-700 text-cream-200">
      {/* Compact Mobile Footer matching mockup */}
      <div className="px-5 py-9 sm:hidden">
        <h2 className="font-serif text-2xl font-bold text-cream-100">
          {siteConfig.name}
        </h2>
        <p className="mt-1 text-xs text-cream-200/80">
          Est. {siteConfig.establishedYear} &bull; Pure Masale
        </p>
        <p className="mt-0.5 text-xs text-cream-200/80">
          FSSAI Lic. No. {siteConfig.fssaiNumber}
        </p>

        <p className="mt-4 text-xs leading-relaxed text-cream-200/80">
          {siteConfig.address.line1}, {siteConfig.address.city},{" "}
          {siteConfig.address.state} - {siteConfig.address.pincode}
          <br />
          {siteConfig.supportPhone} &bull; {siteConfig.supportEmail}
        </p>

        <nav
          aria-label="Footer policies"
          className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-medium text-cream-100"
        >
          <Link href="/policies/shipping" className="hover:text-turmeric-300">
            Shipping
          </Link>
          <span aria-hidden="true">&bull;</span>
          <Link href="/policies/refunds" className="hover:text-turmeric-300">
            Refunds
          </Link>
          <span aria-hidden="true">&bull;</span>
          <Link href="/policies/privacy" className="hover:text-turmeric-300">
            Privacy
          </Link>
          <span aria-hidden="true">&bull;</span>
          <Link href="/policies/terms" className="hover:text-turmeric-300">
            Terms
          </Link>
          <span aria-hidden="true">&bull;</span>
          <Link href="/contact" className="hover:text-turmeric-300">
            Contact
          </Link>
        </nav>

        <div className="mt-5 border-t border-cream-100/15 pt-4 text-[11px] leading-relaxed text-cream-200/70">
          <p>Secured by Razorpay &bull; UPI &bull; RuPay &bull; Cards &bull; NetBanking</p>
          <p className="mt-1">
            &copy; {year} {siteConfig.name}. All rights reserved.
          </p>
        </div>
      </div>

      {/* Tablet & Desktop Rich Footer */}
      <div className="hidden bg-spice-pattern-light sm:block">
        <div className="container py-14 md:py-16">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand & Trust */}
            <div className="lg:col-span-4">
              <BrandLogo variant="light" showTagline />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-200/80">
                {siteConfig.description}
              </p>

              <div className="mt-6 space-y-2 rounded-2xl border border-cream-100/15 bg-cinnamon-600/60 p-4 text-xs">
                <div className="flex items-center gap-2 font-semibold text-turmeric-300">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>FSSAI Lic. No. {siteConfig.fssaiNumber}</span>
                </div>
                <p className="text-cream-200/80">
                  100% pure, no added colour, no preservatives. Easy returns on damaged
                  or unsealed parcels.
                </p>
              </div>
            </div>

            {/* Shop links */}
            <div className="lg:col-span-2">
              <h3 className="font-serif text-base font-semibold text-cream-100">
                Spices
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
                <li>
                  <Link href="/shop" className="transition-colors hover:text-turmeric-300">
                    All Masale (15)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=maharashtrian-special"
                    className="transition-colors hover:text-turmeric-300"
                  >
                    Maharashtrian Special
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=non-veg-biryani"
                    className="transition-colors hover:text-turmeric-300"
                  >
                    Non-Veg &amp; Biryani
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=ground-spices"
                    className="transition-colors hover:text-turmeric-300"
                  >
                    Ground Spices
                  </Link>
                </li>
                <li>
                  <Link
                    href="/orders"
                    className="transition-colors hover:text-turmeric-300"
                  >
                    Track India Post Order
                  </Link>
                </li>
              </ul>
            </div>

            {/* Policies (required for Razorpay KYC) */}
            <div className="lg:col-span-3">
              <h3 className="font-serif text-base font-semibold text-cream-100">
                Policies &amp; Care
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
                <li>
                  <Link
                    href="/policies/shipping"
                    className="transition-colors hover:text-turmeric-300"
                  >
                    Shipping Policy (India Post)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policies/refunds"
                    className="transition-colors hover:text-turmeric-300"
                  >
                    Refund &amp; Cancellation Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policies/privacy"
                    className="transition-colors hover:text-turmeric-300"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policies/terms"
                    className="transition-colors hover:text-turmeric-300"
                  >
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="transition-colors hover:text-turmeric-300"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact & Delivery */}
            <div className="lg:col-span-3">
              <h3 className="font-serif text-base font-semibold text-cream-100">
                Reach Us
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-cream-200/80">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-turmeric-400" />
                  <span>
                    {siteConfig.address.line1}, {siteConfig.address.city},{" "}
                    {siteConfig.address.state} - {siteConfig.address.pincode}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-turmeric-400" />
                  <span>{siteConfig.supportPhone}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-turmeric-400" />
                  <span>{siteConfig.supportEmail}</span>
                </li>
                <li className="flex items-start gap-2.5 pt-1">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-turmeric-400" />
                  <span className="text-xs leading-relaxed">
                    {siteConfig.delivery.carrier} &bull;{" "}
                    {siteConfig.delivery.estimatedDays}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar with payment trust signals */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-cream-100/15 pt-6 text-xs text-cream-200/70 sm:flex-row sm:items-center">
            <p>
              &copy; {year} {siteConfig.name}. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-cream-100/20 bg-cinnamon-600/80 px-2.5 py-1 text-cream-100">
                <Lock className="h-3 w-3 text-turmeric-400" />
                Secured by Razorpay
              </span>
              <span className="rounded-lg border border-cream-100/20 bg-cinnamon-600/80 px-2.5 py-1">
                UPI &bull; RuPay &bull; Cards &bull; NetBanking
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
