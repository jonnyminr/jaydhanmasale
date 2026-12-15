import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { PolicyShell } from "@/components/shared/policy-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.name} collects, protects, and uses customer account, shipping, and payment data.`,
};

export default async function PrivacyPolicyPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/policies/privacy");
  }

  return (
    <PolicyShell
      title="Privacy Policy"
      subtitle="Your kitchen preferences, addresses, and payment security are treated with strict confidentiality."
      activePath="/policies/privacy"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          1. Information We Collect
        </h2>
        <p>
          We collect only the details necessary to fulfill your spice orders: your account
          name, username, optional email or phone number, delivery addresses (with 6-digit
          pincode), and order history.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          2. Payment Security (Razorpay)
        </h2>
        <p>
          All online transactions are processed securely through{" "}
          <strong>Razorpay</strong> using PCI-DSS compliant encryption.{" "}
          {siteConfig.name} never stores your card numbers, CVV, UPI PINs, or net-banking
          credentials on our servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          3. Cookies &amp; Session Data
        </h2>
        <p>
          We use strictly necessary HTTP-only session cookies to keep you signed in
          (for up to 30 days) and local browser storage to preserve your personal spice
          bag items. We do not sell or rent customer data to third-party advertisers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          4. Data Sharing &amp; Fulfillment
        </h2>
        <p>
          Your name, delivery address, and phone number are shared strictly with{" "}
          {siteConfig.delivery.carrier} solely to deliver and notify you about your parcel.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          5. Contact for Privacy Requests
        </h2>
        <p>
          To request correction or deletion of your account data, write to{" "}
          {siteConfig.supportEmail}.
        </p>
      </section>
    </PolicyShell>
  );
}
