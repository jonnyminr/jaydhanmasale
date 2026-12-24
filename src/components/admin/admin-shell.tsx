"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  ClipboardList,
  Flame,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { StoreHeader } from "@/components/shared/store-header";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  phone?: string | null;
  children: React.ReactNode;
}

export function AdminShell({ phone, children }: AdminShellProps) {
  const pathname = usePathname();
  const t = useTranslations("admin");

  const links = [
    { href: "/admin", label: t("navDashboard"), icon: LayoutDashboard },
    {
      href: "/admin/ingredients",
      label: t("navIngredients"),
      icon: Flame,
    },
    {
      href: "/admin/blends",
      label: t("navBlends"),
      icon: ClipboardList,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-cream-100">
      <StoreHeader />

      <div className="container flex-1 py-6 md:py-8">
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Desktop Sidebar */}
          <aside className="no-print hidden rounded-2xl border border-sand-300 bg-card p-4 shadow-sm lg:col-span-3 lg:block xl:col-span-2">
            <div className="mb-4 flex items-center gap-2 border-b border-sand-200 pb-3 text-xs font-semibold text-cardamom-600">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {t("badge", { phone: phone ?? "" })}
              </span>
            </div>

            <nav aria-label="Admin navigation" className="space-y-1">
              {links.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-cinnamon-700 text-cream-100 shadow-sm"
                        : "text-cinnamon-700 hover:bg-sand-100"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 border-t border-sand-200 pt-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-xs font-semibold text-cinnamon-500 transition-colors hover:text-chili-500"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t("backToStore")}
              </Link>
            </div>
          </aside>

          {/* Mobile / Tablet Admin Nav Strip */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sand-300 bg-card p-3 shadow-sm lg:hidden">
            <nav
              aria-label="Mobile admin navigation"
              className="flex flex-wrap items-center gap-1.5"
            >
              {links.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors",
                      active
                        ? "bg-cinnamon-700 text-cream-100"
                        : "bg-cream-100 text-cinnamon-700 hover:bg-sand-200"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/shop"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cinnamon-500 hover:text-chili-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t("backToStore")}
            </Link>
          </div>

          <main className="min-w-0 lg:col-span-9 xl:col-span-10">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
