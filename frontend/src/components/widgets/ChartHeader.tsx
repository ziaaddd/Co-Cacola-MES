import { cn } from "@/utils/cn";
import Skeleton from "@/components/ui/Skeleton";

export type ChartColor = "orange" | "pink" | "teal";

const dotColors: Record<ChartColor, string> = {
  orange: "bg-orange",
  pink: "bg-pink",
  teal: "bg-teal",
};

export interface ChartHeaderProps {
  title: string;
  unit: string;
  color: ChartColor;
  className?: string;
  isLoading?: boolean;
}

export default function ChartHeader({
  title,
  unit,
  color,
  className,
  isLoading = false,
}: ChartHeaderProps) {
  if (isLoading) {
    return (
      <Skeleton className={cn("h-4 w-36", className)} />
    );
  }
  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-full", dotColors[color])}
      />
      <h3 className="min-w-0 truncate text-xs font-bold uppercase tracking-wide text-ink">
        {title}
      </h3>
      <span className="shrink-0 text-xs text-muted">[{unit}]</span>
    </div>
  );
}
