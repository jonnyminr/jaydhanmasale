import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CartPageClient } from "@/components/cart/cart-page-client";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { getStoreShippingConfig } from "@/server/services/catalog-service";

export const metadata: Metadata = {
  title: "Your Spice Bag",
  description: "Review your selected spice weight packs and India Post shipping estimate.",
};

export default async function CartPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/cart");
  }

  const shippingConfig = await getStoreShippingConfig();

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-6xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
              Pantry Bag
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
              Your Spice Selection
            </h1>
          </div>

          <CartPageClient
            shippingConfig={{
              freeShippingAbovePaise: shippingConfig.freeShippingAbovePaise,
              baseShippingPaise: shippingConfig.baseShippingPaise,
              per500gAdditionalPaise: shippingConfig.per500gAdditionalPaise,
            }}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
