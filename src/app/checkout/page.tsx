import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { CheckoutClient } from "@/components/checkout/checkout-client";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { db } from "@/server/db";
import { listUserAddresses } from "@/server/services/address-service";
import { getStoreShippingConfig } from "@/server/services/catalog-service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("checkout");
  return {
    title: t("title"),
    description: t("eyebrow"),
  };
}

export default async function CheckoutPage() {
  const [session, t] = await Promise.all([
    auth(),
    getTranslations("checkout"),
  ]);
  if (!session?.user) {
    redirect("/cart?login=1&callbackUrl=/checkout");
  }

  const [addresses, shippingConfig, dbUser] = await Promise.all([
    listUserAddresses(session.user.id),
    getStoreShippingConfig(),
    db.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, phone: true, phoneVerifiedAt: true },
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-6xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
              {t("eyebrow")}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
              {t("title")}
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
            userDefaultName={dbUser?.name || session.user.name || ""}
            userDefaultPhone={dbUser?.phone || session.user.phone || ""}
            initialPhoneVerified={Boolean(dbUser?.phoneVerifiedAt)}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
