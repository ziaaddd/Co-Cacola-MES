import type { ReactNode } from "react";
import Skeleton from "@/components/ui/Skeleton";
import type { PlanningSummary as PlanningSummaryValues } from "@/utils/planning";

export interface PlanningSummaryProps {
  lineCount: number;
  summary: PlanningSummaryValues;
  isLoading: boolean;
}

export default function PlanningSummary({
  lineCount,
  summary,
  isLoading,
}: PlanningSummaryProps) {
  if (isLoading) {
    return (
      <div
        aria-label="Loading planning summary"
        aria-busy="true"
        className="flex flex-wrap gap-2"
      >
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-10 w-28 rounded-pill" />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-label="Planning summary"
      className="flex flex-wrap gap-2"
    >
      <SummaryPill>{lineCount} lines</SummaryPill>
      <SummaryPill>{summary.inProgress} in progress</SummaryPill>
      <SummaryPill>{summary.planned} planned</SummaryPill>
      {summary.overdue > 0 && (
        <SummaryPill className="bg-status-faulty/10 text-flame">
          {summary.overdue} overdue
        </SummaryPill>
      )}
    </div>
  );
}

function SummaryPill({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex min-h-10 items-center rounded-pill bg-surface px-3 text-sm font-medium text-ink shadow-card ${className}`}
    >
      {children}
    </span>
  );
}
