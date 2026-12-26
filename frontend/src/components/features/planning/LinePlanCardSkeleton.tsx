import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import StatusChip from "@/components/ui/StatusChip";
import PlanRowSkeleton from "@/components/features/planning/PlanRowSkeleton";
import type { LineFilterItem } from "@/types/line";

export default function LinePlanCardSkeleton({
  factoryId,
  line,
}: {
  factoryId?: string;
  line?: LineFilterItem;
} = {}) {
  return (
    <Card className="@container min-w-0">
      <div className="flex min-w-0 items-center justify-between gap-3">
        {line && factoryId ? (
          <Link
            href={`/factories/${encodeURIComponent(factoryId)}/lines/${encodeURIComponent(line.id)}`}
            className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <span className="truncate text-sm font-semibold">{line.name}</span>
            <span className="shrink-0 text-xs text-muted">{line.lineCode}</span>
          </Link>
        ) : (
          <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2">
            <Skeleton className="h-4 w-40 max-w-full" />
            <Skeleton className="h-3 w-8" />
          </div>
        )}
        {line ? (
          <StatusChip status={line.status} />
        ) : (
          <Skeleton className="h-6 w-24 rounded-pill" />
        )}
      </div>
      {line && line.status !== "active" && (
        <div
          role="status"
          className={`mt-3 flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm ${
            line.status === "stopped"
              ? "bg-status-stopped/10 text-flame"
              : "bg-status-maintenance/15 text-steel"
          }`}
        >
          <AlertTriangle aria-hidden="true" className="size-4 shrink-0" />
          <span>
            {line.status === "stopped"
              ? "This line is currently stopped"
              : "This line is under maintenance. Plans may be delayed."}
          </span>
        </div>
      )}
      <div className="mt-4 space-y-3">
        <PlanRowSkeleton />
        <PlanRowSkeleton />
        <PlanRowSkeleton />
      </div>
    </Card>
  );
}
