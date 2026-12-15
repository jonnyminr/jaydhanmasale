import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { PolicyShell } from "@/components/shared/policy-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: `India Post dispatch timelines, weight-slab shipping rates, and parcel tracking for ${siteConfig.name}.`,
};

export default async function ShippingPolicyPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/policies/shipping");
  }

  return (
    <PolicyShell
      title="Shipping Policy"
      subtitle="Pan-India delivery through India Post Speed Post and Registered Parcel."
      activePath="/policies/shipping"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          1. Dispatch &amp; Processing Timeline
        </h2>
        <p>
          All orders placed with {siteConfig.name} are freshly packed in tamper-evident
          parcels and handed over to {siteConfig.delivery.carrier} within 24–48 business
          hours (excluding Sundays and public postal holidays).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          2. Shipping Charges by Parcel Weight
        </h2>
        <p>
          Orders with a product subtotal of <strong>Rs. 999 or above</strong> qualify for{" "}
          <strong>free pan-India shipping</strong>. For orders below Rs. 999, shipping is
          calculated transparently by total spice weight:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Up to 500g total spice weight: Rs. 55</li>
          <li>Each additional 500g slab (or part thereof): +Rs. 25</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          3. Estimated Delivery Windows
        </h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Maharashtra &amp; West India: 2–4 business days</li>
          <li>Metro cities (Delhi NCR, Bengaluru, Chennai, Hyderabad, Kolkata): 3–5 business days</li>
          <li>Rest of India, North-East, &amp; Island PIN codes: 5–8 business days</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          4. Tracking Your India Post Parcel
        </h2>
        <p>
          Once dispatched, your unique 13-character India Post consignment number is
          posted directly on your order detail page inside <strong>My Orders</strong>,
          along with a direct tracking link to India Post.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          5. Incorrect Address or Undelivered Parcels
        </h2>
        <p>
          Please double-check your 6-digit pincode and 10-digit mobile number at checkout.
          If a parcel is returned due to an incomplete address or repeated unavailability,
          our team will contact you at {siteConfig.supportEmail} or{" "}
          {siteConfig.supportPhone} to arrange re-dispatch.
        </p>
      </section>
    </PolicyShell>
  );
}
