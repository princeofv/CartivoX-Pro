import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container-fluid py-8">
      {/* Hero skeleton */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10">
        <div className="px-6 py-20 sm:px-12 sm:py-32">
          <Skeleton className="h-12 w-96 max-w-full mb-4" />
          <Skeleton className="h-6 w-64 max-w-full mb-8" />
          <div className="flex gap-4">
            <Skeleton className="h-12 w-40" />
            <Skeleton className="h-12 w-40" />
          </div>
        </div>
      </div>

      {/* Product grid skeleton */}
      <div className="mt-16">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-6 w-1/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
