import StatusChip from "@/components/ui/StatusChip";
import type { Line } from "@/types/line";
import { formatNumber } from "@/utils/format";

export default function LineInfoStrip({ line }: { line: Line }) {
  return (
    <>
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 rounded-card bg-surface px-4 py-3 shadow-card">
        <StatusChip status={line.status} />
        <p className="text-sm text-muted">
          Designed speed:{" "}
          <span className="font-semibold tabular-nums text-ink">
            {formatNumber(line.designedSpeed)} bph
          </span>
        </p>
        <p className="text-sm text-muted">
          Line code:{" "}
          <span className="font-semibold text-ink">{line.lineCode}</span>
        </p>
      </div>
      {line.status !== "active" && (
        <div
          role="status"
          className={`rounded-card border px-4 py-3 text-sm font-medium ${
            line.status === "stopped"
              ? "border-status-stopped/20 bg-status-stopped/10 text-flame"
              : "border-status-maintenance/20 bg-status-maintenance/10 text-steel"
          }`}
        >
          {line.status === "stopped"
            ? "This line is currently stopped."
            : "This line is currently under maintenance."}
        </div>
      )}
    </>
  );
}
