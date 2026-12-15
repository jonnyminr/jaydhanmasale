import { StoreHeader } from "@/components/shared/store-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrdersLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="container max-w-5xl flex-1 py-8 md:py-12">
        <Skeleton className="mb-8 h-16 w-64" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      </main>
    </div>
  );
}
