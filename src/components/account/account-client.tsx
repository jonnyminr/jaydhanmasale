"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Star,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import type { SavedAddressItem } from "@/components/checkout/checkout-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateLocalized } from "@/lib/format";
import { INDIAN_STATES_AND_UTS } from "@/lib/indian-states";

const addressFormSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  line1: z
    .string()
    .trim()
    .min(4, "House/Flat and street address is required")
    .max(160),
  line2: z.string().trim().max(160).optional(),
  city: z.string().trim().min(2, "City or town is required").max(80),
  state: z.string().trim().min(2, "Select your state").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian pincode"),
  isDefault: z.boolean().optional(),
});

type AddressFormValues = z.infer<typeof addressFormSchema>;

interface AccountClientProps {
  profile: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    role: string;
    locale: string;
    createdAtIso: string;
  };
  initialAddresses: SavedAddressItem[];
}

export function AccountClient({
  profile,
  initialAddresses,
}: AccountClientProps) {
  const { update } = useSession();
  const locale = useLocale();
  const t = useTranslations("account");
  const tCommon = useTranslations("common");

  const [name, setName] = React.useState(profile.name);
  const email = profile.email ?? "";
  const [savingProfile, setSavingProfile] = React.useState(false);

  const [addresses, setAddresses] =
    React.useState<SavedAddressItem[]>(initialAddresses);
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [savingAddress, setSavingAddress] = React.useState(false);
  const [busyAddressId, setBusyAddressId] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      fullName: profile.name,
      phone: profile.phone,
      line1: "",
      line2: "",
      city: "",
      state: "Maharashtra",
      pincode: "",
      isDefault: initialAddresses.length === 0,
    },
  });

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          locale,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Could not update profile.");
        return;
      }

      await update();
      toast.success(t("profileSavedToast"));
    } catch {
      toast.error("Unable to update profile right now.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAddAddress(values: AddressFormValues) {
    setSavingAddress(true);
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Could not save address.");
        return;
      }

      const created = data.address as SavedAddressItem;
      setAddresses((prev) => [
        created,
        ...prev.map((a) =>
          created.isDefault ? { ...a, isDefault: false } : a
        ),
      ]);
      setShowAddForm(false);
      reset();
      toast.success("Delivery address saved.");
    } catch {
      toast.error("Unable to save address right now.");
    } finally {
      setSavingAddress(false);
    }
  }

  async function handleSetDefault(addressId: string) {
    setBusyAddressId(addressId);
    try {
      const res = await fetch(`/api/addresses/${addressId}`, {
        method: "PATCH",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Could not update default address.");
        return;
      }
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === addressId }))
      );
      toast.success("Default address updated.");
    } catch {
      toast.error("Unable to update default address.");
    } finally {
      setBusyAddressId(null);
    }
  }

  async function handleDeleteAddress(addressId: string) {
    setBusyAddressId(addressId);
    try {
      const res = await fetch(`/api/addresses/${addressId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Could not delete address.");
        return;
      }
      setAddresses((prev) => prev.filter((a) => a.id !== addressId));
      toast.success("Address removed.");
    } catch {
      toast.error("Unable to delete address.");
    } finally {
      setBusyAddressId(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Profile Card */}
      <section className="lg:col-span-5">
        <div className="rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-sand-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-turmeric-100 text-chili-500">
                <UserIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold text-cinnamon-700">
                  {t("profileHeading")}
                </h2>
                <p className="text-xs text-cinnamon-400">
                  {formatDateLocalized(profile.createdAtIso, locale, {
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            <Badge variant="turmeric">{profile.role}</Badge>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="account-phone"
                className="mb-1 block text-xs font-semibold text-cinnamon-700"
              >
                {t("phoneLabel")}
              </label>
              <div className="relative flex items-center">
                <Phone className="pointer-events-none absolute left-3 h-4 w-4 text-cinnamon-400" />
                <Input
                  id="account-phone"
                  value={profile.phone ? `+91 ${profile.phone}` : t("phonePending")}
                  disabled
                  className="bg-sand-100 pl-9 text-cinnamon-600"
                />
              </div>
              <p className="mt-1 text-[11px] text-cinnamon-400">
                {t("phoneNote")}
              </p>
            </div>

            <div>
              <label
                htmlFor="account-name"
                className="mb-1 block text-xs font-semibold text-cinnamon-700"
              >
                {t("nameLabel")}
              </label>
              <Input
                id="account-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label
                htmlFor="account-email"
                className="mb-1 block text-xs font-semibold text-cinnamon-700"
              >
                {t("emailLabel")}
              </label>
              <Input
                id="account-email"
                type="email"
                value={email}
                disabled
                placeholder={t("emailGooglePlaceholder")}
                className="bg-sand-100 text-cinnamon-600"
              />
            </div>

            <div className="rounded-xl border border-sand-200 bg-cream-100/70 p-3.5">
              <p className="text-xs font-semibold text-cinnamon-700">
                {t("languageHeading")}
              </p>
              <p className="mt-0.5 text-[11px] text-cinnamon-500">
                {t("languageHelp")}
              </p>
              <div className="mt-2.5">
                <LanguageSwitcher />
              </div>
            </div>

            <Button type="submit" disabled={savingProfile} className="w-full">
              {savingProfile ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("savingProfile")}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  {t("saveProfile")}
                </>
              )}
            </Button>
          </form>
        </div>
      </section>

      {/* Right: Saved Addresses */}
      <section className="lg:col-span-7">
        <div className="rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-4">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 text-chili-500" />
              <h2 className="font-serif text-xl font-bold text-cinnamon-700">
                {t("addressesHeading")}
              </h2>
            </div>

            <Button
              type="button"
              size="sm"
              variant={showAddForm ? "outline" : "default"}
              onClick={() => setShowAddForm((prev) => !prev)}
            >
              <Plus className="h-4 w-4" />
              {showAddForm ? tCommon("cancel") : t("addAddress")}
            </Button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleSubmit(handleAddAddress)}
              className="mt-5 space-y-4 rounded-2xl border border-sand-300 bg-cream-100/70 p-5"
              noValidate
            >
              <h3 className="font-serif text-lg font-semibold text-cinnamon-700">
                {t("addAddress")}
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="acc-addr-name"
                    className="mb-1 block text-xs font-semibold text-cinnamon-700"
                  >
                    {t("form.fullName")}
                  </label>
                  <Input id="acc-addr-name" {...register("fullName")} />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-chili-600">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="acc-addr-phone"
                    className="mb-1 block text-xs font-semibold text-cinnamon-700"
                  >
                    {t("form.phone")}
                  </label>
                  <Input
                    id="acc-addr-phone"
                    inputMode="numeric"
                    maxLength={10}
                    {...register("phone")}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-chili-600">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="acc-addr-line1"
                  className="mb-1 block text-xs font-semibold text-cinnamon-700"
                >
                  {t("form.line1")}
                </label>
                <Input id="acc-addr-line1" {...register("line1")} />
                {errors.line1 && (
                  <p className="mt-1 text-xs text-chili-600">
                    {errors.line1.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="acc-addr-line2"
                  className="mb-1 block text-xs font-semibold text-cinnamon-700"
                >
                  {t("form.line2")}
                </label>
                <Input id="acc-addr-line2" {...register("line2")} />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="acc-addr-city"
                    className="mb-1 block text-xs font-semibold text-cinnamon-700"
                  >
                    {t("form.city")}
                  </label>
                  <Input id="acc-addr-city" {...register("city")} />
                  {errors.city && (
                    <p className="mt-1 text-xs text-chili-600">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="acc-addr-state"
                    className="mb-1 block text-xs font-semibold text-cinnamon-700"
                  >
                    {t("form.state")}
                  </label>
                  <select
                    id="acc-addr-state"
                    {...register("state")}
                    className="flex h-11 w-full rounded-xl border border-input bg-cream-50 px-3 text-sm text-cinnamon-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-500"
                  >
                    {INDIAN_STATES_AND_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="acc-addr-pin"
                    className="mb-1 block text-xs font-semibold text-cinnamon-700"
                  >
                    {t("form.pincode")}
                  </label>
                  <Input
                    id="acc-addr-pin"
                    inputMode="numeric"
                    maxLength={6}
                    {...register("pincode")}
                  />
                  {errors.pincode && (
                    <p className="mt-1 text-xs text-chili-600">
                      {errors.pincode.message}
                    </p>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-cinnamon-600">
                <input
                  type="checkbox"
                  {...register("isDefault")}
                  className="h-4 w-4 rounded accent-chili-500"
                />
                {t("form.setDefault")}
              </label>

              <Button type="submit" disabled={savingAddress}>
                {savingAddress ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("savingProfile")}
                  </>
                ) : (
                  t("saveAddress")
                )}
              </Button>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-sand-300 bg-cream-100/60 p-8 text-center">
              <MapPin className="mx-auto h-8 w-8 text-cinnamon-400" />
              <p className="mt-3 font-serif text-lg font-semibold text-cinnamon-700">
                {t("noAddresses")}
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {addresses.map((addr) => {
                const busy = busyAddressId === addr.id;
                return (
                  <div
                    key={addr.id}
                    className="flex flex-col justify-between rounded-2xl border border-sand-300 bg-cream-50/70 p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-base font-semibold text-cinnamon-700">
                          {addr.fullName}
                        </h3>
                        {addr.isDefault && (
                          <Badge variant="turmeric">{t("defaultBadge")}</Badge>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-cinnamon-600">
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ""}
                        <br />
                        {addr.city}, {addr.state} -{" "}
                        <strong>{addr.pincode}</strong>
                        <br />
                        +91 {addr.phone}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-sand-200 pt-3">
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSetDefault(addr.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-cardamom-700 hover:underline disabled:opacity-50"
                        >
                          <Star className="h-3.5 w-3.5" />
                          {t("setDefault")}
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-cinnamon-400">
                          {t("defaultBadge")}
                        </span>
                      )}

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDeleteAddress(addr.id)}
                        aria-label={`${t("deleteAddress")} ${addr.fullName}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-chili-600 hover:underline disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("deleteAddress")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
