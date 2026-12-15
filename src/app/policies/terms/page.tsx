import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { PolicyShell } from "@/components/shared/policy-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms of service governing purchases from ${siteConfig.name}.`,
};

export default async function TermsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/policies/terms");
  }

  return (
    <PolicyShell
      title="Terms & Conditions"
      subtitle={`Please read these terms carefully before placing an order with ${siteConfig.name}.`}
      activePath="/policies/terms"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          1. Storefront &amp; Products
        </h2>
        <p>
          {siteConfig.name} operates under FSSAI License No.{" "}
          <strong>{siteConfig.fssaiNumber}</strong>. All spices are natural agricultural
          products; slight seasonal variations in aroma or shade are natural hallmarks of
          unbleached, dye-free harvests.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          2. Pricing &amp; Availability
        </h2>
        <p>
          All prices are listed in Indian Rupees (INR) and are inclusive of applicable
          taxes. Orders are confirmed only upon successful payment verification through
          Razorpay. If an item goes out of stock unexpectedly during transaction
          processing, a full refund is automatically initiated.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          3. Account Security
        </h2>
        <p>
          Customers are responsible for maintaining the confidentiality of their login
          credentials and for verifying shipping addresses prior to payment.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          4. Governing Law &amp; Jurisdiction
        </h2>
        <p>
          These terms are governed by the laws of India, with exclusive jurisdiction in
          the courts of {siteConfig.address.city}, {siteConfig.address.state}.
        </p>
      </section>
    </PolicyShell>
  );
}
