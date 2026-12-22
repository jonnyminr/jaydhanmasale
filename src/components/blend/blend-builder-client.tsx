"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertCircle,
  Bookmark,
  Check,
  Clock,
  Flame,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  BLEND_CHART_COLORS,
  BlendDonutChart,
  type DonutSlice,
} from "@/components/blend/blend-donut-chart";
import { SpiceImage } from "@/components/shared/spice-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BLEND_WEIGHTS,
  calculateBlendUnitPricePaise,
  getMinIngredientGrams,
  MAX_BLEND_INGREDIENTS,
  MIN_BLEND_INGREDIENTS,
  type BlendWeight,
} from "@/lib/blend";
import { formatInr, formatWeight } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  CustomBlendDTO,
  IngredientDTO,
} from "@/server/services/blend-service";
import { useCartStore } from "@/store/cart-store";

interface BlendTemplateDef {
  key: "garam" | "chai" | "biryani" | "tikha";
  ratios100g: Array<{ slug: string; grams: number }>;
}

const BLEND_TEMPLATES: BlendTemplateDef[] = [
  {
    key: "garam",
    ratios100g: [
      { slug: "coriander-seeds", grams: 20 },
      { slug: "cumin", grams: 18 },
      { slug: "black-pepper", grams: 14 },
      { slug: "green-cardamom", grams: 10 },
      { slug: "cinnamon", grams: 10 },
      { slug: "cloves", grams: 8 },
      { slug: "bay-leaf", grams: 5 },
      { slug: "star-anise", grams: 5 },
      { slug: "nutmeg", grams: 5 },
      { slug: "mace", grams: 5 },
    ],
  },
  {
    key: "chai",
    ratios100g: [
      { slug: "ginger-powder", grams: 35 },
      { slug: "green-cardamom", grams: 20 },
      { slug: "cinnamon", grams: 15 },
      { slug: "cloves", grams: 10 },
      { slug: "black-pepper", grams: 10 },
      { slug: "fennel", grams: 5 },
      { slug: "nutmeg", grams: 5 },
    ],
  },
  {
    key: "biryani",
    ratios100g: [
      { slug: "coriander-seeds", grams: 18 },
      { slug: "cumin", grams: 15 },
      { slug: "green-cardamom", grams: 12 },
      { slug: "black-pepper", grams: 10 },
      { slug: "cinnamon", grams: 10 },
      { slug: "cloves", grams: 8 },
      { slug: "star-anise", grams: 8 },
      { slug: "bay-leaf", grams: 7 },
      { slug: "mace", grams: 6 },
      { slug: "kasuri-methi", grams: 6 },
    ],
  },
  {
    key: "tikha",
    ratios100g: [
      { slug: "hot-red-chilli", grams: 32 },
      { slug: "kashmiri-red-chilli", grams: 22 },
      { slug: "coriander-seeds", grams: 18 },
      { slug: "cumin", grams: 10 },
      { slug: "turmeric", grams: 8 },
      { slug: "black-pepper", grams: 5 },
      { slug: "asafoetida", grams: 5 },
    ],
  },
];

interface SelectedEntry {
  ingredientId: string;
  grams: number;
}

function HeatDots({ level, label }: { level: number; label: string }) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${label}: ${level}/5`}
      title={`${label}: ${level}/5`}
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <span
          key={idx}
          className={cn(
            "h-2 w-2 rounded-full",
            idx < level ? "bg-chili-500" : "bg-sand-300"
          )}
        />
      ))}
    </div>
  );
}

interface BlendBuilderClientProps {
  ingredients: IngredientDTO[];
  makingFees: { 100: number; 1000: number };
  initialSavedBlends: CustomBlendDTO[];
  initialEditBlend: CustomBlendDTO | null;
}

export function BlendBuilderClient({
  ingredients,
  makingFees,
  initialSavedBlends,
  initialEditBlend,
}: BlendBuilderClientProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("builder");
  const addItem = useCartStore((s) => s.addItem);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);

  const [mounted, setMounted] = React.useState(false);
  const [editingBlendId, setEditingBlendId] = React.useState<string | null>(
    initialEditBlend?.id ?? null
  );
  const [totalGram, setTotalGram] = React.useState<BlendWeight>(
    initialEditBlend?.totalGram ?? 100
  );
  const [selectedEntries, setSelectedEntries] = React.useState<SelectedEntry[]>(
    initialEditBlend
      ? initialEditBlend.items.map((item) => ({
          ingredientId: item.ingredientId,
          grams: item.grams,
        }))
      : []
  );
  const [blendName, setBlendName] = React.useState(
    initialEditBlend?.name ?? ""
  );
  const [note, setNote] = React.useState(initialEditBlend?.note ?? "");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [savedBlends, setSavedBlends] =
    React.useState<CustomBlendDTO[]>(initialSavedBlends);
  const [submittingAction, setSubmittingAction] = React.useState<
    "cart" | "save" | null
  >(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!sheetOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSheetOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen]);

  const ingredientById = React.useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients]
  );
  const ingredientBySlug = React.useMemo(
    () => new Map(ingredients.map((i) => [i.slug, i])),
    [ingredients]
  );

  const minGrams = getMinIngredientGrams(totalGram);
  const stepGrams = totalGram === 1000 ? 10 : 1;

  const allocatedGrams = selectedEntries.reduce(
    (sum, item) => sum + item.grams,
    0
  );
  const remainingGrams = totalGram - allocatedGrams;

  const filteredIngredients = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ingredients;
    return ingredients.filter(
      (ing) =>
        ing.name.toLowerCase().includes(q) ||
        ing.slug.toLowerCase().includes(q) ||
        (ing.flavourNotes && ing.flavourNotes.toLowerCase().includes(q))
    );
  }, [ingredients, searchQuery]);

  const resolvedEntries = React.useMemo(() => {
    return selectedEntries
      .map((entry, idx) => {
        const ing = ingredientById.get(entry.ingredientId);
        if (!ing) return null;
        return {
          ...entry,
          ingredient: ing,
          color: BLEND_CHART_COLORS[idx % BLEND_CHART_COLORS.length],
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [selectedEntries, ingredientById]);

  const pricePreview = React.useMemo(() => {
    return calculateBlendUnitPricePaise({
      items: resolvedEntries.map((r) => ({
        grams: r.grams,
        pricePerGramPaise: r.ingredient.pricePerGramPaise,
      })),
      totalGram,
      makingFee100Paise: makingFees[100],
      makingFee1000Paise: makingFees[1000],
    });
  }, [resolvedEntries, totalGram, makingFees]);

  const weightedHeat = React.useMemo(() => {
    if (allocatedGrams <= 0) return 0;
    const sum = resolvedEntries.reduce(
      (acc, r) => acc + r.grams * r.ingredient.heatLevel,
      0
    );
    return Number((sum / allocatedGrams).toFixed(1));
  }, [resolvedEntries, allocatedGrams]);

  const donutSlices: DonutSlice[] = React.useMemo(
    () =>
      resolvedEntries.map((r) => ({
        id: r.ingredientId,
        name: r.ingredient.name,
        grams: r.grams,
        color: r.color,
      })),
    [resolvedEntries]
  );

  // Validation error preventing Add to Cart / Save
  const validationMessage = React.useMemo(() => {
    if (selectedEntries.length < MIN_BLEND_INGREDIENTS) {
      return t("validation.needMinIngredients");
    }
    if (selectedEntries.length > MAX_BLEND_INGREDIENTS) {
      return t("validation.maxIngredients");
    }
    if (
      selectedEntries.some(
        (item) => !Number.isFinite(item.grams) || item.grams < minGrams
      )
    ) {
      return t("validation.minPerIngredient", { min: minGrams });
    }
    if (remainingGrams !== 0) {
      return t("validation.needExactTotal", {
        total: formatWeight(totalGram, locale),
      });
    }
    const trimmedName = blendName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 40) {
      return t("validation.needBlendName");
    }
    return null;
  }, [
    selectedEntries,
    minGrams,
    remainingGrams,
    totalGram,
    locale,
    blendName,
    t,
  ]);

  const isReady = validationMessage === null;

  function handleSizeChange(nextSize: BlendWeight) {
    if (nextSize === totalGram) return;
    const factor = nextSize / totalGram;
    setTotalGram(nextSize);
    setSelectedEntries((prev) =>
      prev.map((item) => ({
        ...item,
        grams: Math.max(
          getMinIngredientGrams(nextSize),
          Math.round(item.grams * factor)
        ),
      }))
    );
  }

  function handleApplyTemplate(template: BlendTemplateDef) {
    const scale = totalGram / 100;
    const nextEntries: SelectedEntry[] = [];

    for (const row of template.ratios100g) {
      const ing = ingredientBySlug.get(row.slug);
      if (ing && ing.isActive) {
        nextEntries.push({
          ingredientId: ing.id,
          grams: Math.round(row.grams * scale),
        });
      }
    }

    if (nextEntries.length >= MIN_BLEND_INGREDIENTS) {
      setEditingBlendId(null);
      setSelectedEntries(nextEntries);
      setBlendName(t(`templates.${template.key}.name`).slice(0, 40));
    }
  }

  function handleToggleIngredient(ing: IngredientDTO) {
    if (ing.stockGram < minGrams) {
      toast.error(`${ing.name}: ${t("outOfStock")}`);
      return;
    }

    const exists = selectedEntries.some((e) => e.ingredientId === ing.id);
    if (exists) {
      setSelectedEntries((prev) =>
        prev.filter((e) => e.ingredientId !== ing.id)
      );
      return;
    }

    if (selectedEntries.length >= MAX_BLEND_INGREDIENTS) {
      toast.error(t("validation.maxIngredients"));
      return;
    }

    const suggestedGrams =
      remainingGrams >= minGrams
        ? Math.min(remainingGrams, Math.max(minGrams, Math.round(totalGram / 5)))
        : minGrams;

    setSelectedEntries((prev) => [
      ...prev,
      { ingredientId: ing.id, grams: Math.min(ing.stockGram, suggestedGrams) },
    ]);
  }

  function handleUpdateGrams(ingredientId: string, nextGramsRaw: number) {
    const clamped = Number.isFinite(nextGramsRaw)
      ? Math.max(0, Math.min(totalGram, Math.round(nextGramsRaw)))
      : minGrams;

    setSelectedEntries((prev) =>
      prev.map((item) =>
        item.ingredientId === ingredientId ? { ...item, grams: clamped } : item
      )
    );
  }

  function handleAutoBalance() {
    if (selectedEntries.length < MIN_BLEND_INGREDIENTS || remainingGrams === 0)
      return;

    setSelectedEntries((prev) => {
      const next = prev.map((item) => ({ ...item }));
      let delta = totalGram - next.reduce((sum, i) => sum + i.grams, 0);

      // Ensure each item is at least minGrams first
      for (const item of next) {
        if (item.grams < minGrams) {
          const add = minGrams - item.grams;
          item.grams = minGrams;
          delta -= add;
        }
      }

      if (delta > 0) {
        // Distribute remaining grams evenly across ingredients
        let idx = 0;
        const step = totalGram === 1000 ? 10 : 1;
        while (delta >= step) {
          next[idx % next.length].grams += step;
          delta -= step;
          idx++;
        }
        if (delta > 0) {
          next[0].grams += delta;
        }
      } else if (delta < 0) {
        // Trim excess from largest ingredients without dropping below minGrams
        let toRemove = -delta;
        const sorted = [...next].sort((a, b) => b.grams - a.grams);
        for (const item of sorted) {
          if (toRemove <= 0) break;
          const reducible = Math.max(0, item.grams - minGrams);
          const take = Math.min(reducible, toRemove);
          item.grams -= take;
          toRemove -= take;
        }
      }

      return next;
    });
  }

  function addSavedBlendToCart(blend: CustomBlendDTO) {
    addItem(
      {
        kind: "blend",
        customBlendId: blend.id,
        productId: blend.id,
        productSlug: `create-your-masala?edit=${blend.id}`,
        productName: blend.name,
        imageUrl: "/images/spices/garam-masala.svg",
        weightGram: blend.totalGram,
        priceInr: blend.unitPricePaise,
        sku: `CUSTOM-${blend.totalGram}`,
        maxStock: 10,
        blendIngredients: blend.items.map((item) => ({
          name: item.name,
          grams: item.grams,
        })),
        blendNote: blend.note,
      },
      1
    );
    toast.success(
      t("addedToCartToast", {
        name: blend.name,
        weight: formatWeight(blend.totalGram, locale),
      })
    );
    setDrawerOpen(true);
  }

  function loadBlendIntoBuilder(blend: CustomBlendDTO) {
    setEditingBlendId(blend.id);
    setTotalGram(blend.totalGram);
    setSelectedEntries(
      blend.items.map((item) => ({
        ingredientId: item.ingredientId,
        grams: item.grams,
      }))
    );
    setBlendName(blend.name);
    setNote(blend.note ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function persistBlend(mode: "cart" | "save") {
    if (validationMessage) {
      toast.error(validationMessage);
      return;
    }

    setSubmittingAction(mode);
    try {
      const endpoint = editingBlendId
        ? `/api/blends/${editingBlendId}`
        : "/api/blends";
      const method = editingBlendId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: blendName.trim(),
          totalGram,
          note: note.trim() || undefined,
          items: selectedEntries.map((e) => ({
            ingredientId: e.ingredientId,
            grams: e.grams,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Unable to save blend.");
        return;
      }

      const saved = data.blend as CustomBlendDTO;
      setEditingBlendId(saved.id);
      setSavedBlends((prev) => {
        const without = prev.filter((b) => b.id !== saved.id);
        return [saved, ...without];
      });

      if (mode === "cart") {
        addSavedBlendToCart(saved);
      } else {
        toast.success(t("savedToast", { name: saved.name }));
      }
      router.refresh();
    } catch {
      toast.error("Network error while saving blend.");
    } finally {
      setSubmittingAction(null);
    }
  }

  const renderIngredientCards = (compact = false) => (
    <div
      className={cn(
        "grid gap-3",
        compact ? "grid-cols-1 sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3"
      )}
    >
      {filteredIngredients.map((ing) => {
        const isAdded = selectedEntries.some((e) => e.ingredientId === ing.id);
        const depleted = ing.stockGram < minGrams;
        return (
          <button
            key={ing.id}
            type="button"
            disabled={depleted}
            aria-pressed={isAdded}
            onClick={() => handleToggleIngredient(ing)}
            className={cn(
              "group flex items-start gap-3 rounded-2xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-500",
              isAdded
                ? "border-chili-500 bg-chili-50/70 ring-1 ring-chili-500/30"
                : "border-sand-300 bg-card hover:border-turmeric-400 hover:shadow-sm",
              depleted && "cursor-not-allowed opacity-55"
            )}
          >
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-100">
              <SpiceImage
                src={ing.imageUrl || "/images/spices/garam-masala.svg"}
                alt={ing.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <span className="font-serif text-sm font-bold text-cinnamon-700">
                  {ing.name}
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    depleted
                      ? "bg-chili-100 text-chili-700"
                      : isAdded
                        ? "bg-chili-500 text-cream-50"
                        : "bg-sand-200 text-cinnamon-700"
                  )}
                >
                  {depleted ? (
                    t("outOfStock")
                  ) : isAdded ? (
                    <span className="inline-flex items-center gap-0.5">
                      <Check className="h-3 w-3" />
                      {t("addedChip")}
                    </span>
                  ) : (
                    t("addChip")
                  )}
                </span>
              </div>

              {ing.flavourNotes && (
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-cinnamon-500">
                  {ing.flavourNotes}
                </p>
              )}

              <div className="mt-2 flex items-center justify-between gap-2">
                <HeatDots level={ing.heatLevel} label={t("heatLabel")} />
                <span className="text-xs font-semibold text-cinnamon-700">
                  {t("pricePer100g", { price: formatInr(ing.pricePer100gPaise) })}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-8 pb-28 lg:pb-12">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: 3-Step Builder Workspace */}
        <div className="space-y-8 lg:col-span-8">
          {/* STEP 1: Size & Templates */}
          <section className="rounded-2xl border border-sand-300 bg-card p-5 shadow-sm sm:p-6">
            <h2 className="font-serif text-xl font-bold text-cinnamon-700 sm:text-2xl">
              {t("step1Title")}
            </h2>
            <p className="mt-1 text-sm text-cinnamon-500">{t("step1Desc")}</p>

            <div
              className="mt-4 grid grid-cols-2 gap-3 sm:gap-4"
              role="radiogroup"
              aria-label={t("step1Title")}
            >
              {BLEND_WEIGHTS.map((w) => {
                const selected = totalGram === w;
                const fee = w === 1000 ? makingFees[1000] : makingFees[100];
                const minForSize = getMinIngredientGrams(w);
                return (
                  <button
                    key={w}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSizeChange(w)}
                    className={cn(
                      "flex flex-col items-start rounded-2xl border p-4 text-left transition-all sm:p-5",
                      selected
                        ? "border-chili-500 bg-chili-50/70 ring-2 ring-chili-500/25"
                        : "border-sand-300 bg-cream-50 hover:border-turmeric-400"
                    )}
                  >
                    <span className="font-serif text-xl font-bold text-cinnamon-700 sm:text-2xl">
                      {w === 100 ? t("size100Label") : t("size1000Label")}
                    </span>
                    <span className="mt-1 text-xs font-medium text-cinnamon-500">
                      {t("makingFeeTag", { fee: formatInr(fee) })}
                    </span>
                    <span className="mt-2 rounded-full bg-sand-200 px-2.5 py-0.5 text-[11px] font-semibold text-cinnamon-700">
                      {t("minPerSpice", { min: minForSize })}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-cinnamon-500">
                {t("templatesHeading")}
              </p>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {BLEND_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="flex flex-col items-start rounded-xl border border-sand-300 bg-cream-100/80 p-3 text-left transition-colors hover:border-turmeric-500 hover:bg-turmeric-50/70"
                  >
                    <span className="flex items-center gap-1.5 text-sm font-bold text-cinnamon-700">
                      <Wand2 className="h-3.5 w-3.5 text-chili-500" />
                      {t(`templates.${tpl.key}.name`)}
                    </span>
                    <span className="mt-0.5 text-xs text-cinnamon-500">
                      {t(`templates.${tpl.key}.desc`)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* STEP 2: Ingredient Picker & Gram Sliders */}
          <section className="rounded-2xl border border-sand-300 bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-cinnamon-700 sm:text-2xl">
                  {t("step2Title", { count: selectedEntries.length })}
                </h2>
                <p className="mt-1 text-sm text-cinnamon-500">
                  {t("step2Desc", {
                    min: minGrams,
                    total: formatWeight(totalGram, locale),
                  })}
                </p>
              </div>

              {/* Mobile bottom sheet trigger */}
              <Button
                type="button"
                variant="turmeric"
                onClick={() => setSheetOpen(true)}
                className="w-full lg:hidden"
              >
                <Plus className="h-4 w-4" />
                {t("browseSpicesBtn", { count: selectedEntries.length })}
              </Button>
            </div>

            {/* Remaining grams status bar */}
            <div
              className={cn(
                "mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium",
                remainingGrams === 0 &&
                  selectedEntries.length >= MIN_BLEND_INGREDIENTS
                  ? "border-cardamom-300 bg-cardamom-50 text-cardamom-800"
                  : remainingGrams < 0
                    ? "border-chili-300 bg-chili-50 text-chili-700"
                    : "border-turmeric-300 bg-turmeric-50 text-cinnamon-700"
              )}
              role="status"
              aria-live="polite"
            >
              <span>
                {remainingGrams > 0
                  ? t("remainingMore", {
                      grams: remainingGrams,
                      total: formatWeight(totalGram, locale),
                    })
                  : remainingGrams < 0
                    ? t("remainingOver", {
                        grams: Math.abs(remainingGrams),
                        total: formatWeight(totalGram, locale),
                      })
                    : t("remainingExact", {
                        total: formatWeight(totalGram, locale),
                      })}
              </span>

              {remainingGrams !== 0 &&
                selectedEntries.length >= MIN_BLEND_INGREDIENTS && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAutoBalance}
                    className="h-8 bg-cream-50 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t("autoBalance")}
                  </Button>
                )}
            </div>

            {/* Selected Ingredient Sliders & Inputs */}
            {resolvedEntries.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-sand-300 bg-cream-100/60 p-6 text-center text-sm text-cinnamon-500">
                {t("noIngredientsAdded")}
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {resolvedEntries.map((entry) => {
                  const pct = Math.round((entry.grams / totalGram) * 100);
                  const linePrice = Math.ceil(
                    entry.grams * entry.ingredient.pricePerGramPaise
                  );
                  const belowMin = entry.grams < minGrams;
                  return (
                    <li
                      key={entry.ingredientId}
                      className={cn(
                        "rounded-2xl border bg-cream-50 p-4",
                        belowMin ? "border-chili-400" : "border-sand-300"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: entry.color }}
                            aria-hidden="true"
                          />
                          <span className="font-serif text-base font-bold text-cinnamon-700">
                            {entry.ingredient.name}
                          </span>
                          <HeatDots
                            level={entry.ingredient.heatLevel}
                            label={t("heatLabel")}
                          />
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold text-cinnamon-600">
                            {pct}% &bull; {formatInr(linePrice)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedEntries((prev) =>
                                prev.filter(
                                  (e) => e.ingredientId !== entry.ingredientId
                                )
                              )
                            }
                            aria-label={`Remove ${entry.ingredient.name}`}
                            className="rounded-lg p-1.5 text-cinnamon-400 hover:bg-chili-50 hover:text-chili-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-3">
                        <input
                          type="range"
                          min={minGrams}
                          max={totalGram}
                          step={stepGrams}
                          value={Math.max(minGrams, entry.grams)}
                          onChange={(e) =>
                            handleUpdateGrams(
                              entry.ingredientId,
                              Number(e.target.value)
                            )
                          }
                          aria-label={`${entry.ingredient.name} grams slider`}
                          className="h-2 flex-1 cursor-pointer accent-chili-500"
                        />

                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            min={minGrams}
                            max={totalGram}
                            step={stepGrams}
                            value={entry.grams}
                            onChange={(e) =>
                              handleUpdateGrams(
                                entry.ingredientId,
                                Number(e.target.value)
                              )
                            }
                            aria-label={`${entry.ingredient.name} grams`}
                            className="h-10 w-20 bg-card text-center text-sm font-bold"
                          />
                          <span className="text-xs font-semibold text-cinnamon-500">
                            {t("gramsUnit")}
                          </span>
                        </div>
                      </div>

                      {belowMin && (
                        <p className="mt-1.5 text-xs font-medium text-chili-600">
                          {t("validation.minPerIngredient", { min: minGrams })}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Desktop Inline Ingredient Picker */}
            <div className="mt-8 hidden border-t border-sand-200 pt-6 lg:block">
              <div className="relative mb-4 max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cinnamon-400" />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("searchIngredients")}
                  aria-label={t("searchIngredients")}
                  className="pl-10"
                />
              </div>

              {renderIngredientCards(false)}
            </div>
          </section>

          {/* STEP 3: Name & Maker Note */}
          <section className="rounded-2xl border border-sand-300 bg-card p-5 shadow-sm sm:p-6">
            <h2 className="font-serif text-xl font-bold text-cinnamon-700 sm:text-2xl">
              {t("step3Title")}
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="blend-name-input"
                    className="text-sm font-semibold text-cinnamon-700"
                  >
                    {t("blendNameLabel")}
                  </label>
                  <span className="text-xs text-cinnamon-400">
                    {blendName.trim().length}/40
                  </span>
                </div>
                <Input
                  id="blend-name-input"
                  maxLength={40}
                  value={blendName}
                  onChange={(e) => setBlendName(e.target.value)}
                  placeholder={t("blendNamePlaceholder")}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="blend-note-input"
                    className="text-sm font-semibold text-cinnamon-700"
                  >
                    {t("noteLabel")}
                  </label>
                  <span className="text-xs text-cinnamon-400">
                    {note.trim().length}/200
                  </span>
                </div>
                <textarea
                  id="blend-note-input"
                  rows={3}
                  maxLength={200}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t("notePlaceholder")}
                  className="flex w-full rounded-xl border border-input bg-cream-50 px-3.5 py-2.5 text-sm text-cinnamon-700 shadow-sm placeholder:text-cinnamon-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-500"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Sticky Live Donut, Spice Meter & Price Panel */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-5 rounded-2xl border border-sand-300 bg-card p-6 shadow-warm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold text-cinnamon-700">
                {t("livePanelTitle")}
              </h2>
              <Badge variant="turmeric">
                <Sparkles className="h-3 w-3 text-chili-500" />
                {formatWeight(totalGram, locale)}
              </Badge>
            </div>

            <BlendDonutChart
              slices={donutSlices}
              totalGram={totalGram}
              locale={locale}
            />

            {/* Spice-level meter */}
            <div className="rounded-xl border border-sand-200 bg-cream-100/80 p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-cinnamon-700">
                <span className="flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-chili-500" />
                  {t("spiceLevelMeter")}
                </span>
                <span>
                  {weightedHeat.toFixed(1)} / 5 &bull;{" "}
                  {weightedHeat < 1.5
                    ? t("heatMild")
                    : weightedHeat < 3
                      ? t("heatMedium")
                      : t("heatHot")}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-sand-300">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cardamom-500 via-turmeric-500 to-chili-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (weightedHeat / 5) * 100)}%` }}
                />
              </div>
            </div>

            {/* Price breakdown */}
            <dl className="space-y-2 border-t border-sand-200 pt-4 text-sm">
              <div className="flex justify-between text-cinnamon-600">
                <dt>
                  {t("ingredientsCost", {
                    total: formatWeight(totalGram, locale),
                  })}
                </dt>
                <dd>{formatInr(pricePreview.ingredientsPaise)}</dd>
              </div>
              <div className="flex justify-between text-cinnamon-600">
                <dt>{t("makingFee")}</dt>
                <dd>{formatInr(pricePreview.makingFeePaise)}</dd>
              </div>
              <div className="flex justify-between border-t border-sand-200 pt-2.5 font-serif text-xl font-bold text-cinnamon-700">
                <dt>{t("previewTotal")}</dt>
                <dd>{formatInr(pricePreview.unitPricePaise)}</dd>
              </div>
            </dl>

            <p className="text-[11px] leading-relaxed text-cinnamon-400">
              {t("serverPriceNote")}
            </p>

            {validationMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-turmeric-300 bg-turmeric-50 px-3 py-2.5 text-xs font-medium text-cinnamon-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-chili-500" />
                <span>{validationMessage}</span>
              </div>
            )}

            <div className="hidden space-y-2.5 lg:block">
              <Button
                type="button"
                size="lg"
                disabled={!isReady || submittingAction !== null}
                onClick={() => void persistBlend("cart")}
                className="w-full"
              >
                {submittingAction === "cart" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingBag className="h-4 w-4" />
                )}
                {submittingAction === "cart" ? t("saving") : t("addToCart")}
              </Button>

              <Button
                type="button"
                size="lg"
                variant="outline"
                disabled={!isReady || submittingAction !== null}
                onClick={() => void persistBlend("save")}
                className="w-full"
              >
                {submittingAction === "save" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
                {t("saveBlend")}
              </Button>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-sand-100 px-3 py-2 text-xs font-medium text-cinnamon-600">
              <Clock className="h-4 w-4 shrink-0 text-cardamom-600" />
              <span>{t("leadTime")}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* My Saved Blends */}
      <section className="rounded-2xl border border-sand-300 bg-card p-5 shadow-sm sm:p-6">
        <h2 className="font-serif text-xl font-bold text-cinnamon-700 sm:text-2xl">
          {t("myBlendsTitle")}
        </h2>

        {savedBlends.length === 0 ? (
          <p className="mt-2 text-sm text-cinnamon-500">{t("myBlendsEmpty")}</p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {savedBlends.map((blend) => (
              <div
                key={blend.id}
                className="flex flex-col justify-between rounded-2xl border border-sand-300 bg-cream-50/80 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-cinnamon-700">
                      {blend.name}
                    </h3>
                    <Badge variant="turmeric">
                      {formatWeight(blend.totalGram, locale)}
                    </Badge>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-cinnamon-500">
                    {blend.items
                      .map((item) => `${item.name} (${item.grams}g)`)
                      .join(", ")}
                  </p>

                  {!blend.isAvailable && (
                    <p className="mt-2 text-xs font-semibold text-chili-600">
                      {t("unavailableBadge")}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-sand-200 pt-3">
                  <span className="font-serif text-base font-bold text-cinnamon-700">
                    {formatInr(blend.unitPricePaise)}
                  </span>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => loadBlendIntoBuilder(blend)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {t("loadInBuilderBtn")}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={!blend.isAvailable}
                      onClick={() => addSavedBlendToCart(blend)}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {t("reorderBtn")}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-300 bg-cream-50 px-4 py-3 shadow-warm-lg lg:hidden">
        <div className="container flex items-center justify-between gap-3 px-0">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-cinnamon-600">
              {allocatedGrams}g / {formatWeight(totalGram, locale)}
            </p>
            <p className="font-serif text-lg font-bold text-cinnamon-700">
              {formatInr(pricePreview.unitPricePaise)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!isReady || submittingAction !== null}
              onClick={() => void persistBlend("save")}
              aria-label={t("saveBlend")}
            >
              <Bookmark className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="default"
              disabled={!isReady || submittingAction !== null}
              onClick={() => void persistBlend("cart")}
            >
              {submittingAction === "cart" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShoppingBag className="h-4 w-4" />
              )}
              {t("addToCart")}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet Ingredient Picker */}
      {mounted &&
        sheetOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-end lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t("browseSpicesBtn", { count: selectedEntries.length })}
          >
            <div
              onClick={() => setSheetOpen(false)}
              className="fixed inset-0 bg-cinnamon-900/50"
              aria-hidden="true"
            />

            <div className="relative z-10 flex max-h-[85dvh] w-full flex-col rounded-t-3xl border-t border-sand-300 bg-cream-50 shadow-warm-lg">
              <div className="flex items-center justify-between border-b border-sand-300 px-5 py-4">
                <h2 className="font-serif text-lg font-bold text-cinnamon-700">
                  {t("browseSpicesBtn", { count: selectedEntries.length })}
                </h2>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label={t("closeSheet")}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-cinnamon-600 hover:bg-sand-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="border-b border-sand-200 px-5 py-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cinnamon-400" />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t("searchIngredients")}
                    aria-label={t("searchIngredients")}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {renderIngredientCards(true)}
              </div>

              <div className="border-t border-sand-300 bg-card px-5 py-3">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => setSheetOpen(false)}
                  className="w-full"
                >
                  {t("closeSheet")}
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
