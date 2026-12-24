import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { AccountClient } from "@/components/account/account-client";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { db } from "@/server/db";
import { listUserAddresses } from "@/server/services/address-service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("account");
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function AccountPage() {
  const [session, t] = await Promise.all([
    auth(),
    getTranslations("account"),
  ]);
  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/account");
  }

  const [user, addresses] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        locale: true,
        createdAt: true,
      },
    }),
    listUserAddresses(session.user.id),
  ]);

  if (!user) {
    redirect("/?login=1&callbackUrl=/account");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="container max-w-6xl flex-1 py-8 md:py-12">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
            {t("eyebrow")}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-cinnamon-500">{t("subtitle")}</p>
        </div>

        <AccountClient
          profile={{
            id: user.id,
            name: user.name ?? "",
            phone: user.phone ?? "",
            email: user.email,
            role: user.role,
            locale: user.locale,
            createdAtIso: user.createdAt.toISOString(),
          }}
          initialAddresses={addresses}
        />
      </main>
      <Footer />
    </div>
  );
}
