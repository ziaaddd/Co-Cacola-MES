import Skeleton from "@/components/ui/Skeleton";
import { formatPercent } from "@/utils/format";
import { cn } from "@/utils/cn";

export type MetricBarColor =
  | "flame"
  | "orange"
  | "teal"
  | "pink"
  | "cyan"
  | "brand-red";

export interface MetricBarProps {
  label: string;
  value: number | null | undefined;
  color?: MetricBarColor;
  isLoading: boolean;
}

const fillColors: Record<MetricBarColor, string> = {
  flame: "bg-flame",
  orange: "bg-orange",
  teal: "bg-teal",
  pink: "bg-pink",
  cyan: "bg-cyan",
  "brand-red": "bg-brand-red",
};

export default function MetricBar({
  label,
  value,
  color = "flame",
  isLoading,
}: MetricBarProps) {
  const normalizedValue =
    value === null || value === undefined || !Number.isFinite(value)
      ? null
      : Math.min(100, Math.max(0, value));

  if (isLoading) {
    return (
      <div className="space-y-2" aria-hidden="true">
        <div className="flex justify-between gap-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-10" />
        </div>
        <Skeleton className="h-2 w-full rounded-pill" />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate text-xs text-muted">{label}</span>
        <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
          {normalizedValue === null ? "—" : formatPercent(normalizedValue)}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        {...(normalizedValue === null
          ? {}
          : { "aria-valuenow": normalizedValue })}
        className="h-2 overflow-hidden rounded-pill bg-line"
      >
        {normalizedValue !== null && (
          <div
            className={cn("h-full rounded-pill", fillColors[color])}
            style={{ width: `${normalizedValue}%` }}
          />
        )}
      </div>
    </div>
  );
}
