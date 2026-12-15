"use client";

import ActivityChart from "@/components/widgets/ActivityChart";
import AuthLoading from "@/components/auth/AuthLoading";
import LineMachinesCard from "@/components/widgets/LineMachinesCard";
import MetricChartsRail from "@/components/features/shared/MetricChartsRail";
import PageHeader from "@/components/layout/PageHeader";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import ForbiddenState from "@/components/ui/ForbiddenState";
import NotFoundState from "@/components/ui/NotFoundState";
import PerformanceCard from "@/components/widgets/PerformanceCard";
import PowerCard from "@/components/widgets/PowerCard";
import ProductionCard from "@/components/widgets/ProductionCard";
import SkuBreakdown from "@/components/widgets/SkuBreakdown";
import TimelineBar from "@/components/widgets/TimelineBar";
import { LineContentSkeleton } from "@/components/features/line/LineScreenSkeleton";
import useAuth from "@/hooks/useAuth";
import useLineDetails from "@/hooks/queries/useLineDetails";
import useLineSeries from "@/hooks/queries/useLineSeries";
import useLineSkus from "@/hooks/queries/useLineSkus";
import useLineTimeline from "@/hooks/queries/useLineTimeline";
import usePeriod from "@/hooks/usePeriod";
import { ApiError } from "@/services/api";
import type { MetricsSummary } from "@/types/metrics";
import { canAccessFactory, getHomePath } from "@/utils/access";
import { withPeriod } from "@/utils/period";
import LineInfoStrip from "./LineInfoStrip";

export interface LineScreenProps {
  factoryId: string;
  lineId: string;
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

function summaryForCharts(metrics: MetricsSummary | null) {
  return {
    cycleTime: metrics?.cycleTime ?? null,
    speed: metrics?.speed
      ? {
          actual: metrics.speed.actual,
          min: metrics.speed.min,
          max: metrics.speed.max,
        }
      : null,
    uptimeAverage: metrics?.uptimeSplit.on ?? null,
  };
}

export default function LineScreen({ factoryId, lineId }: LineScreenProps) {
  const { user } = useAuth();
  const { period } = usePeriod();

  if (!user) {
    return <AuthLoading />;
  }

  if (!canAccessFactory(user, factoryId)) {
    const path = getHomePath(user);
    return (
      <ForbiddenState
        homePath={path ? withPeriod(path, period) : null}
      />
    );
  }

  return (
    <AuthorizedLineScreen
      factoryId={factoryId}
      lineId={lineId}
      period={period}
      homePath={getHomePath(user)}
    />
  );
}

function AuthorizedLineScreen({
  factoryId,
  lineId,
  period,
  homePath,
}: LineScreenProps & {
  period: ReturnType<typeof usePeriod>["period"];
  homePath: string | null;
}) {
  const details = useLineDetails(factoryId, lineId, period);
  const header = <PageHeader />;

  if (details.isLoading) {
    return (
      <section className="@container min-w-0 space-y-5">
        {header}
        <LineContentSkeleton />
      </section>
    );
  }

  if (details.isError) {
    if (details.error instanceof ApiError && details.error.status === 403) {
      return (
        <section>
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
        <section>
          {header}
          <NotFoundState />
        </section>
      );
    }
    return (
      <section>
        {header}
        <ErrorState
          title="Unable to load line"
          message={details.error.message}
          onRetry={() => {
            void details.refetch();
          }}
        />
      </section>
    );
  }

  const lineDetails = details.data;
  if (!lineDetails) {
    return (
      <section>
        {header}
        <ErrorState
          title="Unable to load line"
          message="The line response did not contain line details."
          onRetry={() => {
            void details.refetch();
          }}
        />
      </section>
    );
  }

  const { line, machines, metrics } = lineDetails;
  if (line.id !== lineId || line.factoryId !== factoryId) {
    return (
      <section>
        {header}
        <NotFoundState />
      </section>
    );
  }

  return (
    <section className="@container min-w-0 space-y-4">
      {header}
      <h1 className="sr-only">{line.name}</h1>
      <LineDataSections
        factoryId={factoryId}
        lineId={lineId}
        period={period}
        line={line}
        machines={machines}
        metrics={metrics}
        detailsMeta={details.meta}
      />
    </section>
  );
}

function LineDataSections({
  factoryId,
  lineId,
  period,
  line,
  machines,
  metrics,
  detailsMeta,
}: LineScreenProps & {
  period: ReturnType<typeof usePeriod>["period"];
  line: NonNullable<ReturnType<typeof useLineDetails>["data"]>["line"];
  machines: NonNullable<ReturnType<typeof useLineDetails>["data"]>["machines"];
  metrics: MetricsSummary | null;
  detailsMeta: ReturnType<typeof useLineDetails>["meta"];
}) {
  const series = useLineSeries(factoryId, lineId, period);
  const timeline = useLineTimeline(factoryId, lineId, period);
  const skus = useLineSkus(factoryId, lineId, period);
  const noProductionData = metrics === null || metrics.recordCount === 0;
  const chartInterval =
    series.meta?.interval ?? (period === "last_week" ? "day" : "hour");
  const timelineRows = timeline.data
    ? [
        {
          id: line.id,
          label: line.name,
          events: timeline.data.statusTimeline,
        },
      ]
    : [];
  const chartSummary = summaryForCharts(metrics);

  return (
    <>
      <LineInfoStrip line={line} />
      <div className="grid min-w-0 grid-cols-1 gap-4 @[1100px]:grid-cols-[minmax(0,1fr)_20rem]">
        {noProductionData ? (
          <div className="min-w-0 rounded-card bg-surface shadow-card @[1100px]:col-start-1 @[1100px]:row-start-1">
            <EmptyState
              title="No production data for this period"
              message="No production data was recorded for the selected period."
            />
          </div>
        ) : (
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
              <PowerCard
                kWh={metrics.power.kWh}
                powerFactor={metrics.power.powerFactor}
                isLoading={false}
              />
            </div>
            <div className="min-w-0 @[1100px]:col-start-1 @[1100px]:row-start-2">
              {series.isError ? (
                <SectionError
                  title="Current Activity"
                  error={series.error}
                  onRetry={() => {
                    void series.refetch();
                  }}
                />
              ) : (
                <ActivityChart
                  points={(series.data ?? []).map((point) => ({
                    timestamp: point.timestamp,
                    oee: point.oee,
                    mtbf: point.mtbf,
                    onPercent: point.onPercent,
                  }))}
                  interval={chartInterval}
                  isLoading={series.isLoading}
                />
              )}
            </div>
            <div className="min-w-0 @[1100px]:col-start-2 @[1100px]:row-start-1 @[1100px]:row-span-4">
              {series.isError ? (
                <SectionError
                  title="Line charts"
                  error={series.error}
                  onRetry={() => {
                    void series.refetch();
                  }}
                />
              ) : (
                <MetricChartsRail
                  series={series.data ?? []}
                  summary={chartSummary}
                  interval={chartInterval}
                  isLoading={series.isLoading}
                />
              )}
            </div>
          </>
        )}
        <div className="min-w-0 @[1100px]:col-start-1 @[1100px]:row-start-3">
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
              rows={timelineRows}
              rangeStart={timeline.meta?.start ?? detailsMeta?.start ?? ""}
              rangeEnd={timeline.meta?.end ?? detailsMeta?.end ?? ""}
              isLoading={timeline.isLoading}
            />
          )}
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4 @[800px]:grid-cols-2 @[1100px]:col-start-1 @[1100px]:row-start-4">
          <LineMachinesCard
            machines={machines}
            factoryId={factoryId}
            lineId={lineId}
            isLoading={false}
          />
          {!noProductionData &&
            (skus.isError ? (
              <SectionError
                title="Production by SKU"
                error={skus.error}
                onRetry={() => {
                  void skus.refetch();
                }}
              />
            ) : (
              <SkuBreakdown
                items={skus.data ?? []}
                totalBottles={metrics.productionVolume.bottles}
                isLoading={skus.isLoading}
              />
            ))}
        </div>
      </div>
    </>
  );
}
