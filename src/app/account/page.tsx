import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AccountClient } from "@/components/account/account-client";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { db } from "@/server/db";
import { listUserAddresses } from "@/server/services/address-service";

export const metadata: Metadata = {
  title: "Account & Addresses",
  description:
    "Manage your Jaydhan Masale profile and saved India Post delivery addresses.",
};

export default async function AccountPage() {
  const session = await auth();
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
            Customer Account
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
            Profile &amp; Saved Addresses
          </h1>
        </div>

        <AccountClient
          profile={{
            id: user.id,
            name: user.name,
            phone: user.phone,
            email: user.email,
            role: user.role,
            createdAtIso: user.createdAt.toISOString(),
          }}
          initialAddresses={addresses}
        />
      </main>
      <Footer />
    </div>
  );
}
