"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import AuthLoading from "@/components/auth/AuthLoading";
import MetricChartsRail, {
  type MetricChartsSummary,
} from "@/components/features/shared/MetricChartsRail";
import PageHeader from "@/components/layout/PageHeader";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import ForbiddenState from "@/components/ui/ForbiddenState";
import NotFoundState from "@/components/ui/NotFoundState";
import LossTree from "@/components/widgets/LossTree";
import PerformanceCard from "@/components/widgets/PerformanceCard";
import ProductionCard from "@/components/widgets/ProductionCard";
import TimelineBar, {
  type TimelineRow,
} from "@/components/widgets/TimelineBar";
import UsageCard from "@/components/widgets/UsageCard";
import { FactoryContentSkeleton } from "@/components/features/factory/FactoryScreenSkeleton";
import useFactoryDetails from "@/hooks/queries/useFactoryDetails";
import useFactorySeries from "@/hooks/queries/useFactorySeries";
import useFactoryTimeline from "@/hooks/queries/useFactoryTimeline";
import useAuth from "@/hooks/useAuth";
import usePeriod from "@/hooks/usePeriod";
import { ApiError } from "@/services/api";
import type { MetricsSummary } from "@/types/metrics";
import { canAccessFactory, getHomePath } from "@/utils/access";
import {
  computeLossPercentages,
  type LossKey,
} from "@/utils/lossTree";
import { withPeriod } from "@/utils/period";

export interface FactoryScreenProps {
  factoryId: string;
}

function SectionError({
  title,
  error,
  onRetry,
}: {
  title: string;
  error: Error;
  onRetry: () => void;
}) {
  return (
    <Card title={title} className="min-h-56">
      <ErrorState
        title={`Unable to load ${title.toLowerCase()}`}
        message={error.message}
        onRetry={onRetry}
      />
    </Card>
  );
}

function chartSummary(metrics: MetricsSummary): MetricChartsSummary {
  return {
    cycleTime: metrics.cycleTime,
    speed: {
      actual: metrics.speed.actual,
      min: metrics.speed.min,
      max: metrics.speed.max,
    },
    uptimeAverage: metrics.uptimeSplit.on,
  };
}

function lossPercentages(
  metrics: MetricsSummary,
  periodStart: string | undefined,
  periodEnd: string | undefined,
): Record<LossKey, number | null> {
  const periodMinutes =
    periodStart && periodEnd
      ? (Date.parse(periodEnd) - Date.parse(periodStart)) / 60_000
      : Number.NaN;

  if (!Number.isFinite(periodMinutes) || periodMinutes <= 0) {
    return {
      breakdown: null,
      cleansing: null,
      changeover: null,
      idle: null,
      minorStops: null,
      speedLoss: null,
      qualityLoss: null,
    };
  }

  return computeLossPercentages(
    metrics.lossTree,
    periodMinutes,
    metrics.lineCount,
  );
}

export default function FactoryScreen({ factoryId }: FactoryScreenProps) {
  const { user } = useAuth();
  const { period } = usePeriod();

  if (!user) {
    return <AuthLoading />;
  }

  if (!canAccessFactory(user, factoryId)) {
    const homePath = getHomePath(user);
    return (
      <section className="@container min-w-0 space-y-4">
        <PageHeader />
        <ForbiddenState
          homePath={homePath ? withPeriod(homePath, period) : null}
        />
      </section>
    );
  }

  return (
    <AuthorizedFactoryScreen
      factoryId={factoryId}
      period={period}
      homePath={getHomePath(user)}
    />
  );
}

function AuthorizedFactoryScreen({
  factoryId,
  period,
  homePath,
}: FactoryScreenProps & {
  period: ReturnType<typeof usePeriod>["period"];
  homePath: string | null;
}) {
  const details = useFactoryDetails(factoryId, period);
  const header = <PageHeader />;

  if (details.isLoading) {
    return (
      <section className="@container min-w-0 space-y-4">
        {header}
        <FactoryContentSkeleton />
      </section>
    );
  }

  if (details.isError) {
    if (details.error instanceof ApiError && details.error.status === 403) {
      return (
        <section className="@container min-w-0 space-y-4">
          {header}
          <ForbiddenState
            homePath={homePath ? withPeriod(homePath, period) : null}
          />
        </section>
      );
    }

    if (
      details.error instanceof ApiError &&
      (details.error.status === 400 || details.error.status === 404)
    ) {
      return (
        <section className="@container min-w-0 space-y-4">
          {header}
          <NotFoundState />
        </section>
      );
    }

    return (
      <section className="@container min-w-0 space-y-4">
        {header}
        <ErrorState
          title="Unable to load factory"
          message={details.error.message}
          onRetry={() => {
            void details.refetch();
          }}
        />
      </section>
    );
  }

  const factoryDetails = details.data;
  if (!factoryDetails) {
    return (
      <section className="@container min-w-0 space-y-4">
        {header}
        <ErrorState
          title="Unable to load factory"
          message="The factory response did not contain factory details."
          onRetry={() => {
            void details.refetch();
          }}
        />
      </section>
    );
  }

  const { factory, lines, metrics } = factoryDetails;
  if (factory.id !== factoryId) {
    return (
      <section className="@container min-w-0 space-y-4">
        {header}
        <NotFoundState />
      </section>
    );
  }

  return (
    <section className="@container min-w-0 space-y-4">
      {header}
      <h1 className="sr-only">{factory.name}</h1>
      <FactoryDataSections
        factoryId={factoryId}
        period={period}
        lines={lines}
        metrics={metrics}
        detailsMeta={details.meta}
      />
    </section>
  );
}

function FactoryDataSections({
  factoryId,
  period,
  lines,
  metrics,
  detailsMeta,
}: FactoryScreenProps & {
  period: ReturnType<typeof usePeriod>["period"];
  lines: NonNullable<
    ReturnType<typeof useFactoryDetails>["data"]
  >["lines"];
  metrics: MetricsSummary | null;
  detailsMeta: ReturnType<typeof useFactoryDetails>["meta"];
}) {
  const timeline = useFactoryTimeline(factoryId, period);
  const router = useRouter();
  const handleRowClick = useCallback(
    (lineId: string) => {
      const target = `/factories/${encodeURIComponent(factoryId)}/lines/${encodeURIComponent(lineId)}`;
      router.push(withPeriod(target, period));
    },
    [factoryId, period, router],
  );
  const lineTimelines = new Map(
    (timeline.data ?? []).map((item) => [item.lineId, item.statusTimeline]),
  );
  const rows: TimelineRow[] = lines.map((line) => ({
    id: line.id,
    label: line.name,
    events: lineTimelines.get(line.id) ?? [],
  }));
  const hasProductionData =
    metrics !== null && metrics.recordCount > 0;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 @[1100px]:grid-cols-[minmax(0,1fr)_20rem]">
      {hasProductionData && metrics ? (
        <>
          <FactoryMetricSections
            factoryId={factoryId}
            period={period}
            metrics={metrics}
          />
          <div className="min-w-0 @[1100px]:col-start-1 @[1100px]:row-start-2">
            <LossTree
              onPercent={metrics.uptimeSplit.on}
              offPercent={metrics.uptimeSplit.off}
              losses={lossPercentages(
                metrics,
                detailsMeta?.start,
                detailsMeta?.end,
              )}
              minutes={metrics.lossTree}
              isLoading={false}
            />
          </div>
        </>
      ) : (
        <div className="min-w-0 rounded-card bg-surface shadow-card @[1100px]:col-span-2">
          <EmptyState
            title="No production data for this period"
            message="No production data was recorded for the selected period."
          />
        </div>
      )}
      <div
        className={`min-w-0 @[1100px]:col-start-1 ${hasProductionData ? "@[1100px]:row-start-3" : "@[1100px]:row-start-2"}`}
      >
        {timeline.isError ? (
          <SectionError
            title="Time line"
            error={timeline.error}
            onRetry={() => {
              void timeline.refetch();
            }}
          />
        ) : (
          <TimelineBar
            rows={rows}
            rangeStart={timeline.meta?.start ?? detailsMeta?.start ?? ""}
            rangeEnd={timeline.meta?.end ?? detailsMeta?.end ?? ""}
            onRowClick={handleRowClick}
            isLoading={timeline.isLoading}
          />
        )}
      </div>
    </div>
  );
}

function FactoryMetricSections({
  factoryId,
  period,
  metrics,
}: FactoryScreenProps & {
  period: ReturnType<typeof usePeriod>["period"];
  metrics: MetricsSummary;
}) {
  const series = useFactorySeries(factoryId, period);
  const interval =
    series.meta?.interval ?? (period === "last_week" ? "day" : "hour");
  const summary = chartSummary(metrics);

  return (
    <>
      <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4 @[1100px]:col-start-1 @[1100px]:row-start-1">
        <ProductionCard
          bottles={metrics.productionVolume.bottles}
          packs={metrics.productionVolume.packs}
          pallets={metrics.productionVolume.pallets}
          isLoading={false}
        />
        <PerformanceCard
          oee={metrics.oee.overall}
          availability={metrics.oee.availability}
          performance={metrics.oee.performance}
          quality={metrics.oee.quality}
          isLoading={false}
        />
        <UsageCard
          energyPerLiter={metrics.usageKpi.energyPerLiter}
          energyPerBottle={metrics.usageKpi.energyPerBottle}
          waterPerLiter={metrics.usageKpi.waterPerLiter}
          waterPerBottle={metrics.usageKpi.waterPerBottle}
          isLoading={false}
        />
      </div>
      <div className="min-w-0 @[1100px]:col-start-2 @[1100px]:row-start-1 @[1100px]:row-span-2">
        {series.isError ? (
          <SectionError
            title="Metric charts"
            error={series.error}
            onRetry={() => {
              void series.refetch();
            }}
          />
        ) : (
          <MetricChartsRail
            series={series.data ?? []}
            summary={summary}
            interval={interval}
            isLoading={series.isLoading}
          />
        )}
      </div>
    </>
  );
}
