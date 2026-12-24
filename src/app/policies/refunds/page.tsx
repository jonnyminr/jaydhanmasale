import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PolicyShell } from "@/components/shared/policy-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("policies.refunds");
  return { title: t("title"), description: t("subtitle") };
}

export default async function RefundPolicyPage() {
  const t = await getTranslations("policies.refunds");

  return (
    <PolicyShell
      title={t("title")}
      subtitle={t("subtitle")}
      activePath="/policies/refunds"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          {t("s1Title")}
        </h2>
        <p>{t("s1Body")}</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          {t("s2Title")}
        </h2>
        <p>{t("s2Body")}</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          {t("s3Title")}
        </h2>
        <p>{t("s3Body")}</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-cinnamon-700">
          {t("s4Title")}
        </h2>
        <p>{t("s4Body")}</p>
      </section>
    </PolicyShell>
  );
}
