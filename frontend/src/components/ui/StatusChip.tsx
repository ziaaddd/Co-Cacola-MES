import type { FactoryStatus } from "@/types/factory";
import type { LineStatus } from "@/types/line";
import type { MachineStatus } from "@/types/machine";
import type { PlanningStatus } from "@/types/planning";
import type { ReportType } from "@/types/report";
import type { TimelineStatus } from "@/types/timeline";
import { cn } from "@/utils/cn";

export type StatusValue =
  | FactoryStatus
  | LineStatus
  | MachineStatus
  | PlanningStatus
  | ReportType
  | TimelineStatus;
export type StatusTone = "status" | "plan" | "report" | "neutral";

export interface StatusChipProps {
  status: StatusValue;
  label?: string;
  tone?: StatusTone;
  className?: string;
}

const statusColors: Partial<Record<StatusValue, string>> = {
  running: "bg-status-running/15 text-teal",
  active: "bg-status-running/15 text-teal",
  idle: "bg-status-idle text-ink",
  stopped: "bg-status-stopped/15 text-flame",
  faulty: "bg-status-faulty/10 text-brand-red",
  maintenance: "bg-status-maintenance/15 text-steel",
};

const toneColors: Record<Exclude<StatusTone, "status">, string> = {
  plan: "bg-page text-navy",
  report: "bg-line text-ink",
  neutral: "bg-page text-muted",
};

export default function StatusChip({
  status,
  label,
  tone = "status",
  className,
}: StatusChipProps) {
  const color =
    tone === "status"
      ? (statusColors[status] ?? toneColors.neutral)
      : toneColors[tone];
  const text = label ?? status.replaceAll("_", " ");

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-pill px-2.5 py-1 text-xs font-medium capitalize",
        color,
        className,
      )}
    >
      {text}
    </span>
  );
}
