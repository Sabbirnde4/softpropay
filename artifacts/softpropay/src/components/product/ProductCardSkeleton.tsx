import { Skeleton } from "@/components/ui/skeleton";

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card sm:rounded-2xl">
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="space-y-2 p-3 sm:space-y-3 sm:p-5">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="hidden h-3 w-full sm:block" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-8 w-14 rounded-md sm:w-20" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={className || "product-grid"}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
