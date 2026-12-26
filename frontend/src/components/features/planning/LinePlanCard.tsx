import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ForbiddenState from "@/components/ui/ForbiddenState";
import PlanRow from "@/components/features/planning/PlanRow";
import PlanRowSkeleton from "@/components/features/planning/PlanRowSkeleton";
import StatusChip from "@/components/ui/StatusChip";
import type { AuthProfileUser } from "@/types/auth";
import type { LineFilterItem } from "@/types/line";
import type { PlanningItem } from "@/types/planning";
import { ApiError } from "@/services/api";
import { getHomePath } from "@/utils/access";
import { sortPlansForDisplay } from "@/utils/planning";

export interface LinePlanCardProps {
  factoryId: string;
  line: LineFilterItem;
  plans: PlanningItem[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  onRetry?: () => void;
  now: Date;
  user: AuthProfileUser;
}

export default function LinePlanCard({
  factoryId,
  line,
  plans,
  isLoading,
  isError,
  error,
  onRetry,
  now,
  user,
}: LinePlanCardProps) {
  const lineHref = `/factories/${encodeURIComponent(factoryId)}/lines/${encodeURIComponent(line.id)}`;

  return (
    <Card className="@container min-w-0">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <Link
          href={lineHref}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-sm text-ink hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <h2 className="min-w-0 truncate text-sm font-semibold">
            {line.name}
          </h2>
          <span className="shrink-0 text-xs text-muted">
            {line.lineCode}
          </span>
        </Link>
        <StatusChip status={line.status} />
      </div>

      {line.status !== "active" && (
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
        {isLoading ? (
          <>
            <PlanRowSkeleton />
            <PlanRowSkeleton />
            <PlanRowSkeleton />
          </>
        ) : isError && error instanceof ApiError && error.status === 403 ? (
          <ForbiddenState homePath={getHomePath(user)} />
        ) : isError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line px-4 py-3"
          >
            <p className="min-w-0 text-sm text-muted">
              {error?.message ?? "Unable to load plans for this line."}
            </p>
            <Button
              variant="ghost"
              className="min-h-11 shrink-0"
              onClick={onRetry}
            >
              Retry
            </Button>
          </div>
        ) : plans.length === 0 ? (
          <p className="py-5 text-center text-sm text-muted">
            No active or upcoming plans for this line
          </p>
        ) : (
          sortPlansForDisplay(plans).map((plan) => (
            <PlanRow key={plan.id} plan={plan} now={now} />
          ))
        )}
      </div>
    </Card>
  );
}
