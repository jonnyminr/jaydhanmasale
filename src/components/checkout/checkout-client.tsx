"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { OtpDigitInput } from "@/components/auth/otp-digit-input";
import { BlendCartLineDetails } from "@/components/cart/blend-cart-details";
import { SpiceImage } from "@/components/shared/spice-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";
import { formatInr, formatWeight } from "@/lib/format";
import { INDIAN_STATES_AND_UTS } from "@/lib/indian-states";
import {
  calculateShippingPaise,
  calculateShippingParcelWeightGram,
  type ShippingRatesConfig,
} from "@/lib/shipping";
import {
  getCartItemKey,
  useActiveCartItems,
  useCartStore,
} from "@/store/cart-store";
import { cn } from "@/lib/utils";

export interface SavedAddressItem {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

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

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: string,
    handler: (response: { error?: { description?: string } }) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

type CheckoutStep = 1 | 2 | 3;

export function CheckoutClient({
  initialAddresses,
  shippingConfig,
  razorpayKeyId,
  userDefaultName,
  userDefaultPhone,
  initialPhoneVerified,
}: {
  initialAddresses: SavedAddressItem[];
  shippingConfig: ShippingRatesConfig;
  razorpayKeyId: string;
  userDefaultName: string;
  userDefaultPhone: string;
  initialPhoneVerified: boolean;
}) {
  const router = useRouter();
  const { update } = useSession();
  const locale = useLocale();
  const t = useTranslations("checkout");
  const tAuth = useTranslations("auth");
  const tCart = useTranslations("cart");
  const tAccount = useTranslations("account");
  const tCommon = useTranslations("common");
  const items = useActiveCartItems();
  const clearCart = useCartStore((s) => s.clearCart);

  const [mounted, setMounted] = React.useState(false);
  const [step, setStep] = React.useState<CheckoutStep>(1);
  const [addresses, setAddresses] =
    React.useState<SavedAddressItem[]>(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = React.useState<string>(
    initialAddresses.find((a) => a.isDefault)?.id ??
      initialAddresses[0]?.id ??
      ""
  );
  const [showNewAddressForm, setShowNewAddressForm] = React.useState(
    initialAddresses.length === 0
  );
  const [savingAddress, setSavingAddress] = React.useState(false);
  const [paying, setPaying] = React.useState(false);
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null);
  const [razorpayLoaded, setRazorpayLoaded] = React.useState(false);

  const [phoneVerified, setPhoneVerified] = React.useState(initialPhoneVerified);
  const [verifiedPhone, setVerifiedPhone] = React.useState(userDefaultPhone);
  const [verifyPhoneInput, setVerifyPhoneInput] = React.useState(
    userDefaultPhone || initialAddresses[0]?.phone || ""
  );
  const [verifyOtpCode, setVerifyOtpCode] = React.useState("");
  const [verifyOtpSent, setVerifyOtpSent] = React.useState(false);
  const [verifyResendSeconds, setVerifyResendSeconds] = React.useState(0);
  const [verifyLoading, setVerifyLoading] = React.useState(false);
  const [verifyError, setVerifyError] = React.useState<string | null>(null);
  const verifyingCheckoutOtpRef = React.useRef(false);

  React.useEffect(() => {
    if (verifyResendSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setVerifyResendSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [verifyResendSeconds]);

  React.useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined" && window.Razorpay) {
      setRazorpayLoaded(true);
    }
  }, []);

  async function requestCheckoutVerifyOtp(isResend = false) {
    setVerifyError(null);
    const cleaned = verifyPhoneInput.trim();
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setVerifyError(tAuth("errors.invalidPhone"));
      return;
    }

    setVerifyLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (
          typeof data?.retryAfterSeconds === "number" &&
          data.retryAfterSeconds <= 60
        ) {
          setVerifyResendSeconds(data.retryAfterSeconds);
        }
        setVerifyError(data?.error || tAuth("errors.otpSendFailed"));
        return;
      }

      setVerifyOtpSent(true);
      setVerifyOtpCode("");
      setVerifyResendSeconds(
        typeof data?.resendInSeconds === "number" ? data.resendInSeconds : 30
      );
      if (isResend) {
        toast.success(tAuth("otpSentToast", { phone: cleaned }));
      }
    } catch {
      setVerifyError(tAuth("errors.networkError"));
    } finally {
      setVerifyLoading(false);
    }
  }

  async function submitCheckoutVerifyOtp(otpToVerify: string) {
    if (verifyingCheckoutOtpRef.current) return;
    verifyingCheckoutOtpRef.current = true;
    setVerifyError(null);
    setVerifyLoading(true);

    try {
      const res = await fetch("/api/auth/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: verifyPhoneInput.trim(),
          otp: otpToVerify.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setVerifyError(data?.error || tAuth("errors.invalidCredentials"));
        return;
      }

      await update({ survivingUserId: data.survivingUserId });

      if (data.merged) {
        const addrRes = await fetch("/api/addresses");
        const addrData = await addrRes.json().catch(() => ({}));
        if (addrRes.ok && Array.isArray(addrData?.addresses)) {
          setAddresses(addrData.addresses);
        }
        toast.success(t("accountMergedToast"));
      } else {
        toast.success(t("phoneVerifiedToast"));
      }

      setVerifiedPhone(data.phone || verifyPhoneInput);
      setPhoneVerified(true);
      setCheckoutError(null);
      router.refresh();
    } catch {
      setVerifyError(tAuth("errors.networkError"));
    } finally {
      verifyingCheckoutOtpRef.current = false;
      setVerifyLoading(false);
    }
  }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      fullName: userDefaultName,
      phone: userDefaultPhone,
      line1: "",
      line2: "",
      city: "",
      state: "Maharashtra",
      pincode: "",
      isDefault: initialAddresses.length === 0,
    },
  });

  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.priceInr * item.quantity,
    0
  );
  const totalWeightGram = items.reduce(
    (sum, item) => sum + item.weightGram * item.quantity,
    0
  );
  const parcelWeightGram = calculateShippingParcelWeightGram(
    items.map((item) => ({
      weightGram: item.weightGram,
      quantity: item.quantity,
      isCustomBlend: Boolean(item.customBlendId),
    }))
  );
  const shippingPaise = calculateShippingPaise({
    subtotalPaise,
    totalWeightGram: parcelWeightGram,
    config: shippingConfig,
  });
  const totalPaise = subtotalPaise + shippingPaise;

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? null;

  async function onSaveAddress(values: AddressFormValues) {
    setSavingAddress(true);
    setCheckoutError(null);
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
      setSelectedAddressId(created.id);
      setShowNewAddressForm(false);
      reset();
      toast.success("Delivery address saved!");
    } catch {
      toast.error("Unable to save address right now.");
    } finally {
      setSavingAddress(false);
    }
  }

  async function handleStartPayment() {
    if (!selectedAddress) {
      setStep(1);
      toast.error("Please select a delivery address first.");
      return;
    }
    if (items.length === 0) {
      toast.error("Your spice bag is empty.");
      return;
    }

    setCheckoutError(null);
    setPaying(true);

    try {
      // Send ONLY variantId/customBlendId, quantities, and addressId — server calculates prices & shipping
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddress.id,
          items: items.map((item) =>
            item.customBlendId
              ? { customBlendId: item.customBlendId, quantity: item.quantity }
              : { variantId: item.variantId, quantity: item.quantity }
          ),
        }),
      });

      const orderData = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (orderData?.code === "PHONE_VERIFICATION_REQUIRED") {
          setPhoneVerified(false);
          setStep(3);
        }
        setCheckoutError(
          orderData?.error || "Unable to create Razorpay order."
        );
        setPaying(false);
        return;
      }

      if (!window.Razorpay || !razorpayLoaded) {
        setCheckoutError(
          "Razorpay Checkout script did not load. Please refresh and try again."
        );
        setPaying(false);
        return;
      }

      const keyToUse = razorpayKeyId;
      if (!keyToUse || keyToUse.includes("xxxxxxxx")) {
        setCheckoutError(
          "NEXT_PUBLIC_RAZORPAY_KEY_ID is still a placeholder in .env. Add your Razorpay test key to open the payment popup."
        );
        setPaying(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: keyToUse,
        amount: orderData.amount,
        currency: orderData.currency,
        name: siteConfig.name,
        description: `Spice Order ${orderData.orderNumber}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: orderData.customer?.name || selectedAddress.fullName,
          contact: orderData.customer?.phone || selectedAddress.phone,
        },
        config: {
          display: {
            language: locale === "hi" ? "hi" : locale === "mr" ? "mr" : "en",
          },
        },
        theme: {
          color: "#B3261E",
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
            toast.info(t("cancelledToast"));
          },
        },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });

            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok) {
              setCheckoutError(
                verifyData?.error ||
                  "Payment signature verification failed. Contact support if debited."
              );
              setPaying(false);
              return;
            }

            if (verifyData.insufficientStock) {
              toast.error(t("stockRefundToast"));
            } else {
              toast.success(t("confirmedToast"));
            }

            clearCart();
            router.push(`/orders/${verifyData.orderId}?paid=1`);
            router.refresh();
          } catch {
            setCheckoutError(
              "Network error while verifying payment. Please check My Orders."
            );
            setPaying(false);
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setPaying(false);
        setCheckoutError(
          resp?.error?.description ||
            "Payment failed in Razorpay. Please try another method."
        );
      });

      rzp.open();
    } catch {
      setCheckoutError("Unable to start checkout right now. Please try again.");
      setPaying(false);
    }
  }

  if (!mounted) {
    return (
      <div className="rounded-2xl border border-sand-300 bg-card p-10 text-center text-sm text-cinnamon-500">
        {t("preparing")}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-sand-300 bg-card px-6 py-16 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-turmeric-100 text-chili-500">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-serif text-2xl font-bold text-cinnamon-700">
          {tCart("emptyTitle")}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-cinnamon-500">
          {tCart("emptyDrawerDesc")}
        </p>
        <Button asChild className="mt-6">
          <Link href="/shop">{tCart("browseShort")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRazorpayLoaded(true)}
      />

      {/* Stepper Header */}
      <nav aria-label="Checkout steps" className="mb-8">
        <ol className="grid grid-cols-3 gap-2 sm:gap-4">
          {[
            { num: 1 as const, label: t("stepAddress") },
            { num: 2 as const, label: t("stepReview") },
            { num: 3 as const, label: t("stepPay") },
          ].map((s) => {
            const done = step > s.num;
            const active = step === s.num;
            return (
              <li key={s.num}>
                <button
                  type="button"
                  disabled={s.num > step}
                  onClick={() => {
                    if (s.num < step) setStep(s.num);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-2xl border px-3 py-3 text-left text-xs font-semibold transition-colors sm:px-4 sm:text-sm",
                    active
                      ? "border-chili-500 bg-chili-50 text-chili-600 shadow-sm"
                      : done
                        ? "border-cardamom-300 bg-cardamom-50 text-cardamom-700 hover:bg-cardamom-100"
                        : "border-sand-300 bg-card text-cinnamon-400"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      active
                        ? "bg-chili-500 text-cream-50"
                        : done
                          ? "bg-cardamom-500 text-cream-50"
                          : "bg-sand-200 text-cinnamon-500"
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : s.num}
                  </span>
                  <span>{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {checkoutError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-2xl border border-chili-200 bg-chili-50 px-4 py-3.5 text-sm text-chili-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-chili-500" />
          <span>{checkoutError}</span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Main Step Content */}
        <div className="space-y-6 lg:col-span-8">
          {step === 1 && (
            <section className="rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-cinnamon-700">
                    {t("addressTitle")}
                  </h2>
                  <p className="mt-1 text-sm text-cinnamon-500">
                    {t("noAddresses")}
                  </p>
                </div>

                {addresses.length > 0 && !showNewAddressForm && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNewAddressForm(true)}
                  >
                    <Plus className="h-4 w-4" />
                    {t("addNewAddress")}
                  </Button>
                )}
              </div>

              {addresses.length > 0 && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {addresses.map((addr) => {
                    const selected = addr.id === selectedAddressId;
                    return (
                      <label
                        key={addr.id}
                        className={cn(
                          "flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition-all",
                          selected
                            ? "border-chili-500 bg-chili-50/50 ring-2 ring-chili-500/20"
                            : "border-sand-300 bg-cream-50/70 hover:border-turmeric-400"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="deliveryAddress"
                              checked={selected}
                              onChange={() => setSelectedAddressId(addr.id)}
                              className="h-4 w-4 accent-chili-500"
                            />
                            <span className="font-serif text-base font-semibold text-cinnamon-700">
                              {addr.fullName}
                            </span>
                          </div>
                          {addr.isDefault && (
                            <Badge variant="turmeric">Default</Badge>
                          )}
                        </div>

                        <div className="mt-2.5 pl-6 text-xs leading-relaxed text-cinnamon-600">
                          <p>{addr.line1}</p>
                          {addr.line2 && <p>{addr.line2}</p>}
                          <p>
                            {addr.city}, {addr.state} -{" "}
                            <strong>{addr.pincode}</strong>
                          </p>
                          <p className="mt-1 font-medium text-cinnamon-700">
                            Phone: +91 {addr.phone}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              {showNewAddressForm && (
                <form
                  onSubmit={handleSubmit(onSaveAddress)}
                  className="mt-6 space-y-4 rounded-2xl border border-sand-300 bg-cream-100/70 p-5"
                  noValidate
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-semibold text-cinnamon-700">
                      {t("addNewAddress")}
                    </h3>
                    {addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowNewAddressForm(false)}
                        className="text-xs font-semibold text-cinnamon-500 hover:underline"
                      >
                        {tCommon("cancel")}
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="addr-name"
                        className="mb-1 block text-xs font-semibold text-cinnamon-700"
                      >
                        {tAccount("form.fullName")}
                      </label>
                      <Input
                        id="addr-name"
                        {...register("fullName")}
                        placeholder={tAccount("form.fullName")}
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-chili-600">
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="addr-phone"
                        className="mb-1 block text-xs font-semibold text-cinnamon-700"
                      >
                        {tAccount("form.phone")}
                      </label>
                      <Input
                        id="addr-phone"
                        inputMode="numeric"
                        maxLength={10}
                        {...register("phone")}
                        placeholder="9820012345"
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
                      htmlFor="addr-line1"
                      className="mb-1 block text-xs font-semibold text-cinnamon-700"
                    >
                      {tAccount("form.line1")}
                    </label>
                    <Input
                      id="addr-line1"
                      {...register("line1")}
                      placeholder={tAccount("form.line1")}
                    />
                    {errors.line1 && (
                      <p className="mt-1 text-xs text-chili-600">
                        {errors.line1.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="addr-line2"
                      className="mb-1 block text-xs font-semibold text-cinnamon-700"
                    >
                      {tAccount("form.line2")}
                    </label>
                    <Input
                      id="addr-line2"
                      {...register("line2")}
                      placeholder={tAccount("form.line2")}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="addr-city"
                        className="mb-1 block text-xs font-semibold text-cinnamon-700"
                      >
                        {tAccount("form.city")}
                      </label>
                      <Input
                        id="addr-city"
                        {...register("city")}
                        placeholder={tAccount("form.city")}
                      />
                      {errors.city && (
                        <p className="mt-1 text-xs text-chili-600">
                          {errors.city.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="addr-state"
                        className="mb-1 block text-xs font-semibold text-cinnamon-700"
                      >
                        {tAccount("form.state")}
                      </label>
                      <select
                        id="addr-state"
                        {...register("state")}
                        className="flex h-11 w-full rounded-xl border border-input bg-cream-50 px-3 text-sm text-cinnamon-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-500"
                      >
                        {INDIAN_STATES_AND_UTS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      {errors.state && (
                        <p className="mt-1 text-xs text-chili-600">
                          {errors.state.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="addr-pincode"
                        className="mb-1 block text-xs font-semibold text-cinnamon-700"
                      >
                        {tAccount("form.pincode")}
                      </label>
                      <Input
                        id="addr-pincode"
                        inputMode="numeric"
                        maxLength={6}
                        {...register("pincode")}
                        placeholder="400028"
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
                    {tAccount("form.setDefault")}
                  </label>

                  <Button type="submit" disabled={savingAddress}>
                    {savingAddress ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {tAccount("savingProfile")}
                      </>
                    ) : (
                      t("saveNewAddress")
                    )}
                  </Button>
                </form>
              )}

              <div className="mt-6 flex justify-end border-t border-sand-200 pt-4">
                <Button
                  type="button"
                  size="lg"
                  disabled={!selectedAddress}
                  onClick={() => setStep(2)}
                >
                  {t("deliverToThis")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </section>
          )}

          {step === 2 && selectedAddress && (
            <section className="space-y-6 rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-cinnamon-700">
                  {t("reviewTitle")}
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-chili-500 hover:underline"
                >
                  {t("backToAddress")}
                </button>
              </div>

              {/* Delivery address card */}
              <div className="flex items-start gap-3 rounded-2xl border border-sand-200 bg-cream-100/70 p-4 text-sm">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-chili-500" />
                <div>
                  <p className="font-semibold text-cinnamon-700">
                    Delivering to {selectedAddress.fullName} (+91{" "}
                    {selectedAddress.phone})
                  </p>
                  <p className="mt-0.5 text-cinnamon-600">
                    {selectedAddress.line1}
                    {selectedAddress.line2
                      ? `, ${selectedAddress.line2}`
                      : ""}, {selectedAddress.city}, {selectedAddress.state} -{" "}
                    {selectedAddress.pincode}
                  </p>
                  <p className="mt-1 text-xs text-cardamom-700">
                    Via {siteConfig.delivery.carrier} &bull;{" "}
                    {siteConfig.delivery.estimatedDays}
                  </p>
                </div>
              </div>

              {/* Items review */}
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-cinnamon-500">
                  Spice Packs ({items.length})
                </h3>
                <ul className="divide-y divide-sand-200 rounded-2xl border border-sand-200 bg-cream-50/50">
                  {items.map((item) => {
                    const isBlend =
                      item.kind === "blend" || Boolean(item.customBlendId);
                    return (
                    <li
                      key={getCartItemKey(item)}
                      className="flex items-start justify-between gap-4 p-3.5"
                    >
                      <div className="flex flex-1 items-start gap-3">
                        <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                          <SpiceImage
                            src={item.imageUrl}
                            alt={item.productName}
                            fill
                            sizes="60px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          {isBlend ? (
                            <>
                              <BlendCartLineDetails
                                item={item}
                                showEditLink={false}
                              />
                              <p className="mt-0.5 text-xs text-cinnamon-400">
                                &times; {item.quantity}
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="font-serif text-sm font-semibold text-cinnamon-700">
                                {item.productName}
                              </p>
                              <p className="text-xs text-cinnamon-400">
                                {formatWeight(item.weightGram, locale)} &times;{" "}
                                {item.quantity}
                              </p>
                            </>
                          )}
                        </div>
                      </div>

                      <span className="shrink-0 font-serif text-sm font-bold text-cinnamon-700">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>
                    </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-cinnamon-500">
                  {t("paymentTitle")}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-2xl border-2 border-chili-500 bg-chili-50/40 p-4">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-chili-500" />
                    <div>
                      <p className="font-semibold text-cinnamon-700">
                        {t("razorpayLabel")}
                      </p>
                    </div>
                  </div>

                  <div
                    aria-disabled="true"
                    className="flex cursor-not-allowed items-start gap-3 rounded-2xl border border-sand-300 bg-sand-100/70 p-4 opacity-60"
                  >
                    <Truck className="mt-0.5 h-5 w-5 shrink-0 text-cinnamon-400" />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-cinnamon-600">
                          {t("codLabel")}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-cinnamon-400">
                        {t("codDisabled")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-sand-200 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  {tCommon("back")}
                </Button>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => setStep(3)}
                >
                  {t("continueToPayment")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </section>
          )}

          {step === 3 && selectedAddress && (
            <section className="space-y-6 rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
              <div>
                <h2 className="font-serif text-2xl font-bold text-cinnamon-700">
                  {t("paymentTitle")}
                </h2>
              </div>

              {!phoneVerified ? (
                <div className="space-y-4 rounded-2xl border border-turmeric-300 bg-turmeric-50/70 p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-chili-500 text-cream-50">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-bold text-cinnamon-700">
                        {t("verifyPhoneTitle")}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-cinnamon-600">
                        {t("verifyPhoneDesc")}
                      </p>
                    </div>
                  </div>

                  {verifyError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-chili-200 bg-chili-50 px-3.5 py-2.5 text-xs font-medium text-chili-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{verifyError}</span>
                    </div>
                  )}

                  {!verifyOtpSent ? (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="flex-1">
                        <label
                          htmlFor="checkout-verify-phone"
                          className="mb-1 block text-xs font-semibold text-cinnamon-700"
                        >
                          {tAuth("phoneLabel")}
                        </label>
                        <div className="relative flex items-center">
                          <span className="pointer-events-none absolute left-3 inline-flex items-center gap-1 border-r border-sand-300 pr-2 text-xs font-bold text-cinnamon-700">
                            <Phone className="h-3.5 w-3.5 text-cinnamon-500" />
                            +91
                          </span>
                          <Input
                            id="checkout-verify-phone"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            placeholder={tAuth("phonePlaceholder")}
                            value={verifyPhoneInput}
                            onChange={(e) =>
                              setVerifyPhoneInput(
                                e.target.value.replace(/\D/g, "").slice(0, 10)
                              )
                            }
                            className="bg-cream-50 pl-[4.5rem]"
                            disabled={verifyLoading}
                          />
                        </div>
                      </div>

                      <Button
                        type="button"
                        disabled={verifyLoading}
                        onClick={() => void requestCheckoutVerifyOtp(false)}
                      >
                        {verifyLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            {tAuth("sendingOtp")}
                          </>
                        ) : (
                          tAuth("sendOtp")
                        )}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-cinnamon-700">
                          {tAuth("otpSentTo", { phone: verifyPhoneInput })}
                        </span>
                        <button
                          type="button"
                          disabled={verifyLoading}
                          onClick={() => {
                            setVerifyOtpSent(false);
                            setVerifyOtpCode("");
                            setVerifyError(null);
                          }}
                          className="font-semibold text-chili-600 hover:underline"
                        >
                          {tAuth("changeNumber")}
                        </button>
                      </div>

                      <OtpDigitInput
                        value={verifyOtpCode}
                        onChange={(next) => {
                          if (verifyError) setVerifyError(null);
                          setVerifyOtpCode(next);
                        }}
                        onComplete={(fullOtp) => {
                          void submitCheckoutVerifyOtp(fullOtp);
                        }}
                        disabled={verifyLoading}
                        hasError={Boolean(verifyError)}
                        ariaLabelPrefix={tAuth("otpDigitPrefix")}
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        {verifyResendSeconds > 0 ? (
                          <span className="text-cinnamon-500">
                            {tAuth("resendIn", { seconds: verifyResendSeconds })}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={verifyLoading}
                            onClick={() => void requestCheckoutVerifyOtp(true)}
                            className="font-semibold text-chili-600 hover:underline"
                          >
                            {tAuth("resendOtp")}
                          </button>
                        )}

                        <Button
                          type="button"
                          size="sm"
                          disabled={verifyLoading || verifyOtpCode.length < 6}
                          onClick={() =>
                            void submitCheckoutVerifyOtp(verifyOtpCode)
                          }
                        >
                          {verifyLoading ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              {t("verifyingPhoneBtn")}
                            </>
                          ) : (
                            t("verifyPhoneBtn")
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {verifiedPhone && (
                    <div className="inline-flex items-center gap-2 rounded-full border border-cardamom-200 bg-cardamom-50 px-3.5 py-1.5 text-xs font-semibold text-cardamom-700">
                      <CheckCircle2 className="h-4 w-4 text-cardamom-600" />
                      {t("phoneVerifiedBadge", { phone: verifiedPhone })}
                    </div>
                  )}

                  <div className="rounded-2xl border border-turmeric-300/80 bg-turmeric-50/60 p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-chili-500 text-cream-50">
                          <CreditCard className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-serif text-lg font-bold text-cinnamon-700">
                            {t("payNow", { amount: formatInr(totalPaise) })}
                          </p>
                          <p className="text-xs text-cinnamon-500">
                            {selectedAddress.city} - {selectedAddress.pincode}
                          </p>
                        </div>
                      </div>
                      <Badge variant="cardamom">
                        <Lock className="h-3 w-3" />
                        Razorpay
                      </Badge>
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-sand-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  disabled={paying || verifyLoading}
                  onClick={() => setStep(2)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t("backToReview")}
                </Button>

                {phoneVerified && (
                  <Button
                    type="button"
                    size="lg"
                    disabled={paying}
                    onClick={() => void handleStartPayment()}
                    className="sm:min-w-[240px]"
                  >
                    {paying ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t("paying")}
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        {t("payNow", { amount: formatInr(totalPaise) })}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-sand-300 bg-card p-6 shadow-warm">
            <h2 className="font-serif text-xl font-bold text-cinnamon-700">
              {tCart("orderSummary")}
            </h2>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-cinnamon-600">
                <dt>{tCart("itemsSubtotal")}</dt>
                <dd>{formatInr(subtotalPaise)}</dd>
              </div>
              <div className="flex justify-between text-cinnamon-600">
                <dt>{tCart("parcelWeight")}</dt>
                <dd>{formatWeight(totalWeightGram, locale)}</dd>
              </div>
              <div className="flex justify-between text-cinnamon-600">
                <dt>{tCart("indiaPostShipping")}</dt>
                <dd>
                  {shippingPaise === 0 ? (
                    <span className="font-semibold text-cardamom-600">
                      {tCommon("free")}
                    </span>
                  ) : (
                    formatInr(shippingPaise)
                  )}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sand-200 pt-3 font-serif text-lg font-bold text-cinnamon-700">
                <dt>{tCart("total")}</dt>
                <dd>{formatInr(totalPaise)}</dd>
              </div>
            </dl>

            <div className="mt-5 space-y-2 rounded-xl border border-sand-200 bg-cream-100 p-3.5 text-xs text-cinnamon-500">
              <p className="font-semibold text-cinnamon-700">
                India Post Shipping Slabs
              </p>
              <p>
                Free above{" "}
                {formatInr(shippingConfig.freeShippingAbovePaise)}. Under that,{" "}
                {formatInr(shippingConfig.baseShippingPaise)} up to 500g +{" "}
                {formatInr(shippingConfig.per500gAdditionalPaise)} per extra
                500g slab.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
