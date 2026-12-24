import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdminIngredientsClient } from "@/components/admin/admin-ingredients-client";
import { listAdminIngredients } from "@/server/services/admin-ingredient-service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.ingredients");
  return { title: t("title"), description: t("subtitle") };
}

export default async function AdminIngredientsPage() {
  const ingredients = await listAdminIngredients();
  return <AdminIngredientsClient initialIngredients={ingredients} />;
}
