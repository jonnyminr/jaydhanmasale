"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, ChevronUp, Pencil, Sparkles } from "lucide-react";
import { formatWeight } from "@/lib/format";
import type { CartItem } from "@/store/cart-store";

interface BlendCartLineDetailsProps {
  item: CartItem;
  onNavigate?: () => void;
  showEditLink?: boolean;
  defaultExpanded?: boolean;
}

export function BlendCartLineDetails({
  item,
  onNavigate,
  showEditLink = true,
  defaultExpanded = false,
}: BlendCartLineDetailsProps) {
  const locale = useLocale();
  const t = useTranslations("cart");
  const [expanded, setExpanded] = React.useState(defaultExpanded);

  const ingredients = item.blendIngredients ?? [];
  const editHref = item.customBlendId
    ? `/create-your-masala?edit=${item.customBlendId}`
    : "/create-your-masala";

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-turmeric-100 px-2 py-0.5 text-[10px] font-semibold text-cinnamon-700">
          <Sparkles className="h-2.5 w-2.5 text-chili-500" />
          {t("customBlendBadge")}
        </span>
      </div>

      <Link
        href={editHref}
        onClick={onNavigate}
        className="block font-serif text-sm font-semibold text-cinnamon-700 hover:text-chili-500 sm:text-base"
      >
        {t("yourBlendTitle", {
          name: item.productName,
          weight: formatWeight(item.weightGram, locale),
        })}
      </Link>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        {ingredients.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 font-medium text-cinnamon-600 hover:text-chili-500"
          >
            {t("ingredientsToggle", { count: ingredients.length })}
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}

        {showEditLink && item.customBlendId && (
          <Link
            href={editHref}
            onClick={onNavigate}
            className="inline-flex items-center gap-1 font-semibold text-chili-500 hover:underline"
          >
            <Pencil className="h-3 w-3" />
            {t("editBlend")}
          </Link>
        )}
      </div>

      {expanded && ingredients.length > 0 && (
        <ul className="mt-1.5 space-y-0.5 rounded-xl border border-sand-200 bg-cream-100/80 px-3 py-2 text-[11px] text-cinnamon-600">
          {ingredients.map((ing, idx) => (
            <li key={`${ing.name}-${idx}`} className="flex justify-between gap-2">
              <span>{ing.name}</span>
              <span className="font-semibold text-cinnamon-700">
                {formatWeight(ing.grams, locale)}
              </span>
            </li>
          ))}
          {item.blendNote && (
            <li className="mt-1 border-t border-sand-200 pt-1 text-[10px] italic text-cinnamon-500">
              {item.blendNote}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
