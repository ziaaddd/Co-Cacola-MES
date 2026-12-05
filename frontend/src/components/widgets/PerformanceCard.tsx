import { PerformanceIcon } from "@/components/icons";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import KpiRing from "@/components/widgets/KpiRing";
import MetricBar from "@/components/widgets/MetricBar";

export interface PerformanceCardProps {
  oee: number | null | undefined;
  availability: number | null | undefined;
  performance: number | null | undefined;
  quality: number | null | undefined;
  compact?: boolean;
  isLoading: boolean;
}

export default function PerformanceCard({
  oee,
  availability,
  performance,
  quality,
  compact = false,
  isLoading,
}: PerformanceCardProps) {
  const content = (
    <div className="flex min-w-0 items-center gap-4">
      <KpiRing
        value={oee}
        label="OEE"
        color="orange"
        size={compact ? "sm" : "lg"}
        isLoading={isLoading}
      />
      <div className="min-w-0 flex-1 space-y-3">
        <MetricBar
          label="Availability"
          value={availability}
          isLoading={isLoading}
        />
        <MetricBar
          label="Performance"
          value={performance}
          isLoading={isLoading}
        />
        <MetricBar label="Quality" value={quality} isLoading={isLoading} />
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <Card
        title={compact ? undefined : "Performance Indicator KPI"}
        icon={
          compact ? undefined : (
            <PerformanceIcon size={20} aria-hidden="true" />
          )
        }
        className={compact ? "min-h-40" : "min-h-52"}
      >
        <div className="flex min-w-0 items-center gap-4" aria-hidden="true">
          <div
            className="shrink-0"
            style={{
              width: compact ? 56 : 112,
              height: compact ? 56 : 112,
            }}
          >
            <Skeleton className="size-full rounded-full" />
          </div>
          <div className="min-w-0 flex-1 space-y-4">
            <Skeleton className="h-7 w-full" />
            <Skeleton className="h-7 w-full" />
            <Skeleton className="h-7 w-full" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      title={compact ? undefined : "Performance Indicator KPI"}
      icon={
        compact ? undefined : <PerformanceIcon size={20} aria-hidden="true" />
      }
      className={compact ? "min-h-40" : "min-h-52"}
    >
      {content}
    </Card>
  );
}
