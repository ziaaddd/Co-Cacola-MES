"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Tabs } from "radix-ui";
import { ActivityIcon } from "@/components/icons";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { formatNumber, formatPercent } from "@/utils/format";

export interface ActivityPoint {
  timestamp: string;
  oee: number;
  mtbf: number;
  onPercent: number;
}

export interface ActivityChartProps {
  points: ActivityPoint[];
  interval: "hour" | "day";
  isLoading: boolean;
}

type ActivityMetric = "oee" | "mtbf" | "uptime";

const noSubscription = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

function subscribeToMotionPreference(onChange: () => void) {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const getServerMotionPreference = () => false;

const metricDetails: Record<
  ActivityMetric,
  { label: string; unit: string }
> = {
  oee: { label: "OEE", unit: "%" },
  mtbf: { label: "MTBF", unit: "h" },
  uptime: { label: "UPTIME", unit: "%" },
};

function getMetricValue(
  point: ActivityPoint,
  metric: ActivityMetric,
): number {
  return metric === "uptime" ? point.onPercent : point[metric];
}

function isActivityMetric(value: string): value is ActivityMetric {
  return value === "oee" || value === "mtbf" || value === "uptime";
}

function formatMetricValue(value: number, metric: ActivityMetric): string {
  return metric === "mtbf"
    ? `${formatNumber(value, 2)} h`
    : formatPercent(value, 2);
}

function formatAxisTime(timestamp: string, interval: "hour" | "day"): string {
  const date = new Date(timestamp);
  return interval === "hour"
    ? new Intl.DateTimeFormat(undefined, {
        hour: "2-digit",
        hourCycle: "h23",
      }).format(date) + ":00"
    : new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        day: "numeric",
      }).format(date);
}

function formatExactTimestamp(timestamp: string): string {
  return new Intl.DateTimeFormat(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(new Date(timestamp));
}

function ActivitySkeleton() {
  return (
    <Card
      title="Current Activity"
      icon={<ActivityIcon size={20} aria-hidden="true" />}
      className="h-[360px] min-w-0"
    >
      <div className="flex h-[290px] flex-col justify-between" aria-hidden="true">
        <div className="flex justify-end gap-3">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
        <Skeleton className="h-56 w-full rounded" />
      </div>
    </Card>
  );
}

export default function ActivityChart({
  points,
  interval,
  isLoading,
}: ActivityChartProps) {
  const [activeMetric, setActiveMetric] = useState<ActivityMetric>("oee");
  const [chartWidth, setChartWidth] = useState(0);
  const chartFrameRef = useRef<HTMLDivElement>(null);
  const mounted = useSyncExternalStore(
    noSubscription,
    getClientMounted,
    getServerMounted,
  );
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    getServerMotionPreference,
  );

  useEffect(() => {
    if (isLoading || !chartFrameRef.current) return;
    const frame = chartFrameRef.current;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setChartWidth(entry.contentRect.width);
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [isLoading]);

  if (isLoading || !mounted) return <ActivitySkeleton />;

  const validPoints = points
    .filter(
      (point) =>
        Number.isFinite(Date.parse(point.timestamp)) &&
        Number.isFinite(getMetricValue(point, activeMetric)),
    )
    .map((point) => ({
      ...point,
      activityValue: getMetricValue(point, activeMetric),
    }));
  const values = validPoints.map((point) => point.activityValue);
  const latest = validPoints.at(-1);
  const average =
    values.length > 0
      ? values.reduce((total, value) => total + value, 0) / values.length
      : null;
  const latestValue = latest?.activityValue ?? null;
  const maxTicks = chartWidth > 0 && chartWidth < 480 ? 5 : 12;
  const tickInterval = Math.max(0, Math.ceil(validPoints.length / maxTicks) - 1);
  const details = metricDetails[activeMetric];

  return (
    <Card
      title="Current Activity"
      icon={<ActivityIcon size={20} aria-hidden="true" />}
      action={
        <Tabs.Root
          value={activeMetric}
          onValueChange={(value) => {
            if (isActivityMetric(value)) setActiveMetric(value);
          }}
        >
          <Tabs.List
            aria-label="Activity metric"
            className="flex flex-wrap justify-end gap-1"
          >
            {(["oee", "mtbf", "uptime"] as const).map((metric) => (
              <Tabs.Trigger
                key={metric}
                value={metric}
                className="min-h-8 rounded px-2 text-[10px] font-semibold text-muted transition-colors hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy data-[state=active]:bg-page data-[state=active]:text-navy motion-reduce:transition-none"
              >
                {detailsFor(metric)}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.Root>
      }
      className="h-[360px] min-w-0"
    >
      <div
        ref={chartFrameRef}
        className="activity-chart-frame @container h-[290px] min-w-0 transition-opacity duration-200 motion-reduce:transition-none"
      >
        {validPoints.length === 0 ? (
          <div
            role="status"
            className="flex h-full items-center justify-center text-sm text-muted"
          >
            No chart data available for this period.
          </div>
        ) : (
          <>
            <div
              role="img"
              aria-label={`${details.label} chart. Latest ${latestValue === null ? "no value" : formatMetricValue(latestValue, activeMetric)}; average ${average === null ? "no value" : formatMetricValue(average, activeMetric)}.`}
              className="h-full min-w-0"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={validPoints}
                  margin={{ top: 12, right: 12, bottom: 4, left: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--color-line)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(value: string) => formatAxisTime(value, interval)}
                    interval={tickInterval}
                    tick={{ fill: "var(--color-muted)", fontSize: 10 }}
                    tickLine={false}
                    axisLine={{ stroke: "var(--color-line)" }}
                    minTickGap={8}
                    padding={{ left: 10, right: 10 }}
                  />
                  <YAxis
                    domain={activeMetric === "mtbf" ? [0, "auto"] : [0, 100]}
                    ticks={
                      activeMetric === "mtbf"
                        ? undefined
                        : [0, 25, 50, 75, 100]
                    }
                    tick={{ fill: "var(--color-muted)", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={36}
                  />
                  <RechartsTooltip
                    trigger="click"
                    formatter={(value) => [
                      typeof value === "number"
                        ? formatMetricValue(value, activeMetric)
                        : String(value),
                      details.label,
                    ]}
                    labelFormatter={(value) =>
                      formatExactTimestamp(String(value))
                    }
                    contentStyle={{
                      border: "1px solid var(--color-line)",
                      borderRadius: "0.5rem",
                      backgroundColor: "var(--color-surface)",
                      fontSize: "0.75rem",
                    }}
                    labelStyle={{ color: "var(--color-muted)" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="activityValue"
                    stroke="var(--color-steel)"
                    strokeWidth={2}
                    dot={{
                      r: 3,
                      fill: "var(--color-steel)",
                      strokeWidth: 0,
                    }}
                    activeDot={{
                      r: 5,
                      fill: "var(--color-steel)",
                      stroke: "var(--color-surface)",
                      strokeWidth: 2,
                    }}
                    isAnimationActive={!reducedMotion}
                    animationDuration={350}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {validPoints.length === 1 && (
              <p className="sr-only">
                One data point: {formatExactTimestamp(validPoints[0].timestamp)},{" "}
                {formatMetricValue(validPoints[0].activityValue, activeMetric)}.
              </p>
            )}
          </>
        )}
      </div>
    </Card>
  );
}

function detailsFor(metric: ActivityMetric): string {
  const detail = metricDetails[metric];
  return `${detail.label} [${detail.unit}]`;
}
