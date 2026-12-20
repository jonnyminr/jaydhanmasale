import * as React from "react";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  /** Retained for caller compatibility; official logo already includes tagline. */
  showTagline?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "h-10 w-auto sm:h-11",
  md: "h-11 w-auto sm:h-12 md:h-[52px]",
  lg: "h-14 w-auto sm:h-16",
};

export function BrandLogo({
  className,
  variant = "dark",
  size = "md",
}: BrandLogoProps) {
  const isLight = variant === "light";

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center",
        isLight && "rounded-xl bg-cream-50 px-3.5 py-2 shadow-sm",
        className
      )}
    >
      <Image
        src="/images/jaydhan-logo.png"
        alt={`${siteConfig.name} — ${siteConfig.tagline}`}
        width={1170}
        height={566}
        priority
        className={cn("object-contain", SIZE_CLASSES[size])}
      />
    </div>
  );
}
