"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { zodResolver } from "@hookform/resolvers/zod";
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
  Plus,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { SpiceImage } from "@/components/shared/spice-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";
import { formatInr, formatWeight } from "@/lib/format";
import { INDIAN_STATES_AND_UTS } from "@/lib/indian-states";
import {
  calculateShippingPaise,
  type ShippingRatesConfig,
} from "@/lib/shipping";
import { useActiveCartItems, useCartStore } from "@/store/cart-store";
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
}: {
  initialAddresses: SavedAddressItem[];
  shippingConfig: ShippingRatesConfig;
  razorpayKeyId: string;
  userDefaultName: string;
  userDefaultPhone: string;
}) {
  const router = useRouter();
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

  React.useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined" && window.Razorpay) {
      setRazorpayLoaded(true);
    }
  }, []);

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
  const shippingPaise = calculateShippingPaise({
    subtotalPaise,
    totalWeightGram,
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
      // Send ONLY variantIds, quantities, and addressId — server calculates prices & shipping
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddress.id,
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const orderData = await res.json().catch(() => ({}));
      if (!res.ok) {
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
        theme: {
          color: "#B3261E",
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
            toast.info(
              "Payment cancelled. You can retry whenever you're ready."
            );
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
              toast.error(
                "One of the items went out of stock during payment. Your order has been flagged for an automatic refund."
              );
            } else {
              toast.success("Payment confirmed! Your masale are being packed.");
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
        Preparing secure checkout...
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
          Your Spice Bag is Empty
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-cinnamon-500">
          Add masale to your bag before checking out.
        </p>
        <Button asChild className="mt-6">
          <Link href="/shop">Browse Masale</Link>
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
            { num: 1 as const, label: "Address" },
            { num: 2 as const, label: "Review" },
            { num: 3 as const, label: "Pay" },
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
                    1. Select India Post Delivery Address
                  </h2>
                  <p className="mt-1 text-sm text-cinnamon-500">
                    Choose a saved address or add a new Indian pincode address.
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
                    Add New Address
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
                      New Delivery Address
                    </h3>
                    {addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowNewAddressForm(false)}
                        className="text-xs font-semibold text-cinnamon-500 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="addr-name"
                        className="mb-1 block text-xs font-semibold text-cinnamon-700"
                      >
                        Full Name
                      </label>
                      <Input
                        id="addr-name"
                        {...register("fullName")}
                        placeholder="Recipient full name"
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
                        10-Digit Mobile Number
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
                      Flat / House No., Building, Street
                    </label>
                    <Input
                      id="addr-line1"
                      {...register("line1")}
                      placeholder="402, Saffron Residency, MG Road"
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
                      Landmark / Area{" "}
                      <span className="font-normal text-cinnamon-400">
                        (optional)
                      </span>
                    </label>
                    <Input
                      id="addr-line2"
                      {...register("line2")}
                      placeholder="Near Post Office / Temple"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="addr-city"
                        className="mb-1 block text-xs font-semibold text-cinnamon-700"
                      >
                        City / Town
                      </label>
                      <Input
                        id="addr-city"
                        {...register("city")}
                        placeholder="Mumbai"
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
                        State / UT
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
                        6-Digit Pincode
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
                    Make this my default India Post delivery address
                  </label>

                  <Button type="submit" disabled={savingAddress}>
                    {savingAddress ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save & Use This Address"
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
                  Continue to Review
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </section>
          )}

          {step === 2 && selectedAddress && (
            <section className="space-y-6 rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-cinnamon-700">
                  2. Review Order &amp; Payment Method
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-chili-500 hover:underline"
                >
                  Change address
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
                  {items.map((item) => (
                    <li
                      key={item.variantId}
                      className="flex items-center justify-between gap-4 p-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                          <SpiceImage
                            src={item.imageUrl}
                            alt={item.productName}
                            fill
                            sizes="60px"
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-serif text-sm font-semibold text-cinnamon-700">
                            {item.productName}
                          </p>
                          <p className="text-xs text-cinnamon-400">
                            {formatWeight(item.weightGram)} &times;{" "}
                            {item.quantity}
                          </p>
                        </div>
                      </div>

                      <span className="font-serif text-sm font-bold text-cinnamon-700">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Payment method choice (COD disabled for launch) */}
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-cinnamon-500">
                  Payment Method
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-2xl border-2 border-chili-500 bg-chili-50/40 p-4">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-chili-500" />
                    <div>
                      <p className="font-semibold text-cinnamon-700">
                        Razorpay Online Payment
                      </p>
                      <p className="mt-0.5 text-xs text-cinnamon-500">
                        UPI (GPay, PhonePe, Paytm), Cards, RuPay &amp; NetBanking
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
                          Cash on Delivery (COD)
                        </p>
                        <Badge variant="outline">Coming Soon</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-cinnamon-400">
                        Currently disabled for small-batch India Post parcels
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
                  Back
                </Button>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => setStep(3)}
                >
                  Continue to Payment
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </section>
          )}

          {step === 3 && selectedAddress && (
            <section className="space-y-6 rounded-2xl border border-sand-300 bg-card p-6 shadow-sm">
              <div>
                <h2 className="font-serif text-2xl font-bold text-cinnamon-700">
                  3. Complete Secure Payment
                </h2>
                <p className="mt-1 text-sm text-cinnamon-500">
                  Your order total and India Post shipping fee are verified
                  server-side before launching Razorpay Checkout.
                </p>
              </div>

              <div className="rounded-2xl border border-turmeric-300/80 bg-turmeric-50/60 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-chili-500 text-cream-50">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-serif text-lg font-bold text-cinnamon-700">
                        Pay {formatInr(totalPaise)}
                      </p>
                      <p className="text-xs text-cinnamon-500">
                        Delivering to {selectedAddress.city} -{" "}
                        {selectedAddress.pincode}
                      </p>
                    </div>
                  </div>
                  <Badge variant="cardamom">
                    <Lock className="h-3 w-3" />
                    Razorpay 256-bit
                  </Badge>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-sand-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  disabled={paying}
                  onClick={() => setStep(2)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Review
                </Button>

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
                      Opening Razorpay...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Pay {formatInr(totalPaise)} Now
                    </>
                  )}
                </Button>
              </div>
            </section>
          )}
        </div>

        {/* Right Sticky Order Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-sand-300 bg-card p-6 shadow-warm">
            <h2 className="font-serif text-xl font-bold text-cinnamon-700">
              Price Breakdown
            </h2>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-cinnamon-600">
                <dt>Subtotal ({items.length} packs)</dt>
                <dd>{formatInr(subtotalPaise)}</dd>
              </div>
              <div className="flex justify-between text-cinnamon-600">
                <dt>Total spice weight</dt>
                <dd>{formatWeight(totalWeightGram)}</dd>
              </div>
              <div className="flex justify-between text-cinnamon-600">
                <dt>India Post shipping</dt>
                <dd>
                  {shippingPaise === 0 ? (
                    <span className="font-semibold text-cardamom-600">
                      FREE
                    </span>
                  ) : (
                    formatInr(shippingPaise)
                  )}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sand-200 pt-3 font-serif text-lg font-bold text-cinnamon-700">
                <dt>Payable Total</dt>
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
