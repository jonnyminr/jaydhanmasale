"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Flame,
  ImagePlus,
  Loader2,
  PackageCheck,
  Plus,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { SpiceImage } from "@/components/shared/spice-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatInr, formatWeight } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AdminIngredientDTO } from "@/server/services/admin-ingredient-service";

const LOW_STOCK_GRAM = 2000;

type FilterTab = "all" | "active" | "hidden" | "low_stock";
type LocaleTab = "en" | "hi" | "mr";

const LOCALE_TABS: Array<{ code: LocaleTab; label: string }> = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "mr", label: "मराठी" },
];

interface FormState {
  slug: string;
  pricePerGramPaise: string;
  stockGram: string;
  heatLevel: number;
  imageUrl: string;
  isActive: boolean;
  translations: {
    en: { name: string; flavourNotes: string };
    hi: { name: string; flavourNotes: string };
    mr: { name: string; flavourNotes: string };
  };
}

function emptyFormState(): FormState {
  return {
    slug: "",
    pricePerGramPaise: "75",
    stockGram: "5000",
    heatLevel: 1,
    imageUrl: "",
    isActive: true,
    translations: {
      en: { name: "", flavourNotes: "" },
      hi: { name: "", flavourNotes: "" },
      mr: { name: "", flavourNotes: "" },
    },
  };
}

function toFormState(item: AdminIngredientDTO): FormState {
  return {
    slug: item.slug,
    pricePerGramPaise: String(item.pricePerGramPaise),
    stockGram: String(item.stockGram),
    heatLevel: item.heatLevel,
    imageUrl: item.imageUrl ?? "",
    isActive: item.isActive,
    translations: {
      en: {
        name: item.translations.en.name,
        flavourNotes: item.translations.en.flavourNotes ?? "",
      },
      hi: {
        name: item.translations.hi.name,
        flavourNotes: item.translations.hi.flavourNotes ?? "",
      },
      mr: {
        name: item.translations.mr.name,
        flavourNotes: item.translations.mr.flavourNotes ?? "",
      },
    },
  };
}

function slugifyName(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function canUseNextImage(url: string): boolean {
  return (
    url.startsWith("/") ||
    url.startsWith("https://res.cloudinary.com/") ||
    url.startsWith("https://images.unsplash.com/")
  );
}

function IngredientThumb({ src, alt }: { src: string | null; alt: string }) {
  const clean = src?.trim() || "/images/spices/haldi.svg";
  if (canUseNextImage(clean)) {
    return (
      <SpiceImage
        src={clean}
        alt={alt}
        width={48}
        height={48}
        className="h-12 w-12 shrink-0 rounded-xl border border-sand-200 bg-sand-100 object-cover"
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={clean}
      alt={alt}
      className="h-12 w-12 shrink-0 rounded-xl border border-sand-200 bg-sand-100 object-cover"
    />
  );
}

export function AdminIngredientsClient({
  initialIngredients,
}: {
  initialIngredients: AdminIngredientDTO[];
}) {
  const t = useTranslations("admin.ingredients");
  const tAdmin = useTranslations("admin");
  const locale = useLocale() as LocaleTab;

  const [ingredients, setIngredients] =
    React.useState<AdminIngredientDTO[]>(initialIngredients);
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<FilterTab>("all");

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [slugLocked, setSlugLocked] = React.useState(false);
  const [activeLocaleTab, setActiveLocaleTab] = React.useState<LocaleTab>("en");
  const [form, setForm] = React.useState<FormState>(emptyFormState);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, saving]);

  const stats = React.useMemo(() => {
    const total = ingredients.length;
    const active = ingredients.filter((i) => i.isActive).length;
    const lowStock = ingredients.filter(
      (i) => i.stockGram > 0 && i.stockGram <= LOW_STOCK_GRAM
    ).length;
    const outOfStock = ingredients.filter((i) => i.stockGram === 0).length;
    return { total, active, lowStock, outOfStock };
  }, [ingredients]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return ingredients.filter((item) => {
      if (filter === "active" && !item.isActive) return false;
      if (filter === "hidden" && item.isActive) return false;
      if (filter === "low_stock" && item.stockGram > LOW_STOCK_GRAM) {
        return false;
      }
      if (!q) return true;
      return (
        item.slug.toLowerCase().includes(q) ||
        item.translations.en.name.toLowerCase().includes(q) ||
        item.translations.hi.name.toLowerCase().includes(q) ||
        item.translations.mr.name.toLowerCase().includes(q) ||
        (item.translations.en.flavourNotes ?? "").toLowerCase().includes(q)
      );
    });
  }, [ingredients, search, filter]);

  const getDisplayName = React.useCallback(
    (item: AdminIngredientDTO) =>
      item.translations[locale]?.name || item.translations.en.name,
    [locale]
  );

  function openCreateModal() {
    setEditingId(null);
    setSlugLocked(false);
    setActiveLocaleTab("en");
    setForm(emptyFormState());
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(item: AdminIngredientDTO) {
    setEditingId(item.id);
    setSlugLocked(true);
    setActiveLocaleTab("en");
    setForm(toFormState(item));
    setFormError(null);
    setModalOpen(true);
  }

  function updateTranslation(
    loc: LocaleTab,
    field: "name" | "flavourNotes",
    value: string
  ) {
    setForm((prev) => {
      const next = {
        ...prev,
        translations: {
          ...prev.translations,
          [loc]: {
            ...prev.translations[loc],
            [field]: value,
          },
        },
      };
      if (loc === "en" && field === "name" && !slugLocked && !editingId) {
        next.slug = slugifyName(value);
      }
      return next;
    });
  }

  async function uploadImageToCloudinary(file: File) {
    if (!file.type.startsWith("image/")) {
      setFormError("Please select an image file (JPG, PNG, or WebP).");
      return;
    }

    setUploadingImage(true);
    setFormError(null);
    try {
      const signRes = await fetch("/api/admin/cloudinary-sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "jaydhanmasale/ingredients" }),
      });
      const signData = await signRes.json();
      if (!signRes.ok) {
        throw new Error(signData.error ?? "Failed to initialize upload.");
      }

      const body = new FormData();
      body.append("file", file);
      body.append("api_key", String(signData.apiKey));
      body.append("timestamp", String(signData.timestamp));
      body.append("signature", String(signData.signature));
      body.append("folder", String(signData.folder));

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
        { method: "POST", body }
      );
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.secure_url) {
        throw new Error(
          uploadData.error?.message ?? "Cloudinary image upload failed."
        );
      }

      setForm((prev) => ({ ...prev, imageUrl: uploadData.secure_url }));
      toast.success("Image uploaded to Cloudinary.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Image upload failed.";
      setFormError(message);
      toast.error(message);
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (
      !form.translations.en.name.trim() ||
      !form.translations.hi.name.trim() ||
      !form.translations.mr.name.trim()
    ) {
      setFormError(t("missingTranslationsError"));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        slug: form.slug.trim().toLowerCase(),
        pricePerGramPaise: Number(form.pricePerGramPaise),
        stockGram: Number(form.stockGram),
        heatLevel: Number(form.heatLevel),
        imageUrl: form.imageUrl.trim() || null,
        isActive: form.isActive,
        translations: {
          en: {
            name: form.translations.en.name.trim(),
            flavourNotes: form.translations.en.flavourNotes.trim() || null,
          },
          hi: {
            name: form.translations.hi.name.trim(),
            flavourNotes: form.translations.hi.flavourNotes.trim() || null,
          },
          mr: {
            name: form.translations.mr.name.trim(),
            flavourNotes: form.translations.mr.flavourNotes.trim() || null,
          },
        },
      };

      const url = editingId
        ? `/api/admin/ingredients/${editingId}`
        : "/api/admin/ingredients";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save ingredient.");
      }

      const saved: AdminIngredientDTO = data.ingredient;
      setIngredients((prev) =>
        editingId
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev]
      );
      setModalOpen(false);
      toast.success(
        editingId
          ? t("updatedToast", { name: getDisplayName(saved) })
          : t("createdToast", { name: getDisplayName(saved) })
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not save ingredient.";
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(item: AdminIngredientDTO) {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/ingredients/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Could not update status.");
      }
      const updated: AdminIngredientDTO = data.ingredient;
      setIngredients((prev) =>
        prev.map((row) => (row.id === updated.id ? updated : row))
      );
      toast.success(
        t("toggledToast", {
          name: getDisplayName(updated),
          status: updated.isActive
            ? tAdmin("activeStatus")
            : tAdmin("inactiveStatus"),
        })
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Status update failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: AdminIngredientDTO) {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/ingredients/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Could not delete ingredient.");
      }
      setIngredients((prev) => prev.filter((row) => row.id !== item.id));
      setConfirmDeleteId(null);
      toast.success(t("deletedToast", { name: getDisplayName(item) }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setBusyId(null);
    }
  }

  const pricePreviewPer100g =
    (Number(form.pricePerGramPaise) || 0) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-300 bg-card p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-2xl font-bold text-cinnamon-700 sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-cinnamon-500">
            {t("subtitle")}
          </p>
        </div>
        <Button type="button" onClick={openCreateModal} className="shrink-0">
          <Plus className="h-4 w-4" />
          {t("addBtn")}
        </Button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-sand-300 bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-cinnamon-500">
            {t("totalStat")}
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-cinnamon-700">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-sand-300 bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-cinnamon-500">
            {t("activeStat")}
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-cardamom-600">
            {stats.active}
          </p>
        </div>
        <div
          className={cn(
            "rounded-2xl border p-4 shadow-sm",
            stats.lowStock > 0
              ? "border-turmeric-400 bg-turmeric-50"
              : "border-sand-300 bg-card"
          )}
        >
          <p className="text-xs font-medium text-cinnamon-600">
            {t("lowStockStat")}
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-turmeric-700">
            {stats.lowStock}
          </p>
        </div>
        <div
          className={cn(
            "rounded-2xl border p-4 shadow-sm",
            stats.outOfStock > 0
              ? "border-chili-300 bg-chili-50"
              : "border-sand-300 bg-card"
          )}
        >
          <p className="text-xs font-medium text-cinnamon-600">
            {t("outOfStockStat")}
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-chili-600">
            {stats.outOfStock}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-sand-300 bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cinnamon-400" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="pl-10 pr-8"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label={t("clearSearch")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-cinnamon-400 hover:text-cinnamon-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: t("filterAll") },
              { id: "active", label: t("filterActive") },
              { id: "hidden", label: t("filterHidden") },
              { id: "low_stock", label: t("filterLowStock") },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                filter === chip.id
                  ? "border-cinnamon-700 bg-cinnamon-700 text-cream-100"
                  : "border-sand-300 bg-cream-50 text-cinnamon-700 hover:bg-sand-100"
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-sand-300 bg-card p-10 text-center shadow-sm">
          <PackageCheck className="mx-auto h-8 w-8 text-cinnamon-400" />
          <h2 className="mt-3 font-serif text-lg font-semibold text-cinnamon-700">
            {t("emptyTitle")}
          </h2>
          <p className="mt-1 text-sm text-cinnamon-500">{t("emptyDesc")}</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-sand-300 bg-card shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-sand-200 bg-cream-100/80 text-xs uppercase tracking-wider text-cinnamon-500">
                  <tr>
                    <th className="px-4 py-3.5">{t("colSpice")}</th>
                    <th className="px-4 py-3.5">{t("colPrice")}</th>
                    <th className="px-4 py-3.5">{t("colStock")}</th>
                    <th className="px-4 py-3.5">{t("colHeat")}</th>
                    <th className="px-4 py-3.5">{t("colStatus")}</th>
                    <th className="px-4 py-3.5 text-right">{t("colActions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200">
                  {filtered.map((item) => {
                    const isLowStock =
                      item.stockGram > 0 && item.stockGram <= LOW_STOCK_GRAM;
                    const isOutOfStock = item.stockGram === 0;
                    const isBusy = busyId === item.id;

                    return (
                      <tr
                        key={item.id}
                        className={cn(
                          "transition-colors hover:bg-cream-50/70",
                          isOutOfStock && "bg-chili-50/40",
                          isLowStock && "bg-turmeric-50/40"
                        )}
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <IngredientThumb
                              src={item.imageUrl}
                              alt={getDisplayName(item)}
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-cinnamon-700">
                                {getDisplayName(item)}
                              </p>
                              <p className="truncate text-xs text-cinnamon-500">
                                EN: {item.translations.en.name} &bull; HI:{" "}
                                {item.translations.hi.name} &bull; MR:{" "}
                                {item.translations.mr.name}
                              </p>
                              <p className="font-mono text-[11px] text-cinnamon-400">
                                {item.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <p className="font-semibold text-cinnamon-700">
                            {item.pricePerGramPaise}p / g
                          </p>
                          <p className="text-xs text-cinnamon-500">
                            {t("per100gHelper", {
                              price: formatInr(item.pricePerGramPaise * 100),
                            })}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex flex-col items-start gap-1">
                            <span
                              className={cn(
                                "font-semibold",
                                isOutOfStock
                                  ? "text-chili-600"
                                  : isLowStock
                                    ? "text-turmeric-700"
                                    : "text-cinnamon-700"
                              )}
                            >
                              {item.stockGram.toLocaleString("en-IN")}g (
                              {formatWeight(item.stockGram, locale)})
                            </span>
                            {isOutOfStock && (
                              <Badge variant="chili" className="text-[10px]">
                                <AlertTriangle className="h-3 w-3" />
                                {t("outOfStockBadge")}
                              </Badge>
                            )}
                            {isLowStock && (
                              <Badge variant="turmeric" className="text-[10px]">
                                <AlertTriangle className="h-3 w-3 text-chili-500" />
                                {t("lowStockBadge")}
                              </Badge>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div
                            className="flex items-center gap-1"
                            aria-label={`Heat level ${item.heatLevel} of 5`}
                          >
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <span
                                key={idx}
                                className={cn(
                                  "h-2.5 w-2.5 rounded-full",
                                  idx < item.heatLevel
                                    ? "bg-chili-500"
                                    : "bg-sand-300"
                                )}
                              />
                            ))}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleActive(item)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                              item.isActive
                                ? "border-cardamom-400 bg-cardamom-50 text-cardamom-700 hover:bg-cardamom-100"
                                : "border-sand-300 bg-sand-100 text-cinnamon-500 hover:bg-sand-200"
                            )}
                          >
                            {isBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : item.isActive ? (
                              <Eye className="h-3 w-3" />
                            ) : (
                              <EyeOff className="h-3 w-3" />
                            )}
                            {item.isActive
                              ? tAdmin("activeStatus")
                              : tAdmin("inactiveStatus")}
                          </button>
                        </td>

                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          {confirmDeleteId === item.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="default"
                                disabled={isBusy}
                                onClick={() => handleDelete(item)}
                                className="h-8 bg-chili-600 px-2.5 text-xs hover:bg-chili-700"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                )}
                                {t("deleteBtn")}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setConfirmDeleteId(null)}
                                className="h-8 px-2.5 text-xs"
                              >
                                {t("cancel")}
                              </Button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => openEditModal(item)}
                                className="h-8 px-2.5"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="h-8 px-2.5 text-chili-600 hover:bg-chili-50 hover:text-chili-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="grid gap-3 md:hidden">
            {filtered.map((item) => {
              const isLowStock =
                item.stockGram > 0 && item.stockGram <= LOW_STOCK_GRAM;
              const isOutOfStock = item.stockGram === 0;
              const isBusy = busyId === item.id;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "rounded-2xl border bg-card p-4 shadow-sm",
                    isOutOfStock
                      ? "border-chili-300 bg-chili-50/40"
                      : isLowStock
                        ? "border-turmeric-400 bg-turmeric-50/40"
                        : "border-sand-300"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <IngredientThumb
                      src={item.imageUrl}
                      alt={getDisplayName(item)}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-cinnamon-700">
                          {getDisplayName(item)}
                        </p>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleActive(item)}
                          className={cn(
                            "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            item.isActive
                              ? "border-cardamom-400 bg-cardamom-50 text-cardamom-700"
                              : "border-sand-300 bg-sand-100 text-cinnamon-500"
                          )}
                        >
                          {item.isActive
                            ? tAdmin("activeStatus")
                            : tAdmin("inactiveStatus")}
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-cinnamon-500">
                        {item.translations.hi.name} &bull;{" "}
                        {item.translations.mr.name}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-sand-200 pt-3 text-xs">
                    <div>
                      <span className="font-semibold text-cinnamon-700">
                        {item.pricePerGramPaise}p/g
                      </span>{" "}
                      <span className="text-cinnamon-500">
                        ({formatInr(item.pricePerGramPaise * 100)}/100g)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "font-semibold",
                          isOutOfStock
                            ? "text-chili-600"
                            : isLowStock
                              ? "text-turmeric-700"
                              : "text-cinnamon-700"
                        )}
                      >
                        {item.stockGram.toLocaleString("en-IN")}g
                      </span>
                      {(isLowStock || isOutOfStock) && (
                        <Badge
                          variant={isOutOfStock ? "chili" : "turmeric"}
                          className="text-[10px]"
                        >
                          {isOutOfStock
                            ? t("outOfStockBadge")
                            : t("lowStockBadge")}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openEditModal(item)}
                      className="h-8 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      {t("editBtn")}
                    </Button>
                    {confirmDeleteId === item.id ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="default"
                        disabled={isBusy}
                        onClick={() => handleDelete(item)}
                        className="h-8 bg-chili-600 text-xs hover:bg-chili-700"
                      >
                        {t("confirmDeleteBtn")}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="h-8 text-xs text-chili-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Create / Edit Ingredient Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? t("editTitle") : t("createTitle")}
          className="fixed inset-0 z-50 flex items-center justify-center bg-cinnamon-900/55 p-3 backdrop-blur-sm sm:p-6"
        >
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-sand-300 bg-cream-50 shadow-warm-lg">
            <div className="flex items-center justify-between border-b border-sand-200 bg-card px-5 py-4 sm:px-6">
              <h2 className="font-serif text-xl font-bold text-cinnamon-700">
                {editingId ? t("editTitle") : t("createTitle")}
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-cinnamon-500 hover:bg-sand-100 hover:text-cinnamon-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6"
            >
              {formError && (
                <div className="rounded-xl border border-chili-300 bg-chili-50 px-4 py-3 text-xs font-medium text-chili-700">
                  {formError}
                </div>
              )}

              {/* Language Tabs */}
              <div className="rounded-2xl border border-sand-300 bg-card p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-cinnamon-500">
                  {t("tabsHeading")}
                </p>

                <div
                  role="tablist"
                  aria-label="Ingredient translations"
                  className="mb-4 flex gap-1.5 rounded-xl bg-cream-100 p-1"
                >
                  {LOCALE_TABS.map((tab) => {
                    const hasName =
                      form.translations[tab.code].name.trim().length > 0;
                    const active = activeLocaleTab === tab.code;
                    return (
                      <button
                        key={tab.code}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveLocaleTab(tab.code)}
                        className={cn(
                          "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:text-sm",
                          active
                            ? "bg-cinnamon-700 text-cream-100 shadow-sm"
                            : "text-cinnamon-600 hover:bg-sand-100"
                        )}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            hasName ? "bg-cardamom-400" : "bg-chili-400"
                          )}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-cinnamon-700">
                      {t("nameLabel")} ({activeLocaleTab.toUpperCase()}) *
                    </label>
                    <Input
                      required
                      value={form.translations[activeLocaleTab].name}
                      onChange={(e) =>
                        updateTranslation(
                          activeLocaleTab,
                          "name",
                          e.target.value
                        )
                      }
                      placeholder={
                        activeLocaleTab === "en"
                          ? "e.g. Lakadong Turmeric"
                          : activeLocaleTab === "hi"
                            ? "उदा. लाकाडोंग हल्दी"
                            : "उदा. लाकाडोंग हळद"
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-cinnamon-700">
                      {t("flavourNotesLabel")} ({activeLocaleTab.toUpperCase()})
                    </label>
                    <Input
                      value={form.translations[activeLocaleTab].flavourNotes}
                      onChange={(e) =>
                        updateTranslation(
                          activeLocaleTab,
                          "flavourNotes",
                          e.target.value
                        )
                      }
                      placeholder={
                        activeLocaleTab === "en"
                          ? "e.g. Earthy, deep golden warmth"
                          : ""
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Pricing, Stock, Slug, Heat */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-cinnamon-700">
                    {t("slugLabel")} *
                  </label>
                  <Input
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugLocked(true);
                      setForm((prev) => ({
                        ...prev,
                        slug: e.target.value.toLowerCase(),
                      }));
                    }}
                    placeholder="lakadong-turmeric"
                    className="font-mono text-xs"
                  />
                  <p className="mt-1 text-[11px] text-cinnamon-400">
                    {t("slugHint")}
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-cinnamon-700">
                    {t("priceGramLabel")} *
                  </label>
                  <Input
                    required
                    type="number"
                    min={1}
                    max={100000}
                    value={form.pricePerGramPaise}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        pricePerGramPaise: e.target.value,
                      }))
                    }
                  />
                  <p className="mt-1 text-[11px] font-medium text-chili-600">
                    {t("per100gHelper", {
                      price: formatInr(pricePreviewPer100g, {
                        showDecimals: pricePreviewPer100g % 100 !== 0,
                      }),
                    })}
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-cinnamon-700">
                    {t("stockGramLabel")} *
                  </label>
                  <Input
                    required
                    type="number"
                    min={0}
                    max={10000000}
                    value={form.stockGram}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, stockGram: e.target.value }))
                    }
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {[500, 1000, 5000].map((addG) => (
                      <button
                        key={addG}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            stockGram: String(
                              (Number(prev.stockGram) || 0) + addG
                            ),
                          }))
                        }
                        className="rounded-lg border border-sand-300 bg-card px-2 py-0.5 text-[11px] font-semibold text-cinnamon-600 hover:bg-sand-100"
                      >
                        +{addG >= 1000 ? `${addG / 1000}kg` : `${addG}g`}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-cinnamon-700">
                    {t("heatLabel")}
                  </label>
                  <div className="flex items-center gap-1.5 pt-1">
                    {[0, 1, 2, 3, 4, 5].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, heatLevel: lvl }))
                        }
                        className={cn(
                          "inline-flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-bold transition-colors",
                          form.heatLevel === lvl
                            ? "border-chili-500 bg-chili-500 text-cream-50"
                            : "border-sand-300 bg-card text-cinnamon-700 hover:bg-sand-100"
                        )}
                      >
                        {lvl === 0 ? "0" : <Flame className="h-3.5 w-3.5" />}
                        {lvl > 0 && <span className="ml-0.5">{lvl}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Cloudinary Image Upload */}
              <div className="rounded-2xl border border-sand-300 bg-card p-4">
                <label className="mb-2 block text-xs font-semibold text-cinnamon-700">
                  {t("imageSectionLabel")}
                </label>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="shrink-0">
                    <IngredientThumb
                      src={form.imageUrl || null}
                      alt={form.translations.en.name || "Ingredient preview"}
                    />
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) void uploadImageToCloudinary(file);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    className={cn(
                      "flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed px-4 py-3 text-xs transition-colors",
                      dragOver
                        ? "border-chili-500 bg-turmeric-50"
                        : "border-sand-300 bg-cream-50 hover:border-turmeric-500"
                    )}
                  >
                    {uploadingImage ? (
                      <Loader2 className="h-5 w-5 shrink-0 animate-spin text-chili-500" />
                    ) : (
                      <UploadCloud className="h-5 w-5 shrink-0 text-chili-500" />
                    )}
                    <span className="font-medium text-cinnamon-600">
                      {uploadingImage
                        ? t("uploadingImage")
                        : t("uploadDropPrompt")}
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void uploadImageToCloudinary(file);
                        e.target.value = "";
                      }}
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-cinnamon-500">
                    <ImagePlus className="h-3.5 w-3.5" />
                    {t("imageUrlLabel")}
                  </label>
                  <Input
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    placeholder="https://res.cloudinary.com/... or /images/spices/haldi.svg"
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-sand-300 bg-card px-4 py-3">
                <span className="text-sm font-medium text-cinnamon-700">
                  {t("activeToggleLabel")}
                </span>
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                  }
                  className="h-4 w-4 accent-chili-500"
                />
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-sand-200 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                >
                  {t("cancel")}
                </Button>
                <Button type="submit" disabled={saving || uploadingImage}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {saving ? t("saving") : t("saveChanges")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
