import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package, Truck } from "lucide-react";
import { auth } from "@/auth";
import { Footer } from "@/components/landing/footer";
import { StoreHeader } from "@/components/shared/store-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatInr, formatWeight } from "@/lib/format";
import { db } from "@/server/db";

export const metadata: Metadata = {
  title: "My Orders",
  description: "View your Jaydhan Masale order history, India Post tracking, and GST invoices.",
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/orders");
  }

  const orders = await db.order.findMany({
    where: { userId: session.user.id },
    include: {
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="container max-w-5xl flex-1 py-8 md:py-12">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chili-500">
            Order History
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-cinnamon-700 sm:text-4xl">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-cinnamon-500">
            Track your India Post parcels and download GST invoices.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-sand-300 bg-card p-12 text-center shadow-sm">
            <Package className="mx-auto h-10 w-10 text-cinnamon-400" />
            <h2 className="mt-4 font-serif text-2xl font-bold text-cinnamon-700">
              No Orders Yet
            </h2>
            <p className="mt-2 text-sm text-cinnamon-500">
              Your confirmed spice orders and India Post tracking numbers will
              appear here.
            </p>
            <Button asChild className="mt-6">
              <Link href="/shop">Shop Masale</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-300 bg-card p-5 shadow-sm transition-shadow hover:shadow-warm sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-serif text-lg font-bold text-cinnamon-700">
                      {order.orderNumber}
                    </span>
                    <Badge
                      variant={
                        order.status === "CANCELLED"
                          ? "chili"
                          : order.status === "DELIVERED" || order.status === "PAID"
                            ? "cardamom"
                            : "turmeric"
                      }
                    >
                      {order.status.replace(/_/g, " ")}
                    </Badge>
                    {order.trackingNumber && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-sand-300 bg-cream-100 px-2.5 py-0.5 text-xs font-medium text-cinnamon-600">
                        <Truck className="h-3 w-3 text-chili-500" />
                        {order.trackingNumber}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-cinnamon-500">
                    Placed{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    &bull; {order.items.length} item(s) &bull;{" "}
                    {formatWeight(order.totalWeightGram)} &bull; Total{" "}
                    <strong className="text-cinnamon-700">
                      {formatInr(order.total)}
                    </strong>
                  </p>

                  <p className="text-xs text-cinnamon-400">
                    {order.items
                      .map(
                        (i) =>
                          `${i.productNameSnapshot} (${formatWeight(i.weightGramSnapshot)} × ${i.quantity})`
                      )
                      .join(", ")}
                  </p>
                </div>

                <Button asChild variant="outline" size="sm" className="shrink-0">
                  <Link href={`/orders/${order.id}`}>
                    View Order &amp; Invoice
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
