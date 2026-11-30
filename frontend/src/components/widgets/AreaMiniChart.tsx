"use client";

import { useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import ChartHeader, {
  type ChartColor,
} from "@/components/widgets/ChartHeader";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/utils/cn";

export interface AreaMiniPoint {
  timestamp: string;
  value: number;
}

export interface AreaMiniChartProps {
  title: string;
  unit: string;
  color: ChartColor;
  points: AreaMiniPoint[];
  avg: number | null | undefined;
  min: number | null | undefined;
  max: number | null | undefined;
  interval: "hour" | "day";
  formatValue: (value: number) => string;
  isLoading: boolean;
}

const chartColors: Record<ChartColor, { stroke: string; fill: string }> = {
  orange: {
    stroke: "var(--color-orange)",
    fill: "var(--color-orange-soft)",
  },
  pink: {
    stroke: "var(--color-pink)",
    fill: "var(--color-pink-soft)",
  },
  teal: {
    stroke: "var(--color-teal)",
    fill: "var(--color-teal-soft)",
  },
};

const noSubscription = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

function formatTime(timestamp: string, interval: "hour" | "day") {
  const date = new Date(timestamp);
  return new Intl.DateTimeFormat(undefined, {
    ...(interval === "hour"
      ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" as const }
      : { month: "short", day: "numeric" }),
  }).format(date);
}

function StatValue({
  label,
  value,
  direction,
  formatValue,
  className,
  prominent = false,
  stacked = false,
}: {
  label: string;
  value: number | null | undefined;
  direction?: "down" | "up";
  formatValue: (value: number) => string;
  className?: string;
  prominent?: boolean;
  stacked?: boolean;
}) {
  const Icon = direction === "down" ? ChevronDown : ChevronUp;
  const formattedValue =
    value === null || value === undefined || !Number.isFinite(value)
      ? "—"
      : formatValue(value);
  const valueElement = (
    <span
      className={cn(
        "min-w-0 whitespace-nowrap font-semibold tabular-nums text-ink",
        prominent ? "text-sm" : "text-xs",
      )}
    >
      {formattedValue}
    </span>
  );

  return (
    <div className={cn("min-w-0", className)}>
      <div className={cn("flex min-w-0 items-center gap-1", stacked && "w-fit")}>
        {direction && (
          <Icon
            aria-hidden="true"
            className={cn(
              "size-3 shrink-0",
              direction === "down" ? "text-teal" : "text-brand-red",
            )}
          />
        )}
        <span className="shrink-0 text-[10px] text-muted">{label}</span>
        {!stacked && valueElement}
      </div>
      {stacked && <div className="mt-0.5">{valueElement}</div>}
    </div>
  );
}

function AreaSkeleton() {
  return (
    <Card className="h-[220px] min-w-0">
      <div className="flex h-full flex-col justify-between" aria-hidden="true">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-[90px] w-full rounded" />
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 border-t border-line pt-2">
          <Skeleton className="col-span-2 h-5 w-28" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
    </Card>
  );
}

export default function AreaMiniChart({
  title,
  unit,
  color,
  points,
  avg,
  min,
  max,
  interval,
  formatValue,
  isLoading,
}: AreaMiniChartProps) {
  const mounted = useSyncExternalStore(
    noSubscription,
    getClientMounted,
    getServerMounted,
  );

  if (isLoading || !mounted) return <AreaSkeleton />;

  const normalizedPoints = points.filter(
    (point) => Number.isFinite(point.value) && Number.isFinite(Date.parse(point.timestamp)),
  );
  const colors = chartColors[color];
  const lineId = `area-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <Card className="h-[220px] min-w-0">
      <div className="flex h-full min-w-0 flex-col">
        <ChartHeader title={title} unit={unit} color={color} />
        <div className="relative my-2 h-[90px] min-h-0 min-w-0 shrink-0">
          {normalizedPoints.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-muted">
              No data available
            </div>
          ) : normalizedPoints.length === 1 ? (
            <div className="flex h-full items-center justify-center">
              <span
                aria-label={`${formatTime(normalizedPoints[0].timestamp, interval)}: ${formatValue(normalizedPoints[0].value)}`}
                title={`${formatTime(normalizedPoints[0].timestamp, interval)}: ${formatValue(normalizedPoints[0].value)}`}
                className="size-3 rounded-full"
                style={{ backgroundColor: colors.stroke }}
              />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={normalizedPoints} margin={{ top: 6, right: 3, bottom: 0, left: 3 }}>
                <defs>
                  <linearGradient id={lineId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.fill} stopOpacity={0.9} />
                    <stop offset="100%" stopColor={colors.fill} stopOpacity={0.08} />
                  </linearGradient>
                </defs>
                <RechartsTooltip
                  cursor={false}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const value = payload[0]?.value;
                    if (typeof value !== "number") return null;
                    return (
                      <div className="rounded-lg border border-line bg-surface px-2.5 py-2 text-xs shadow-card">
                        <p className="text-muted">
                          {formatTime(String(label), interval)}
                        </p>
                        <p className="mt-1 font-semibold tabular-nums text-ink">
                          {formatValue(value)}
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={colors.stroke}
                  strokeWidth={2}
                  fill={`url(#${lineId})`}
                  isAnimationActive={!window.matchMedia("(prefers-reduced-motion: reduce)").matches}
                  activeDot={{ r: 3, fill: colors.stroke, strokeWidth: 0 }}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="grid min-w-0 grid-cols-2 gap-x-2 gap-y-1 border-t border-line pt-2">
          <StatValue
            label="Avg."
            value={avg}
            formatValue={formatValue}
            prominent
            className="col-span-2"
          />
          <StatValue
            label="Min."
            value={min}
            direction="down"
            formatValue={formatValue}
            stacked
          />
          <StatValue
            label="Max."
            value={max}
            direction="up"
            formatValue={formatValue}
            stacked
          />
        </div>
      </div>
    </Card>
  );
}
