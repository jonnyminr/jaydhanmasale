"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Menu, Package, ShieldCheck, ShoppingBag, Store, User, X } from "lucide-react";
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
  const bindUser = useCartStore((s) => s.bindUser);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const items = useActiveCartItems();
  const isLoggedIn = status === "authenticated" && Boolean(session?.user);
  const [mobileOpen, setMobileOpen] = React.useState(false);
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
    { label: "Shop Masale", href: "/shop", icon: Store },
    { label: "My Orders", href: "/orders", icon: Package },
    ...(session?.user?.role === "ADMIN"
      ? [{ label: "Admin", href: "/admin", icon: ShieldCheck }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sand-300 bg-cream-100/95 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-4 md:h-20">
        <Link href="/" className="shrink-0" aria-label="Go to Jaydhan Masale home page">
          <BrandLogo showTagline />
        </Link>

        <nav aria-label="Store navigation" className="hidden items-center gap-6 md:flex">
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
                    ? "bg-sand-200 text-chili-600 font-semibold"
                    : "text-cinnamon-700 hover:bg-sand-100 hover:text-chili-500"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open shopping bag (${itemCount} items)`}
            className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-sand-300 bg-cream-50 px-3 text-sm font-medium text-cinnamon-700 shadow-sm transition-colors hover:bg-sand-100"
          >
            <ShoppingBag className="h-4 w-4 text-chili-500" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className={cn(
                "inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-bold",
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
              onClick={() => openModal()}
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Log in</span>
            </Button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-300 bg-cream-50 text-cinnamon-700 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-sand-300 bg-cream-50 px-4 py-3 shadow-warm md:hidden">
          <nav aria-label="Mobile store navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-cinnamon-700 hover:bg-sand-100"
                >
                  <Icon className="h-4 w-4 text-chili-500" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/cart"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-cinnamon-700 hover:bg-sand-100"
            >
              <span className="inline-flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-chili-500" />
                Spice Bag
              </span>
              <span className="rounded-full bg-chili-500 px-2 py-0.5 text-xs font-bold text-cream-50">
                {itemCount}
              </span>
            </Link>
          </nav>
        </div>
      )}
      <CartDrawer />
    </header>
  );
}
