"use client";

import * as React from "react";
import { formatWeight } from "@/lib/format";

export const BLEND_CHART_COLORS = [
  "#E3A81C", // turmeric gold
  "#B3261E", // chili red
  "#3F5E3A", // cardamom green
  "#7F5D48", // cinnamon
  "#D97706", // saffron amber
  "#961E17", // deep crimson
  "#62895E", // sage leaf
  "#C2860F", // toasted mustard
  "#5A3D2C", // roasted clove
  "#AA8A75", // warm sand
];

export interface DonutSlice {
  id: string;
  name: string;
  grams: number;
  color: string;
}

export function BlendDonutChart({
  slices,
  totalGram,
  locale,
}: {
  slices: DonutSlice[];
  totalGram: number;
  locale: string;
}) {
  const allocated = slices.reduce((sum, s) => sum + s.grams, 0);
  const denom = Math.max(allocated, totalGram, 1);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center lg:flex-col xl:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg
          viewBox="0 0 180 180"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`${allocated}g of ${totalGram}g`}
        >
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#EFE4D0"
            strokeWidth="22"
          />

          {slices.map((slice) => {
            if (slice.grams <= 0) return null;
            const fraction = Math.min(1, slice.grams / denom);
            const dash = fraction * circumference;
            const offset = -cumulativeFraction * circumference;
            cumulativeFraction += fraction;

            return (
              <circle
                key={slice.id}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="22"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
                className="transition-all duration-300"
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-serif text-xl font-bold text-cinnamon-700">
            {allocated}g
          </span>
          <span className="text-[11px] font-medium text-cinnamon-400">
            / {formatWeight(totalGram, locale)}
          </span>
        </div>
      </div>

      {slices.length > 0 && (
        <ul className="grid w-full grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
          {slices.map((slice) => {
            const pct = Math.round((slice.grams / Math.max(1, totalGram)) * 100);
            return (
              <li
                key={slice.id}
                className="flex items-center justify-between gap-1.5 truncate"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: slice.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-cinnamon-700">
                    {slice.name}
                  </span>
                </span>
                <span className="shrink-0 font-semibold text-cinnamon-500">
                  {pct}%
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
