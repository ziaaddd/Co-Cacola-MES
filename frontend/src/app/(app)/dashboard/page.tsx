import { Suspense } from "react";
import Skeleton from "@/components/ui/Skeleton";
import { FactoryGridSkeleton } from "@/components/features/dashboard/FactoryGrid";
import DashboardPlaceholder from "@/components/auth/DashboardPlaceholder";

export const instant = false;

function DashboardFallback() {
  return (
    <>
      <div className="mb-5 flex min-h-9 items-center justify-between gap-3">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="size-9 rounded-pill" />
      </div>
      <FactoryGridSkeleton />
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardPlaceholder />
    </Suspense>
  );
}
