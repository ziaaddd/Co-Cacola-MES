"use client";

import MetricChartsRail from "@/components/features/shared/MetricChartsRail";
import Skeleton from "@/components/ui/Skeleton";
import LossTree from "@/components/widgets/LossTree";
import PerformanceCard from "@/components/widgets/PerformanceCard";
import ProductionCard from "@/components/widgets/ProductionCard";
import TimelineBar from "@/components/widgets/TimelineBar";
import UsageCard from "@/components/widgets/UsageCard";

export function FactoryContentSkeleton() {
  return (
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
        <UsageCard
          energyPerLiter={null}
          energyPerBottle={null}
          waterPerLiter={null}
          waterPerBottle={null}
          isLoading
        />
      </div>
      <div className="min-w-0 @[1100px]:col-start-2 @[1100px]:row-start-1 @[1100px]:row-span-2">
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
      <div className="min-w-0 @[1100px]:col-start-1 @[1100px]:row-start-2">
        <LossTree
          onPercent={null}
          offPercent={null}
          losses={{}}
          isLoading
        />
      </div>
      <div className="min-w-0 @[1100px]:col-start-1 @[1100px]:row-start-3">
        <TimelineBar
          rows={[]}
          rangeStart=""
          rangeEnd=""
          isLoading
        />
      </div>
    </div>
  );
}

export default function FactoryScreenSkeleton() {
  return (
    <section className="@container min-w-0 space-y-4" aria-label="Loading factory">
      <div className="mb-5 flex min-h-9 items-center justify-between gap-3">
        <Skeleton className="h-4 w-56" />
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-pill" />
        </div>
      </div>
      <FactoryContentSkeleton />
    </section>
  );
}
