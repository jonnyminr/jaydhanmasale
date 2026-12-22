"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Menu, Search, ShoppingCart, Sparkles, User, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuthModal } from "@/components/auth/auth-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { BrandLogo } from "@/components/shared/brand-logo";
import { UserMenu } from "@/components/shared/user-menu";
import { Button } from "@/components/ui/button";
import { useActiveCartItems, useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";

export function LandingNavbar() {
  const { data: session, status } = useSession();
  const { openModal } = useAuthModal();
  const tNav = useTranslations("nav");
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

  const navLinks = [
    { label: tNav("featured"), href: "#featured" },
    { label: tNav("categories"), href: "#categories" },
    { label: tNav("ourStory"), href: "#story" },
    { label: tNav("whyUs"), href: "#why-us" },
    { label: tNav("faq"), href: "#faq" },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-sand-300 bg-cream-100 transition-shadow duration-200",
        scrolled && "shadow-sm"
      )}
    >
      {/* Top announcement & language strip */}
      <div className="bg-cinnamon-700 px-3 py-1.5 text-[11px] font-medium text-cream-100 sm:text-xs">
        <div className="container flex flex-wrap items-center justify-between gap-2 px-0 sm:px-4">
          <span className="truncate sm:hidden">{tNav("mobileAnnouncement")}</span>
          <span className="hidden sm:inline">{tNav("announcement")}</span>
          <LanguageSwitcher variant="dark" compact />
        </div>
      </div>

      {/* Mobile Header (< lg): Hamburger left, dead-center Brand logo, Search & Cart right */}
      <div className="container grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? tNav("closeMenu") : tNav("openMenu")}
          className="inline-flex h-10 w-10 items-center justify-center justify-self-start rounded-xl text-cinnamon-700 hover:bg-sand-100"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link
          href="/"
          aria-label="Jaydhan Masale"
          className="flex items-center justify-center justify-self-center rounded-xl focus-visible:outline-none"
        >
          <BrandLogo size="sm" />
        </Link>

        <div className="flex items-center gap-1 justify-self-end">
          <Link
            href="/shop?focus=search"
            aria-label={tNav("searchSpices")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-cinnamon-700 hover:bg-sand-100"
          >
            <Search className="h-5 w-5" />
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`${tNav("spiceBag")} (${itemCount})`}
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

        <nav aria-label="Primary navigation" className="flex items-center gap-6">
          {navLinks.map((link) => (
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
            {tNav("allMasale")}
          </Link>
          <Link
            href="/create-your-masala"
            className="inline-flex items-center gap-1.5 rounded-full border border-turmeric-400/60 bg-turmeric-50 px-3 py-1 text-sm font-semibold text-cinnamon-700 transition-colors hover:border-chili-400 hover:bg-turmeric-100 hover:text-chili-600"
          >
            <Sparkles className="h-3.5 w-3.5 text-chili-500" />
            {tNav("createMasala")}
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/shop?focus=search"
            aria-label={tNav("searchSpices")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-300 bg-cream-50/80 text-cinnamon-700 transition-colors hover:bg-sand-100"
          >
            <Search className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`${tNav("spiceBag")} (${itemCount})`}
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
                <Link href="/shop">{tNav("shopMasale")}</Link>
              </Button>
              <Button type="button" size="sm" onClick={() => openModal()}>
                <User className="h-4 w-4" />
                {tNav("login")}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-sand-300 bg-cream-50 px-4 py-4 shadow-warm lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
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
              {tNav("allMasale")}
            </Link>
            <Link
              href="/create-your-masala"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-turmeric-300/80 bg-turmeric-50/90 px-3 py-2.5 text-sm font-semibold text-cinnamon-700 hover:bg-turmeric-100"
            >
              <Sparkles className="h-4 w-4 text-chili-500" />
              {tNav("createMasala")}
            </Link>
            <div className="mt-2 flex items-center justify-between border-t border-sand-200 pt-3">
              <LanguageSwitcher />
            </div>
            {isLoggedIn ? (
              <div className="mt-2 flex items-center justify-between border-t border-sand-200 pt-3">
                <Link
                  href={session?.user?.role === "ADMIN" ? "/admin" : "/orders"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-cinnamon-700"
                >
                  {session?.user?.role === "ADMIN"
                    ? tNav("admin")
                    : tNav("orders")}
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
                  {tNav("shopMasale")}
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
                  {tNav("login")}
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
