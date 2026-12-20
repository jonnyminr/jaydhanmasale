"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { setLocale } from "@/app/actions/locale";
import type { Locale } from "@/i18n/request";
import { cn } from "@/lib/utils";

const LANGS: ReadonlyArray<{ code: Locale; label: string; shortLabel: string }> = [
  { code: "en", label: "English", shortLabel: "EN" },
  { code: "hi", label: "हिन्दी", shortLabel: "हिन्दी" },
  { code: "mr", label: "मराठी", shortLabel: "मराठी" },
];

interface LanguageSwitcherProps {
  variant?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

export function LanguageSwitcher({
  variant = "light",
  compact = false,
  className,
}: LanguageSwitcherProps) {
  const router = useRouter();
  const current = useLocale();
  const t = useTranslations("common");
  const [isPending, startTransition] = React.useTransition();

  const isDark = variant === "dark";

  function handleSelect(code: Locale) {
    if (code === current || isPending) return;
    startTransition(async () => {
      await setLocale(code);
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label={t("languageLabel")}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border p-0.5 transition-opacity",
        isDark
          ? "border-cream-100/20 bg-cinnamon-600/70"
          : "border-sand-300 bg-cream-50 shadow-sm",
        isPending && "opacity-70",
        className
      )}
    >
      {LANGS.map((lang) => {
        const active = current === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            disabled={isPending}
            aria-pressed={active}
            onClick={() => handleSelect(lang.code)}
            className={cn(
              "rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-500",
              compact
                ? "px-2 py-0.5 text-[11px]"
                : "px-3 py-1 text-xs sm:text-sm",
              active
                ? isDark
                  ? "bg-cream-100 font-semibold text-cinnamon-700"
                  : "bg-cinnamon-700 font-semibold text-cream-100"
                : isDark
                  ? "text-cream-200 hover:text-cream-50"
                  : "text-cinnamon-600 hover:bg-sand-100 hover:text-cinnamon-700"
            )}
          >
            {compact ? lang.shortLabel : lang.label}
          </button>
        );
      })}
    </div>
  );
}
