"use client";

import ActivityChart from "@/components/widgets/ActivityChart";
import LineMachinesCard from "@/components/widgets/LineMachinesCard";
import MetricChartsRail from "@/components/features/shared/MetricChartsRail";
import PerformanceCard from "@/components/widgets/PerformanceCard";
import PowerCard from "@/components/widgets/PowerCard";
import ProductionCard from "@/components/widgets/ProductionCard";
import SkuBreakdown from "@/components/widgets/SkuBreakdown";
import TimelineBar from "@/components/widgets/TimelineBar";
import Skeleton from "@/components/ui/Skeleton";

const skeletonDate = "2026-01-01T00:00:00.000Z";

function LineContentSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex min-h-11 flex-wrap items-center gap-4 rounded-card bg-surface px-4 py-3 shadow-card">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="h-12 rounded-card bg-surface p-3 shadow-card" aria-hidden="true">
        <Skeleton className="h-6 w-64" />
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4 @[1100px]:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4 @[1100px]:col-start-1 @[1100px]:row-start-1">
          <ProductionCard
            bottles={null}
            packs={null}
            pallets={null}
            isLoading
          />
          <PerformanceCard
            oee={null}
            availability={null}
            performance={null}
            quality={null}
            isLoading
          />
          <PowerCard kWh={null} powerFactor={null} isLoading />
        </div>
        <div className="min-w-0 @[1100px]:col-start-1 @[1100px]:row-start-2">
          <ActivityChart points={[]} interval="hour" isLoading />
        </div>
        <div className="min-w-0 @[1100px]:col-start-2 @[1100px]:row-start-1 @[1100px]:row-span-4">
          <MetricChartsRail
            series={[]}
            summary={{
              cycleTime: null,
              speed: null,
              uptimeAverage: null,
            }}
            interval="hour"
            isLoading
          />
        </div>
        <div className="min-w-0 @[1100px]:col-start-1 @[1100px]:row-start-3">
          <TimelineBar
            rows={[]}
            rangeStart={skeletonDate}
            rangeEnd="2026-01-02T00:00:00.000Z"
            isLoading
          />
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4 @[800px]:grid-cols-2 @[1100px]:col-start-1 @[1100px]:row-start-4">
          <LineMachinesCard
            machines={[]}
            factoryId=""
            lineId=""
            isLoading
          />
          <SkuBreakdown items={[]} isLoading />
        </div>
      </div>
    </div>
  );
}

export default function LineScreenSkeleton() {
  return (
    <section className="@container min-w-0 space-y-5" aria-label="Loading line">
      <div className="mb-5 flex min-h-9 items-center justify-between gap-3">
        <Skeleton className="h-4 w-56" />
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-pill" />
        </div>
      </div>
      <LineContentSkeleton />
    </section>
  );
}

export { LineContentSkeleton };
