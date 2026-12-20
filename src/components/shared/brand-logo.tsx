import * as React from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  variant?: "dark" | "light";
  showTagline?: boolean;
}

export function BrandLogo({
  className,
  variant = "dark",
  showTagline = false,
}: BrandLogoProps) {
  const isLight = variant === "light";

  return (
    <div className={cn("inline-flex items-center gap-2 sm:gap-3", className)}>
      {/* Minimalist mortar, pestle & spice leaf emblem */}
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border shadow-sm sm:h-10 sm:w-10",
          isLight
            ? "border-turmeric-400/40 bg-cinnamon-600/80 text-turmeric-400"
            : "border-turmeric-300 bg-turmeric-100/70 text-chili-500"
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          className="h-5 w-5 sm:h-6 sm:w-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M16 4C16 4 19.5 8.5 16 12.5C12.5 8.5 16 4 16 4Z"
            fill="currentColor"
          />
          <path
            d="M6.5 15.5H25.5C25.5 21.3 21.3 25.5 16 25.5C10.7 25.5 6.5 21.3 6.5 15.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M11 27.5H21"
            stroke="#E3A81C"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif text-lg font-bold tracking-tight sm:text-xl",
            isLight ? "text-cream-100" : "text-cinnamon-700"
          )}
        >
          {siteConfig.name}
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[9px] font-medium uppercase tracking-[0.14em] sm:text-[10px] sm:tracking-[0.18em]",
              isLight ? "text-cream-300" : "text-cinnamon-400"
            )}
          >
            Est. {siteConfig.establishedYear} • Pure Masale
          </span>
        )}
      </div>
    </div>
  );
}
