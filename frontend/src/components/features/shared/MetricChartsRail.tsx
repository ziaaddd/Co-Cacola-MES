"use client";

import AreaMiniChart, {
  type AreaMiniPoint,
} from "@/components/widgets/AreaMiniChart";
import type { MetricsSeriesPoint } from "@/types/metrics";
import { formatNumber, formatPercent } from "@/utils/format";

export interface MetricChartsSummary {
  cycleTime: { avg: number; min: number; max: number } | null;
  speed: { actual: number; min: number; max: number } | null;
  uptimeAverage: number | null;
}

export interface MetricChartsRailProps {
  series: MetricsSeriesPoint[];
  summary: MetricChartsSummary;
  interval: "hour" | "day";
  isLoading: boolean;
}

function range(values: number[]): { min: number | null; max: number | null } {
  const finiteValues = values.filter(Number.isFinite);
  if (finiteValues.length === 0) return { min: null, max: null };
  return {
    min: Math.min(...finiteValues),
    max: Math.max(...finiteValues),
  };
}

function toPoints(
  series: MetricsSeriesPoint[],
  getValue: (point: MetricsSeriesPoint) => number,
): AreaMiniPoint[] {
  return series.flatMap((point) => {
    const value = getValue(point);
    return Number.isFinite(value)
      ? [{ timestamp: point.timestamp, value }]
      : [];
  });
}

export default function MetricChartsRail({
  series,
  summary,
  interval,
  isLoading,
}: MetricChartsRailProps) {
  const cyclePoints = toPoints(series, (point) => point.cycleTime.avg);
  const speedPoints = toPoints(series, (point) => point.speed.avg);
  const uptimePoints = toPoints(series, (point) => point.onPercent);
  const uptimeRange = range(uptimePoints.map((point) => point.value));

  return (
    <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4">
      <AreaMiniChart
        title="Cycle Time"
        unit="s"
        color="orange"
        points={cyclePoints}
        avg={summary.cycleTime?.avg}
        min={summary.cycleTime?.min}
        max={summary.cycleTime?.max}
        interval={interval}
        formatValue={(value) => `${formatNumber(value, 2)} s`}
        isLoading={isLoading}
      />
      <AreaMiniChart
        title="Speed"
        unit="bph"
        color="pink"
        points={speedPoints}
        avg={summary.speed?.actual}
        min={summary.speed?.min}
        max={summary.speed?.max}
        interval={interval}
        formatValue={(value) => `${formatNumber(value)} bph`}
        isLoading={isLoading}
      />
      <AreaMiniChart
        title="Uptime"
        unit="%"
        color="teal"
        points={uptimePoints}
        avg={summary.uptimeAverage}
        min={uptimeRange.min}
        max={uptimeRange.max}
        interval={interval}
        formatValue={formatPercent}
        isLoading={isLoading}
      />
    </div>
  );
}
