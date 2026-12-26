"use client";

import PageHeader from "@/components/layout/PageHeader";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import LinePlanCardSkeleton from "@/components/features/planning/LinePlanCardSkeleton";
import useAuth from "@/hooks/useAuth";

export default function PlanningScreenSkeleton() {
  const { user } = useAuth();
  const filterCount = user?.role === "admin" ? 2 : 1;

  return (
    <section
      className="@container min-w-0 space-y-4"
      aria-label="Loading planning"
    >
      <PageHeader title="Planning" hideTitle />
      <h1 className="sr-only">Planning</h1>
      <Card title="Filters">
        <div className="grid grid-cols-1 gap-3 @[600px]:grid-cols-2">
          {Array.from({ length: filterCount }, (_, index) => (
            <Skeleton key={index} className="h-11 rounded-lg" />
          ))}
        </div>
      </Card>
      <div className="flex flex-wrap gap-2" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-10 w-28 rounded-pill" />
        ))}
      </div>
      <div className="space-y-4">
        <LinePlanCardSkeleton />
        <LinePlanCardSkeleton />
        <LinePlanCardSkeleton />
      </div>
    </section>
  );
}
