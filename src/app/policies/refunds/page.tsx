import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { PolicyShell } from "@/components/shared/policy-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: `Order cancellations, damaged parcel replacements, and Razorpay refund timelines for ${siteConfig.name}.`,
};

export default async function RefundPolicyPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/policies/refunds");
  }

  return (
    <PolicyShell
      title="Refund & Cancellation Policy"
      subtitle="Clear, fair terms for pre-dispatch cancellations and transit-damaged spice packs."
      activePath="/policies/refunds"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          1. Order Cancellations
        </h2>
        <p>
          You may request an order cancellation before it is packed or handed over to
          India Post (typically within 12 hours of placing the order) by emailing{" "}
          {siteConfig.supportEmail} or calling {siteConfig.supportPhone} with your order
          number. Once shipped, orders cannot be cancelled in transit.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          2. Returns &amp; Replacements for Food Items
        </h2>
        <p>
          Because our masale are perishable food products sealed for hygiene and safety,
          opened pouches cannot be returned. However, we offer a{" "}
          <strong>100% free replacement or full refund</strong> if:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>You receive a wrong item or weight pack.</li>
          <li>The outer parcel or inner pouch seal arrived torn, punctured, or damp.</li>
          <li>An item in your confirmed order was out of stock at dispatch.</li>
        </ul>
        <p>
          Please share clear photos of the shipping label and pouch within{" "}
          <strong>48 hours of delivery</strong> at {siteConfig.supportEmail}.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          3. Refund Processing Timeline
        </h2>
        <p>
          Approved refunds are initiated immediately to your original payment method via{" "}
          <strong>Razorpay</strong> (UPI, Card, or NetBanking). Depending on your bank or
          card issuer, funds reflect within <strong>5–7 business days</strong>.
        </p>
      </section>
    </PolicyShell>
  );
}
