import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/shared/contact-form";
import { PolicyShell } from "@/components/shared/policy-shell";
import { siteConfig } from "@/config/site";
import { getOptionalSession } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contact");
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function ContactPage() {
  const [session, t, tCommon] = await Promise.all([
    getOptionalSession(),
    getTranslations("contact"),
    getTranslations("common"),
  ]);

  return (
    <PolicyShell
      title={t("title")}
      subtitle={t("subtitle")}
      activePath="/contact"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-sand-200 bg-cream-100 p-4">
          <div className="flex items-center gap-2 font-serif text-base font-semibold text-cinnamon-700">
            <MapPin className="h-4 w-4 text-chili-500" />
            {t("addressTitle")}
          </div>
          <p className="mt-2 text-sm text-cinnamon-600">
            {tCommon("brandName")}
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
            {t("hours")}
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cardamom-600">
            <ShieldCheck className="h-4 w-4" />
            FSSAI {siteConfig.fssaiNumber}
          </div>
        </div>
      </div>

      <div className="border-t border-sand-200 pt-6">
        <h2 className="mb-4 font-serif text-xl font-semibold text-cinnamon-700">
          {t("writeTitle")}
        </h2>
        <ContactForm defaultName={session?.user?.name} />
      </div>
    </PolicyShell>
  );
}
