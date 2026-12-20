import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { StoreHeader } from "@/components/shared/store-header";
import { Badge } from "@/components/ui/badge";

export default async function AdminDashboardPage() {
  const [session, t] = await Promise.all([
    auth(),
    getTranslations("admin"),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="container flex-1 py-12">
        <div className="rounded-2xl border border-sand-300 bg-card p-8 shadow-sm">
          <Badge variant="turmeric">
            {t("badge", { phone: session?.user?.phone ?? "" })}
          </Badge>
          <h1 className="mt-3 font-serif text-3xl font-bold text-cinnamon-700">
            {t("title")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cinnamon-500">
            {t("subtitle")}
          </p>
        </div>
      </main>
    </div>
  );
}
