"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { useAuthModal } from "@/components/auth/auth-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { BrandLogo } from "@/components/shared/brand-logo";
import { UserMenu } from "@/components/shared/user-menu";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useActiveCartItems, useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";

export function LandingNavbar() {
  const { data: session, status } = useSession();
  const { openModal } = useAuthModal();
  const bindUser = useCartStore((s) => s.bindUser);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const cartItems = useActiveCartItems();

  const isLoggedIn = status === "authenticated" && Boolean(session?.user);
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    bindUser(session?.user?.id);
  }, [session?.user?.id, bindUser]);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const itemCount = mounted
    ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled
          ? "border-b border-sand-300/80 bg-cream-100/95 shadow-sm backdrop-blur-md"
          : "border-b border-sand-200/60 bg-cream-100/90 backdrop-blur-sm lg:border-transparent lg:bg-transparent"
      )}
    >
      {/* Top announcement strip */}
      <div className="bg-cinnamon-700 px-4 py-1.5 text-center text-[11px] font-medium text-cream-100 sm:text-xs">
        <span className="sm:hidden">
          Free India Post delivery on orders above Rs. 999
        </span>
        <span className="hidden sm:inline">
          Free India Post delivery on orders above Rs. 999 &bull; 100% pure, stone-ground masale
        </span>
      </div>

      {/* Mobile Header (< lg): Hamburger left, centered Brand title, Search & Cart right */}
      <div className="container flex h-16 items-center justify-between gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-cinnamon-700 hover:bg-sand-100"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link
          href="/"
          className="flex flex-col items-center text-center leading-none"
        >
          <span className="font-serif text-xl font-bold tracking-tight text-cinnamon-700">
            {siteConfig.name}
          </span>
          <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.2em] text-cinnamon-400">
            Est. {siteConfig.establishedYear} &bull; Pure Masale
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            href="/shop?focus=search"
            aria-label="Search spices"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-cinnamon-700 hover:bg-sand-100"
          >
            <Search className="h-5 w-5" />
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open spice bag (${itemCount} items)`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-cinnamon-700 hover:bg-sand-100"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute right-1 top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-chili-500 px-1 text-[10px] font-bold text-cream-50">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Header (lg+) */}
      <div className="container hidden h-20 items-center justify-between gap-4 lg:flex">
        <Link href="/" className="shrink-0 rounded-xl focus-visible:outline-none">
          <BrandLogo showTagline />
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-7">
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-cinnamon-600 transition-colors hover:text-chili-500"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/shop"
            className="text-sm font-semibold text-chili-500 transition-colors hover:text-chili-600"
          >
            All Masale
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/shop?focus=search"
            aria-label="Search spices"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-300 bg-cream-50/80 text-cinnamon-700 transition-colors hover:bg-sand-100"
          >
            <Search className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open spice bag (${itemCount} items)`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-300 bg-cream-50/80 text-cinnamon-700 transition-colors hover:bg-sand-100"
          >
            <ShoppingCart className="h-4 w-4" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-chili-500 px-1 text-[10px] font-bold text-cream-50">
                {itemCount}
              </span>
            )}
          </button>

          {isLoggedIn ? (
            <UserMenu />
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href="/shop">Shop Masale</Link>
              </Button>
              <Button type="button" size="sm" onClick={() => openModal()}>
                <User className="h-4 w-4" />
                Log in
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-sand-300 bg-cream-50 px-4 py-4 shadow-warm lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-cinnamon-700 hover:bg-sand-100"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-chili-600 hover:bg-sand-100"
            >
              Browse All 15 Masale
            </Link>
            {isLoggedIn ? (
              <div className="mt-2 flex items-center justify-between border-t border-sand-200 pt-3">
                <Link
                  href={session?.user?.role === "ADMIN" ? "/admin" : "/orders"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-cinnamon-700"
                >
                  {session?.user?.role === "ADMIN" ? "Admin Panel" : "My Orders"}
                </Link>
                <UserMenu />
              </div>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-sand-200 pt-3">
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center rounded-xl border border-sand-300 bg-cream-100 px-4 py-2.5 text-sm font-semibold text-cinnamon-700"
                >
                  Shop Masale
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openModal();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-chili-500 px-4 py-2.5 text-sm font-semibold text-cream-50"
                >
                  <User className="h-4 w-4" />
                  Log in
                </button>
              </div>
            )}
          </nav>
        </div>
      )}

      <CartDrawer />
    </header>
  );
}
