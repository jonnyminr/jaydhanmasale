"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useAuthModal } from "@/components/auth/auth-context";
import { BrandLogo } from "@/components/shared/brand-logo";
import { UserMenu } from "@/components/shared/user-menu";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function LandingNavbar() {
  const { data: session, status } = useSession();
  const { openModal } = useAuthModal();
  const isLoggedIn = status === "authenticated" && Boolean(session?.user);
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled
          ? "border-b border-sand-300/80 bg-cream-100/95 shadow-sm backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      {/* Top announcement strip */}
      <div className="bg-cinnamon-700 px-4 py-1.5 text-center text-xs font-medium text-cream-100">
        <span>
          Free India Post delivery on orders above Rs. 999 &bull; 100% pure, stone-ground masale
        </span>
      </div>

      <div className="container flex h-16 items-center justify-between gap-4 md:h-20">
        <Link href="/" className="shrink-0 rounded-xl focus-visible:outline-none">
          <BrandLogo showTagline />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              data-auth-gate="true"
              className="text-sm font-medium text-cinnamon-600 transition-colors hover:text-chili-500"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/shop"
            data-auth-gate="true"
            className="text-sm font-semibold text-chili-500 transition-colors hover:text-chili-600"
          >
            All Masale
          </Link>
        </nav>

        {/* Action controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/shop?focus=search"
            data-auth-gate="true"
            aria-label="Search spices"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-300 bg-cream-50/80 text-cinnamon-700 transition-colors hover:bg-sand-100"
          >
            <Search className="h-4 w-4" />
          </Link>

          <Link
            href="/cart"
            data-auth-gate="true"
            aria-label="Open spice bag"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-300 bg-cream-50/80 text-cinnamon-700 transition-colors hover:bg-sand-100"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="sr-only">Cart</span>
          </Link>

          {isLoggedIn ? (
            <UserMenu />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild size="sm" variant="outline">
                <Link href="/shop">Shop Masale</Link>
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => openModal()}
              >
                <User className="h-4 w-4" />
                Log in
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-300 bg-cream-50 text-cinnamon-700 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-sand-300 bg-cream-50 px-4 py-4 shadow-warm lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                data-auth-gate="true"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-cinnamon-700 hover:bg-sand-100"
              >
                {link.label}
              </Link>
            ))}
            {isLoggedIn ? (
              <Link
                href={session?.user?.role === "ADMIN" ? "/admin" : "/shop"}
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-chili-500 px-4 py-3 text-sm font-semibold text-cream-50"
              >
                <User className="h-4 w-4" />
                {session?.user?.role === "ADMIN" ? "Open Admin Panel" : "Enter Spice Store"}
              </Link>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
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
    </header>
  );
}
