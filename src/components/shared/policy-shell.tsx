import * as React from "react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { cn } from "@/lib/utils";

interface PolicyShellProps {
  title: string;
  subtitle: string;
  activePath: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export async function PolicyShell({
  title,
  subtitle,
  activePath,
  lastUpdated,
  children,
}: PolicyShellProps) {
  const t = await getTranslations("policies");

  const policyNav = [
    { label: t("nav.shipping"), href: "/policies/shipping" },
    { label: t("nav.refunds"), href: "/policies/refunds" },
    { label: t("nav.privacy"), href: "/policies/privacy" },
    { label: t("nav.terms"), href: "/policies/terms" },
    { label: t("nav.contact"), href: "/contact" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />

      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-5xl">
          <Link
            href="/shop"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-cinnamon-500 hover:text-chili-500"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("backToShop")}
          </Link>

          <div className="grid gap-8 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-sand-300 bg-card p-4 shadow-sm">
                <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-cinnamon-400">
                  {t("sidebarHeading")}
                </p>
                <nav aria-label={t("sidebarHeading")} className="flex flex-col gap-1">
                  {policyNav.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        activePath === item.href
                          ? "bg-chili-500 text-cream-50"
                          : "text-cinnamon-700 hover:bg-sand-100"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </aside>

            <article className="rounded-2xl border border-sand-300 bg-card p-6 shadow-sm sm:p-10 lg:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-chili-500">
                {t("lastUpdated", { date: lastUpdated ?? t("defaultDate") })}
              </p>
              <h1 className="mt-2 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-cinnamon-500 sm:text-base">
                {subtitle}
              </p>

              <div className="mt-8 space-y-6 border-t border-sand-200 pt-6 text-sm leading-relaxed text-cinnamon-600 sm:text-base">
                {children}
              </div>
            </article>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
