import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdminBlendsClient } from "@/components/admin/admin-blends-client";
import {
  getStoreLabelConfig,
  listAdminBlendOrders,
} from "@/server/services/admin-blend-service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.blends");
  return { title: t("title"), description: t("subtitle") };
}

export default async function AdminBlendsPage() {
  const [orders, storeConfig] = await Promise.all([
    listAdminBlendOrders(),
    getStoreLabelConfig(),
  ]);

  return (
    <AdminBlendsClient initialOrders={orders} storeConfig={storeConfig} />
  );
}
