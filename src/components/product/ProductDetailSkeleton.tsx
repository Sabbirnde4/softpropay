import { Skeleton } from "@/components/ui/skeleton";

export function ProductDetailSkeleton() {
  return (
    <div className="pb-28 lg:pb-10">
      <div className="container-page pt-6">
        <Skeleton className="mb-4 h-3 w-48" />
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <Skeleton className="aspect-[5/4] w-full rounded-2xl sm:aspect-square" />
          <div className="space-y-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="space-y-2 pt-4">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
            <div className="flex gap-2 pt-4">
              <Skeleton className="h-11 flex-1 rounded-md" />
              <Skeleton className="h-11 flex-1 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
