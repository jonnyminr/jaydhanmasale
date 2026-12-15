import { StoreHeader } from "@/components/shared/store-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetailLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="container flex-1 py-8 md:py-12">
        <Skeleton className="mb-6 h-4 w-56" />
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
          </div>
          <div className="space-y-6 lg:col-span-6">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full rounded-2xl" />
            <div className="grid grid-cols-4 gap-2.5">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        </div>
      </main>
    </div>
  );
}
