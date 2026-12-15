import { StoreHeader } from "@/components/shared/store-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function ShopLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="container flex-1 py-8 md:py-12">
        <Skeleton className="mb-8 h-36 w-full rounded-2xl" />
        <Skeleton className="mb-6 h-16 w-full rounded-2xl" />
        <div className="mb-8 flex gap-2">
          <Skeleton className="h-9 w-28 rounded-full" />
          <Skeleton className="h-9 w-32 rounded-full" />
          <Skeleton className="h-9 w-32 rounded-full" />
          <Skeleton className="h-9 w-36 rounded-full" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-sand-300 bg-card"
            >
              <Skeleton className="aspect-[4/5] w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <div className="flex gap-1.5 pt-2">
                  <Skeleton className="h-6 w-11" />
                  <Skeleton className="h-6 w-11" />
                  <Skeleton className="h-6 w-11" />
                </div>
                <div className="flex items-center justify-between pt-3">
                  <Skeleton className="h-7 w-20" />
                  <Skeleton className="h-9 w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
