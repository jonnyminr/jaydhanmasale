import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, ClipboardList, Flame, Package, ShoppingBag, Users } from "lucide-react";
import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/format";
import { db } from "@/server/db";
import { LOW_STOCK_INGREDIENT_GRAM } from "@/server/services/admin-ingredient-service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [session, t] = await Promise.all([auth(), getTranslations("admin")]);

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    todayOrdersCount,
    revenueAgg,
    pendingShipmentsCount,
    lowStockIngredientsCount,
    totalIngredientsCount,
    totalCustomersCount,
  ] = await Promise.all([
    db.order.count({
      where: {
        createdAt: { gte: startOfDay },
        status: { not: "CANCELLED" },
      },
    }),
    db.order.aggregate({
      where: {
        status: { in: ["PAID", "BLENDING", "PACKED", "SHIPPED", "DELIVERED"] },
      },
      _sum: { total: true },
    }),
    db.order.count({
      where: { status: { in: ["PAID", "BLENDING", "PACKED"] } },
    }),
    db.ingredient.count({
      where: { stockGram: { lte: LOW_STOCK_INGREDIENT_GRAM } },
    }),
    db.ingredient.count(),
    db.user.count({ where: { role: "CUSTOMER" } }),
  ]);

  const totalRevenuePaise = revenueAgg._sum.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sand-300 bg-card p-6 shadow-sm sm:p-8">
        <Badge variant="turmeric">
          {t("badge", { phone: session?.user?.phone ?? "" })}
        </Badge>
        <h1 className="mt-3 font-serif text-2xl font-bold text-cinnamon-700 sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cinnamon-500">
          {t("subtitle")}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/admin/ingredients">
              <Flame className="h-4 w-4" />
              {t("navIngredients")} ({totalIngredientsCount})
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/blends">
              <ClipboardList className="h-4 w-4" />
              {t("navBlends")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-sand-300 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-cinnamon-500">
            <span>{t("kpiTodayOrders")}</span>
            <ShoppingBag className="h-4 w-4 text-chili-500" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-cinnamon-700">
            {todayOrdersCount}
          </p>
        </div>

        <div className="rounded-2xl border border-sand-300 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-cinnamon-500">
            <span>{t("kpiRevenue")}</span>
            <Package className="h-4 w-4 text-cardamom-600" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-cinnamon-700">
            {formatInr(totalRevenuePaise)}
          </p>
        </div>

        <div className="rounded-2xl border border-sand-300 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-cinnamon-500">
            <span>{t("kpiPendingShipments")}</span>
            <Package className="h-4 w-4 text-turmeric-600" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-cinnamon-700">
            {pendingShipmentsCount}
          </p>
        </div>

        <Link
          href="/admin/ingredients"
          className="rounded-2xl border border-sand-300 bg-card p-5 shadow-sm transition-colors hover:border-turmeric-400"
        >
          <div className="flex items-center justify-between text-xs font-medium text-cinnamon-500">
            <span>{t("kpiLowStock")}</span>
            <Users className="h-4 w-4 text-chili-500" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-chili-600">
            {lowStockIngredientsCount}
          </p>
          <p className="mt-1 text-xs text-cinnamon-400">
            {t("registeredCustomers", { count: totalCustomersCount })}
          </p>
        </Link>
      </div>
    </div>
  );
}
