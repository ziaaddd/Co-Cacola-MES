import type { ReactNode } from "react";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/utils/cn";

export interface StatRowProps {
  icon: ReactNode;
  label: string;
  value: string | number | null | undefined;
  unit: string;
  isLoading: boolean;
  className?: string;
}

export default function StatRow({
  icon,
  label,
  value,
  unit,
  isLoading,
  className,
}: StatRowProps) {
  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className={cn("flex min-h-12 items-center justify-between gap-3", className)}
      >
        <div className="flex min-w-0 items-center gap-2">
          <Skeleton className="size-5 shrink-0 rounded-full" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-6 w-24" />
      </div>
    );
  }

  return (
    <div
      className={cn("flex min-h-12 items-center justify-between gap-3", className)}
    >
      <div className="flex min-w-0 items-center gap-2 text-muted">
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
        <span className="min-w-0 truncate text-sm">{label}</span>
      </div>
      <div className="flex min-w-0 items-baseline justify-end gap-1.5">
        <span className="truncate text-lg font-normal tabular-nums text-muted">
          {value === null || value === undefined ? "—" : value}
        </span>
        {unit && <span className="shrink-0 text-xs text-muted">{unit}</span>}
      </div>
    </div>
  );
}
