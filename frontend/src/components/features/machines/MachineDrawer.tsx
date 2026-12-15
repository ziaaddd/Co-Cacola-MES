"use client";

import { useEffect, type RefObject } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import ErrorState from "@/components/ui/ErrorState";
import ForbiddenState from "@/components/ui/ForbiddenState";
import NotFoundState from "@/components/ui/NotFoundState";
import Skeleton from "@/components/ui/Skeleton";
import StatusChip from "@/components/ui/StatusChip";
import useMachine from "@/hooks/queries/useMachine";
import useAuth from "@/hooks/useAuth";
import type { Machine, MachineDetails } from "@/types/machine";
import { ApiError } from "@/services/api";
import { getHomePath } from "@/utils/access";
import { formatNumber } from "@/utils/format";
import { DEFAULT_PERIOD, withPeriod } from "@/utils/period";

export interface MachineDrawerProps {
  machineId: string | undefined;
  placeholder: Machine | undefined;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

function isMachineDetails(
  machine: Machine | MachineDetails,
): machine is MachineDetails {
  return "status" in machine.line;
}

export default function MachineDrawer({
  machineId,
  placeholder,
  onClose,
  returnFocusRef,
}: MachineDrawerProps) {
  const { user } = useAuth();
  const machineQuery = useMachine(machineId, placeholder);
  const machine = machineQuery.data;

  useEffect(() => {
    if (!machineId && returnFocusRef.current) {
      returnFocusRef.current.focus();
    }
  }, [machineId, returnFocusRef]);

  return (
    <Dialog.Root
      open={Boolean(machineId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 data-[state=open]:animate-[fade-in_150ms_ease-out] data-[state=closed]:animate-[fade-out_150ms_ease-in]" />
        <Dialog.Content
          aria-labelledby="machine-drawer-title"
          className="fixed inset-y-0 left-0 right-auto z-[60] flex w-screen max-w-full flex-col overflow-y-auto bg-surface shadow-card outline-none data-[state=open]:animate-[drawer-in_180ms_ease-out] data-[state=closed]:animate-[drawer-out_180ms_ease-in] sm:left-auto sm:right-0 sm:w-[28rem]"
        >
          <div className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-3 border-b border-line bg-surface px-5 py-3">
            <Dialog.Title
              id="machine-drawer-title"
              className="min-w-0 break-words text-lg font-semibold text-ink"
            >
              {machine?.name ?? "Machine details"}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close machine details"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-page hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </Dialog.Close>
          </div>
          <div className="min-w-0 flex-1 p-5">
            {machineQuery.isError ? (
              machineQuery.error instanceof ApiError &&
              machineQuery.error.status === 403 ? (
                <ForbiddenState homePath={user ? getHomePath(user) : null} />
              ) : machineQuery.error instanceof ApiError &&
                machineQuery.error.status === 404 ? (
                <NotFoundState />
              ) : (
                <ErrorState
                  title="Unable to load machine"
                  message={machineQuery.error.message}
                  onRetry={() => {
                    void machineQuery.refetch();
                  }}
                />
              )
            ) : machine ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <StatusChip status={machine.status} />
                  <span className="text-sm capitalize text-muted">
                    {machine.type}
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-3">
                  <Metric label="MTBF" value={`${formatNumber(machine.mtbf, 1, 1)} h`} />
                  <Metric label="Uptime" value={`${formatNumber(machine.uptime, 1, 1)} h`} />
                </dl>
                <section className="space-y-3 rounded-card bg-page p-4">
                  <h3 className="text-sm font-semibold text-ink">Line</h3>
                  <p className="break-words text-sm text-ink">
                    {machine.line.name} ({machine.line.lineCode})
                  </p>
                  {isMachineDetails(machine) ? (
                    <StatusChip status={machine.line.status} />
                  ) : (
                    <span className="inline-flex items-center gap-2 text-xs text-muted">
                      <Skeleton className="size-3 rounded-full" />
                      Loading line status
                    </span>
                  )}
                </section>
                <section className="space-y-2 rounded-card bg-page p-4">
                  <h3 className="text-sm font-semibold text-ink">Factory</h3>
                  <p className="break-words text-sm text-ink">
                    {machine.factory.name} ({machine.factory.code})
                  </p>
                </section>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={withPeriod(
                      `/factories/${encodeURIComponent(machine.factory.id)}/lines/${encodeURIComponent(machine.line.id)}`,
                      DEFAULT_PERIOD,
                    )}
                    className="inline-flex min-h-10 items-center justify-center rounded-pill bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    Open line
                  </Link>
                  <Link
                    href={withPeriod(
                      `/factories/${encodeURIComponent(machine.factory.id)}`,
                      DEFAULT_PERIOD,
                    )}
                    className="inline-flex min-h-10 items-center justify-center rounded-pill px-4 py-2 text-sm font-semibold text-navy hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    Open factory
                  </Link>
                </div>
              </div>
            ) : machineQuery.isLoading ? (
              <div className="space-y-5" aria-label="Loading machine details">
                <Skeleton className="h-6 w-28" />
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-20 rounded-card" />
                  <Skeleton className="h-20 rounded-card" />
                </div>
                <Skeleton className="h-28 rounded-card" />
                <Skeleton className="h-24 rounded-card" />
              </div>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-line p-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums text-ink">
        {value}
      </dd>
    </div>
  );
}
