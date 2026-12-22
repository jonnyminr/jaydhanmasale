"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Package, ShieldCheck, ShoppingBag, Sparkles, Store, User } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuthModal } from "@/components/auth/auth-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { BrandLogo } from "@/components/shared/brand-logo";
import { UserMenu } from "@/components/shared/user-menu";
import { Button } from "@/components/ui/button";
import { useActiveCartItems, useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";

export function StoreHeader() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { openModal } = useAuthModal();
  const tNav = useTranslations("nav");
  const bindUser = useCartStore((s) => s.bindUser);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const items = useActiveCartItems();
  const isLoggedIn = status === "authenticated" && Boolean(session?.user);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    bindUser(session?.user?.id);
  }, [session?.user?.id, bindUser]);

  const itemCount = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const navItems = [
    { label: tNav("shopMasale"), href: "/shop", icon: Store },
    { label: tNav("createMasala"), href: "/create-your-masala", icon: Sparkles },
    { label: tNav("orders"), href: "/orders", icon: Package },
    ...(session?.user?.role === "ADMIN"
      ? [{ label: tNav("admin"), href: "/admin", icon: ShieldCheck }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sand-300 bg-cream-100">
      {/* Slim Language & Delivery Utility Strip */}
      <div className="bg-cinnamon-700 px-3 py-1 text-[11px] font-medium text-cream-100">
        <div className="container flex items-center justify-center gap-3 px-0 sm:justify-between sm:px-4">
          <span className="hidden truncate sm:inline">{tNav("announcement")}</span>
          <LanguageSwitcher variant="dark" compact />
        </div>
      </div>

      <div className="container grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-2 md:flex md:h-20 md:justify-between md:gap-4">
        <div aria-hidden="true" className="md:hidden" />

        <Link
          href="/"
          className="min-w-0 shrink-0 justify-self-center md:justify-self-auto"
          aria-label="Jaydhan Masale"
        >
          <BrandLogo showTagline />
        </Link>

        <nav
          aria-label="Store navigation"
          className="hidden items-center gap-4 md:flex lg:gap-6"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sand-200 font-semibold text-chili-600"
                    : "text-cinnamon-700 hover:bg-sand-100 hover:text-chili-500"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center justify-self-end gap-2 sm:gap-3 md:justify-self-auto">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`${tNav("spiceBag")} (${itemCount})`}
            className="relative inline-flex h-9 items-center gap-1.5 rounded-xl border border-sand-300 bg-cream-50 px-2.5 text-xs font-medium text-cinnamon-700 shadow-sm transition-colors hover:bg-sand-100 sm:h-10 sm:gap-2 sm:px-3 sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4 text-chili-500" />
            <span className="hidden sm:inline">{tNav("bag")}</span>
            <span
              className={cn(
                "inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold sm:text-xs",
                itemCount > 0
                  ? "bg-chili-500 text-cream-50"
                  : "bg-sand-200 text-cinnamon-600"
              )}
            >
              {itemCount}
            </span>
          </button>

          {isLoggedIn ? (
            <UserMenu />
          ) : (
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-label={tNav("login")}
              onClick={() => openModal()}
              className="h-9 w-9 px-0 sm:h-10 sm:w-auto sm:px-3.5"
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">{tNav("login")}</span>
            </Button>
          )}
        </div>
      </div>

      <CartDrawer />
    </header>
  );
}
