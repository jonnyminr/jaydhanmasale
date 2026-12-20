import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function ForbiddenPage() {
  const t = await getTranslations("errors");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-spice-pattern px-4 text-center">
      <div className="max-w-md rounded-2xl border border-chili-200 bg-card p-8 shadow-warm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-chili-50 text-chili-500">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
          {t("forbiddenCode")}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700">
          {t("forbiddenTitle")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cinnamon-500">
          {t("forbiddenDesc")}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/shop">
              <ArrowLeft className="h-4 w-4" />
              {t("goToStore")}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">{t("backHome")}</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
