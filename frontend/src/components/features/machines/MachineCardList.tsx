"use client";

import Link from "next/link";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import type { Machine } from "@/types/machine";
import { DEFAULT_PERIOD, withPeriod } from "@/utils/period";
import { formatNumber } from "@/utils/format";

export interface MachineCardListProps {
  machines: Machine[];
  isAdmin: boolean;
  isFetching: boolean;
  onOpen: (machine: Machine, trigger: HTMLButtonElement) => void;
}

export default function MachineCardList({
  machines,
  isAdmin,
  isFetching,
  onOpen,
}: MachineCardListProps) {
  return (
    <div
      className="grid min-w-0 grid-cols-1 gap-3 @[720px]:hidden"
      aria-busy={isFetching}
    >
      {machines.map((machine) => (
        <Card
          key={machine.id}
          className="min-h-40 min-w-0 transition-colors hover:bg-page/40"
        >
          <div className="flex min-w-0 items-start justify-between gap-3">
            <button
              type="button"
              onClick={(event) => onOpen(machine, event.currentTarget)}
              className="min-w-0 break-words text-left font-semibold text-ink hover:text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              {machine.name}
            </button>
            <StatusChip status={machine.status} />
          </div>
          <dl className="mt-3 grid min-w-0 grid-cols-2 gap-x-3 gap-y-2 text-sm">
            <div>
              <dt className="text-xs text-muted">Type</dt>
              <dd className="capitalize text-ink">{machine.type}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">MTBF</dt>
              <dd className="tabular-nums text-ink">{formatNumber(machine.mtbf, 1, 1)} h</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Uptime</dt>
              <dd className="tabular-nums text-ink">{formatNumber(machine.uptime, 1, 1)} h</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted">Line</dt>
              <dd className="truncate">
                <Link
                  href={withPeriod(
                    `/factories/${encodeURIComponent(machine.factory.id)}/lines/${encodeURIComponent(machine.line.id)}`,
                    DEFAULT_PERIOD,
                  )}
                  className="text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  {machine.line.name} ({machine.line.lineCode})
                </Link>
              </dd>
            </div>
            {isAdmin && (
              <div className="min-w-0">
                <dt className="text-xs text-muted">Factory</dt>
                <dd className="truncate">
                  <Link
                    href={withPeriod(
                      `/factories/${encodeURIComponent(machine.factory.id)}`,
                      DEFAULT_PERIOD,
                    )}
                    className="text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    {machine.factory.name}
                  </Link>
                </dd>
              </div>
            )}
          </dl>
        </Card>
      ))}
    </div>
  );
}
