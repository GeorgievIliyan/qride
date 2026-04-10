import { Car, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function SkeletonFieldCard() {
  return (
    <Card className="shadow-sm">
      <CardContent className="flex items-center gap-4 py-4 px-5">
        <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-20 rounded" />
          <Skeleton className="h-4 w-32 rounded" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function CheckLoading() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-10 space-y-8">

        {/* header skeleton */}
        <Card className="shadow-sm">
          <CardContent className="flex items-center gap-4 py-5 px-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
              <Car className="h-6 w-6 text-primary" aria-hidden="true" />
            </span>
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-48 rounded" />
              <Skeleton className="h-3.5 w-36 rounded" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </CardContent>
        </Card>

        {/* owner details skeleton */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Info className="h-4 w-4 text-primary" aria-hidden="true" />
            </span>
            <Skeleton className="h-4 w-28 rounded" />
          </div>
          <div className="grid gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonFieldCard key={i} />
            ))}
          </div>
        </section>

        {/* vehicle details skeleton */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Car className="h-4 w-4 text-primary" aria-hidden="true" />
              </span>
              <Skeleton className="h-4 w-28 rounded" />
            </div>
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
          <div className="grid gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonFieldCard key={i} />
            ))}
          </div>
        </section>

      </div>
    </main>
  );
}
