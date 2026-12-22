import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Sparkles } from "lucide-react";
import { auth } from "@/auth";
import { BlendBuilderClient } from "@/components/blend/blend-builder-client";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/i18n/request";
import {
  getBlendMakingFees,
  getUserCustomBlendById,
  listActiveIngredients,
  listUserCustomBlends,
} from "@/server/services/blend-service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("builder");
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
  };
}

export default async function CreateYourMasalaPage({
  searchParams,
}: {
  searchParams: { edit?: string };
}) {
  const [session, localeRaw, t] = await Promise.all([
    auth(),
    getLocale(),
    getTranslations("builder"),
  ]);

  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/create-your-masala");
  }

  const locale = localeRaw as Locale;
  const editId =
    typeof searchParams.edit === "string" ? searchParams.edit.trim() : "";

  const [ingredients, makingFees, savedBlends, editBlend] = await Promise.all([
    listActiveIngredients(locale),
    getBlendMakingFees(),
    listUserCustomBlends(session.user.id, locale),
    editId ? getUserCustomBlendById(session.user.id, editId, locale) : null,
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />

      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-7xl">
          <div className="mb-8 rounded-2xl border border-sand-300 bg-gradient-to-br from-cream-50 via-cream-100 to-sand-200 p-6 shadow-sm sm:p-8">
            <Badge variant="turmeric" className="mb-3">
              <Sparkles className="h-3.5 w-3.5 text-chili-500" />
              {t("eyebrow")}
            </Badge>
            <h1 className="font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
              {t("title")}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cinnamon-500 sm:text-base">
              {t("subtitle")}
            </p>
          </div>

          <BlendBuilderClient
            ingredients={ingredients}
            makingFees={makingFees}
            initialSavedBlends={savedBlends}
            initialEditBlend={editBlend}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
