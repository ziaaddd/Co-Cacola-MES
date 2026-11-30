"use client";

import { useSyncExternalStore } from "react";
import Skeleton from "@/components/ui/Skeleton";
import { formatPercent } from "@/utils/format";
import { cn } from "@/utils/cn";

export type KpiRingColor = "orange" | "teal" | "pink" | "cyan";
export type KpiRingSize = "sm" | "md" | "lg";

export interface KpiRingProps {
  value: number | null | undefined;
  label: string;
  color: KpiRingColor;
  size?: KpiRingSize;
  thickness?: number;
  isLoading: boolean;
}

const noSubscription = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

const dimensions: Record<KpiRingSize, number> = {
  sm: 56,
  md: 80,
  lg: 112,
};

const ringColors: Record<
  KpiRingColor,
  { stroke: string; track: string; text: string }
> = {
  orange: {
    stroke: "stroke-orange",
    track: "stroke-orange-soft",
    text: "text-orange",
  },
  teal: {
    stroke: "stroke-teal",
    track: "stroke-teal-soft",
    text: "text-teal",
  },
  pink: {
    stroke: "stroke-pink",
    track: "stroke-pink-soft",
    text: "text-pink",
  },
  cyan: {
    stroke: "stroke-cyan",
    track: "stroke-cyan/20",
    text: "text-cyan",
  },
};

export default function KpiRing({
  value,
  label,
  color,
  size = "md",
  thickness = 6,
  isLoading,
}: KpiRingProps) {
  const mounted = useSyncExternalStore(
    noSubscription,
    getClientMounted,
    getServerMounted,
  );
  const dimension = dimensions[size];
  const strokeWidth = Math.min(Math.max(thickness, 1), dimension / 2);
  const radius = (dimension - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalizedValue =
    value === null || value === undefined || !Number.isFinite(value)
      ? null
      : Math.min(100, Math.max(0, value));
  const dashOffset =
    normalizedValue === null || !mounted
      ? circumference
      : circumference * (1 - normalizedValue / 100);
  const colors = ringColors[color];

  if (isLoading) {
    return (
      <figure
        className="flex shrink-0 flex-col items-center gap-2"
        style={{ width: dimension }}
      >
        <div
          className="shrink-0"
          style={{ width: dimension, height: dimension }}
        >
          <Skeleton className="size-full rounded-full" />
        </div>
        <Skeleton className="h-3 w-12" />
      </figure>
    );
  }

  const ariaValue =
    normalizedValue === null
      ? "no data"
      : `${formatPercent(normalizedValue, 0).replace("%", "")} percent`;

  return (
    <figure className="flex shrink-0 flex-col items-center gap-2">
      <div
        role="img"
        aria-label={`${label} ${ariaValue}`}
        className="relative"
        style={{ width: dimension, height: dimension }}
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${dimension} ${dimension}`}
          className="size-full -rotate-90 overflow-visible"
        >
          <circle
            cx={dimension / 2}
            cy={dimension / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className={colors.track}
          />
          {normalizedValue !== null && (
            <circle
              cx={dimension / 2}
              cy={dimension / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className={cn(
                colors.stroke,
                "transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none",
              )}
            />
          )}
        </svg>
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-ink",
            size === "sm" ? "text-xs" : size === "lg" ? "text-xl" : "text-base",
          )}
        >
          {normalizedValue === null ? "—" : formatPercent(normalizedValue, 0)}
        </span>
      </div>
      <figcaption className="max-w-full truncate text-xs font-medium text-muted">
        {label}
      </figcaption>
    </figure>
  );
}
