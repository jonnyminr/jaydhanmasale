"use client";

import * as React from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  User as UserIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

function getInitials(name?: string | null, phone?: string | null) {
  const source = (name || phone || "U").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function UserMenu({ className }: { className?: string }) {
  const { data: session } = useSession();
  const tNav = useTranslations("nav");
  const user = session?.user;

  if (!user) return null;

  const initials = getInitials(user.name, user.phone);
  const isAdmin = user.role === "ADMIN";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={tNav("account")}
          className={cn(
            "inline-flex h-9 w-9 items-center justify-center gap-0 rounded-xl border border-sand-300 bg-cream-50 p-0 text-left text-sm font-medium text-cinnamon-700 shadow-sm transition-colors hover:bg-sand-100 sm:h-auto sm:w-auto sm:justify-start sm:gap-2.5 sm:py-1.5 sm:pl-1.5 sm:pr-3",
            className
          )}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-chili-500 text-xs font-bold text-cream-50">
            {initials}
          </span>
          <span className="hidden max-w-[120px] truncate sm:inline">
            {user.name || user.phone}
          </span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-[230px] rounded-2xl border border-sand-300 bg-cream-50 p-2 shadow-warm-lg"
        >
          <div className="border-b border-sand-200 px-3 py-2.5">
            <p className="truncate font-serif text-sm font-semibold text-cinnamon-700">
              {user.name || user.phone}
            </p>
            <p className="mt-0.5 flex items-center justify-between text-xs text-cinnamon-400">
              <span>+91 {user.phone}</span>
              <span className="rounded-full bg-turmeric-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cinnamon-700">
                {user.role}
              </span>
            </p>
          </div>

          <div className="py-1">
            {isAdmin && (
              <DropdownMenu.Item asChild>
                <Link
                  href="/admin"
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-chili-600 outline-none transition-colors hover:bg-chili-50 focus:bg-chili-50"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {tNav("admin")}
                </Link>
              </DropdownMenu.Item>
            )}

            <DropdownMenu.Item asChild>
              <Link
                href="/shop"
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-cinnamon-700 outline-none transition-colors hover:bg-sand-100 focus:bg-sand-100"
              >
                <ShoppingBag className="h-4 w-4 text-cinnamon-500" />
                {tNav("shopMasale")}
              </Link>
            </DropdownMenu.Item>

            <DropdownMenu.Item asChild>
              <Link
                href="/orders"
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-cinnamon-700 outline-none transition-colors hover:bg-sand-100 focus:bg-sand-100"
              >
                <Package className="h-4 w-4 text-cinnamon-500" />
                {tNav("orders")}
              </Link>
            </DropdownMenu.Item>

            <DropdownMenu.Item asChild>
              <Link
                href="/account"
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-cinnamon-700 outline-none transition-colors hover:bg-sand-100 focus:bg-sand-100"
              >
                <UserIcon className="h-4 w-4 text-cinnamon-500" />
                {tNav("account")}
              </Link>
            </DropdownMenu.Item>
          </div>

          <DropdownMenu.Separator className="my-1 h-px bg-sand-200" />

          <DropdownMenu.Item
            onSelect={() => {
              void signOut({ callbackUrl: "/" });
            }}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-chili-600 outline-none transition-colors hover:bg-chili-50 focus:bg-chili-50"
          >
            <LogOut className="h-4 w-4" />
            {tNav("logout")}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
