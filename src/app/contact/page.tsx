import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { ContactForm } from "@/components/shared/contact-form";
import { PolicyShell } from "@/components/shared/policy-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Reach ${siteConfig.name} for order support, India Post parcel queries, or wholesale spice inquiries.`,
};

export default async function ContactPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/contact");
  }

  return (
    <PolicyShell
      title="Contact Us"
      subtitle="Questions about batch freshness, bulk pantry orders, or India Post tracking? Reach our spice mill directly."
      activePath="/contact"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-sand-200 bg-cream-100 p-4">
          <div className="flex items-center gap-2 font-serif text-base font-semibold text-cinnamon-700">
            <MapPin className="h-4 w-4 text-chili-500" />
            Mill &amp; Dispatch Address
          </div>
          <p className="mt-2 text-sm text-cinnamon-600">
            {siteConfig.name}
            <br />
            {siteConfig.address.line1}
            <br />
            {siteConfig.address.city}, {siteConfig.address.state} -{" "}
            {siteConfig.address.pincode}
          </p>
        </div>

        <div className="space-y-2.5 rounded-xl border border-sand-200 bg-cream-100 p-4 text-sm">
          <div className="flex items-center gap-2 font-medium text-cinnamon-700">
            <Phone className="h-4 w-4 text-chili-500" />
            {siteConfig.supportPhone}
          </div>
          <div className="flex items-center gap-2 font-medium text-cinnamon-700">
            <Mail className="h-4 w-4 text-chili-500" />
            {siteConfig.supportEmail}
          </div>
          <div className="flex items-center gap-2 text-cinnamon-500">
            <Clock className="h-4 w-4 text-turmeric-600" />
            Mon–Sat, 9:30 AM – 6:30 PM IST
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cardamom-600">
            <ShieldCheck className="h-4 w-4" />
            FSSAI Lic. No. {siteConfig.fssaiNumber}
          </div>
        </div>
      </div>

      <div className="border-t border-sand-200 pt-6">
        <h2 className="mb-4 font-serif text-xl font-semibold text-cinnamon-700">
          Write to Us
        </h2>
        <ContactForm defaultName={session.user.name} />
      </div>
    </PolicyShell>
  );
}
