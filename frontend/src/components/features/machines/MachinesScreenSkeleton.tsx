"use client";

import PageHeader from "@/components/layout/PageHeader";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import useAuth from "@/hooks/useAuth";

export function MachinesResultsSkeleton() {
  return (
    <Card title="Machines" className="@container">
      <div className="hidden @[720px]:block">
        <div className="border-b border-line py-3">
          <Skeleton className="h-4 w-full" />
        </div>
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="flex h-[60px] items-center border-b border-line px-3"
          >
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 @[720px]:hidden">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-40 rounded-card" />
        ))}
      </div>
      <div className="mt-4 flex justify-between gap-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-9 w-64 rounded-pill" />
      </div>
    </Card>
  );
}

export default function MachinesScreenSkeleton() {
  const { user } = useAuth();
  const filterCount = user?.role === "admin" ? 4 : 3;

  return (
    <section
      className="@container min-w-0 space-y-4"
      aria-label="Loading machines"
    >
      <PageHeader title="Machines" hideTitle />
      <h1 className="sr-only">Machines</h1>
      <Card title="Filters">
        <div className="grid grid-cols-1 gap-3 @[480px]:grid-cols-2 @[900px]:grid-cols-4">
          {Array.from({ length: filterCount }, (_, index) => (
            <Skeleton key={index} className="h-11 rounded-lg" />
          ))}
        </div>
      </Card>
      <div className="flex flex-wrap gap-2" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-10 w-24 rounded-pill" />
        ))}
      </div>
      <MachinesResultsSkeleton />
    </section>
  );
}
