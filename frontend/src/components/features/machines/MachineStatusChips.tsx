"use client";

import type { MachineStatus, MachineStatusCounts } from "@/types/machine";
import { MACHINE_STATUSES } from "@/utils/machineFilters";

const statusClasses: Record<MachineStatus, string> = {
  running: "border-teal bg-status-running/15 text-teal",
  idle: "border-mist bg-status-idle text-ink",
  faulty: "border-brand-red bg-status-faulty/10 text-brand-red",
};

export interface MachineStatusChipsProps {
  selected: MachineStatus | undefined;
  counts: MachineStatusCounts | undefined;
  total: number | undefined;
  isLoading: boolean;
  onChange: (status: MachineStatus | undefined) => void;
}

function countLabel(value: number | undefined, isLoading: boolean) {
  return isLoading || value === undefined ? "…" : value.toLocaleString();
}

export default function MachineStatusChips({
  selected,
  counts,
  total,
  isLoading,
  onChange,
}: MachineStatusChipsProps) {
  return (
    <div
      role="group"
      aria-label="Filter machines by status"
      aria-busy={isLoading}
      className="flex min-w-0 flex-wrap gap-2"
    >
      <button
        type="button"
        aria-pressed={selected === undefined}
        onClick={() => onChange(undefined)}
        className={`inline-flex min-h-10 items-center gap-2 rounded-pill border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
          selected === undefined
            ? "border-navy bg-navy text-white"
            : "border-line bg-surface text-ink hover:bg-page"
        }`}
      >
        All <span className="tabular-nums">{countLabel(total, isLoading)}</span>
      </button>
      {MACHINE_STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={selected === status}
          onClick={() => onChange(selected === status ? undefined : status)}
          className={`inline-flex min-h-10 items-center gap-2 rounded-pill border px-3 text-sm font-medium capitalize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${statusClasses[status]} ${
            selected === status
              ? "ring-2 ring-current ring-offset-1"
              : "opacity-80 hover:opacity-100"
          }`}
        >
          {status}
          <span className="tabular-nums">
            {countLabel(counts?.[status], isLoading)}
          </span>
        </button>
      ))}
    </div>
  );
}
