import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CheckoutClient } from "@/components/checkout/checkout-client";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { listUserAddresses } from "@/server/services/address-service";
import { getStoreShippingConfig } from "@/server/services/catalog-service";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description:
    "Confirm your India Post delivery address and complete payment via Razorpay.",
};

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/cart?login=1&callbackUrl=/checkout");
  }

  const [addresses, shippingConfig] = await Promise.all([
    listUserAddresses(session.user.id),
    getStoreShippingConfig(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-6xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
              India Post &bull; Razorpay Checkout
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
              Checkout
            </h1>
          </div>

          <CheckoutClient
            initialAddresses={addresses}
            shippingConfig={{
              freeShippingAbovePaise: shippingConfig.freeShippingAbovePaise,
              baseShippingPaise: shippingConfig.baseShippingPaise,
              per500gAdditionalPaise: shippingConfig.per500gAdditionalPaise,
            }}
            razorpayKeyId={process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? ""}
            userDefaultName={session.user.name || ""}
            userDefaultPhone={session.user.phone || ""}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
