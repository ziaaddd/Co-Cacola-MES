"use client";

import { useRef } from "react";
import Link from "next/link";
import StatusChip from "@/components/ui/StatusChip";
import type { Machine } from "@/types/machine";
import { DEFAULT_PERIOD, withPeriod } from "@/utils/period";
import { formatNumber } from "@/utils/format";

export interface MachineTableProps {
  machines: Machine[];
  isAdmin: boolean;
  isFetching: boolean;
  onOpen: (machine: Machine, trigger: HTMLButtonElement) => void;
}

export default function MachineTable({
  machines,
  isAdmin,
  isFetching,
  onOpen,
}: MachineTableProps) {
  const nameButtons = useRef(new Map<string, HTMLButtonElement>());

  return (
    <div
      className="hidden min-w-0 overflow-x-auto @[720px]:block"
      aria-busy={isFetching}
    >
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Machines</caption>
        <thead>
          <tr className="border-b border-line text-xs font-semibold uppercase tracking-wide text-muted">
            <th scope="col" className="px-3 py-3">Machine</th>
            <th scope="col" className="px-3 py-3">Type</th>
            <th scope="col" className="px-3 py-3">Status</th>
            <th scope="col" className="px-3 py-3 text-right">MTBF</th>
            <th scope="col" className="px-3 py-3 text-right">Uptime</th>
            <th scope="col" className="px-3 py-3">Line</th>
            {isAdmin && <th scope="col" className="px-3 py-3">Factory</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {machines.map((machine) => {
            const lineHref = withPeriod(
              `/factories/${encodeURIComponent(machine.factory.id)}/lines/${encodeURIComponent(machine.line.id)}`,
              DEFAULT_PERIOD,
            );
            const factoryHref = withPeriod(
              `/factories/${encodeURIComponent(machine.factory.id)}`,
              DEFAULT_PERIOD,
            );

            return (
              <tr
                key={machine.id}
                onClick={(event) => {
                  if (
                    event.target instanceof HTMLElement &&
                    event.target.closest("button, a")
                  ) {
                    return;
                  }
                  const trigger = nameButtons.current.get(machine.id);
                  if (trigger) onOpen(machine, trigger);
                }}
                className="cursor-pointer transition-colors hover:bg-page/70"
              >
                <th scope="row" className="max-w-64 px-3 py-3 font-medium text-ink">
                  <button
                    ref={(element) => {
                      if (element) nameButtons.current.set(machine.id, element);
                      else nameButtons.current.delete(machine.id);
                    }}
                    type="button"
                    onClick={() => {
                      const trigger = nameButtons.current.get(machine.id);
                      if (trigger) onOpen(machine, trigger);
                    }}
                    className="block max-w-full truncate text-left hover:text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    {machine.name}
                  </button>
                </th>
                <td className="whitespace-nowrap px-3 py-3 capitalize text-ink">
                  {machine.type}
                </td>
                <td className="px-3 py-3">
                  <StatusChip status={machine.status} />
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-ink">
                  {formatNumber(machine.mtbf, 1, 1)} h
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-ink">
                  {formatNumber(machine.uptime, 1, 1)} h
                </td>
                <td className="max-w-56 px-3 py-3">
                  <Link
                    href={lineHref}
                    onClick={(event) => event.stopPropagation()}
                    className="block truncate text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    {machine.line.name} ({machine.line.lineCode})
                  </Link>
                </td>
                {isAdmin && (
                  <td className="max-w-40 px-3 py-3">
                    <Link
                      href={factoryHref}
                      onClick={(event) => event.stopPropagation()}
                      className="block truncate text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                    >
                      {machine.factory.name}
                    </Link>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
