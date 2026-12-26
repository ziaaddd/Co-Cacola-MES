import StatusChip from "@/components/ui/StatusChip";
import MetricBar from "@/components/widgets/MetricBar";
import type { PlanningItem } from "@/types/planning";
import { formatNumber } from "@/utils/format";
import {
  describePlanTiming,
  formatPlanWindow,
  type PlanTimingPhase,
} from "@/utils/planning";

const timingClasses: Record<PlanTimingPhase, string> = {
  running: "bg-status-running/15 text-teal",
  overdue: "bg-status-faulty/10 text-flame",
  upcoming: "bg-page text-muted",
  late_start: "bg-status-faulty/10 text-flame",
};

export default function PlanRow({
  plan,
  now,
}: {
  plan: PlanningItem;
  now: Date;
}) {
  const timing = describePlanTiming(plan, now);
  const progress = Math.min(100, Math.max(0, plan.progress));

  return (
    <article
      className={`@container min-h-40 min-w-0 rounded-card border border-line p-4 ${
        plan.status === "in_progress"
          ? "border-l-4 border-l-teal bg-status-running/5"
          : "bg-surface"
      }`}
    >
      <div className="grid min-w-0 gap-4 @[640px]:grid-cols-[minmax(0,1.2fr)_minmax(14rem,1fr)] @[640px]:items-center">
        <div className="min-w-0 space-y-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p
              className="min-w-0 flex-1 truncate text-sm font-semibold text-ink"
              title={plan.productSKU}
            >
              {plan.productSKU}
            </p>
            {plan.status === "in_progress" ? (
              <StatusChip status="running" label="In progress" />
            ) : (
              <StatusChip status="planned" label="Planned" tone="neutral" />
            )}
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span
              className={`inline-flex min-h-8 items-center rounded-pill px-2.5 text-xs font-medium ${timingClasses[timing.phase]}`}
            >
              {timing.label}
            </span>
            <span className="min-w-0 break-words text-xs tabular-nums text-muted">
              {formatPlanWindow(plan.startTime, plan.endTime, now)}
            </span>
          </div>
        </div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm font-medium tabular-nums text-ink">
            {formatNumber(plan.producedQuantity)} /{" "}
            {formatNumber(plan.targetQuantity)} units
          </p>
          <MetricBar label="Progress" value={progress} isLoading={false} />
        </div>
      </div>
    </article>
  );
}
