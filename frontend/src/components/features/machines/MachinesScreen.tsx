"use client";

import { useEffect, useMemo, useRef } from "react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import ForbiddenState from "@/components/ui/ForbiddenState";
import Pagination from "@/components/ui/Pagination";
import MachineCardList from "@/components/features/machines/MachineCardList";
import MachineDrawer from "@/components/features/machines/MachineDrawer";
import MachineFilters from "@/components/features/machines/MachineFilters";
import MachineStatusChips from "@/components/features/machines/MachineStatusChips";
import MachineTable from "@/components/features/machines/MachineTable";
import MachinesScreenSkeleton, {
  MachinesResultsSkeleton,
} from "@/components/features/machines/MachinesScreenSkeleton";
import useMachines from "@/hooks/queries/useMachines";
import useMachineStatusCounts from "@/hooks/queries/useMachineStatusCounts";
import useMachineFilters from "@/hooks/useMachineFilters";
import useAuth from "@/hooks/useAuth";
import { ApiError } from "@/services/api";
import type { Machine } from "@/types/machine";
import { getHomePath } from "@/utils/access";

export default function MachinesScreen() {
  const { user } = useAuth();
  const { filters, setFilters, clearFilters } = useMachineFilters();
  const machines = useMachines(filters);
  const statusCounts = useMachineStatusCounts(filters);
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);
  const handledBadRequest = useRef<string | null>(null);

  const isAdmin = user?.role === "admin";
  const data = machines.data;
  const total = machines.meta?.total;
  const totalPages =
    total === undefined || !machines.meta
      ? 0
      : Math.ceil(total / machines.meta.limit);
  const hasActiveFilters = Boolean(
    (isAdmin && filters.factoryId) ||
      filters.lineId ||
      filters.status ||
      filters.type ||
      filters.page > 1,
  );
  const machinePlaceholder = useMemo(
    () => data?.find((machine) => machine.id === filters.machine),
    [data, filters.machine],
  );

  useEffect(() => {
    if (
      machines.isError &&
      machines.error instanceof ApiError &&
      machines.error.status === 400 &&
      handledBadRequest.current !== filtersKey(filters)
    ) {
      handledBadRequest.current = filtersKey(filters);
      clearFilters();
    }
  }, [clearFilters, filters, machines.error, machines.isError]);

  useEffect(() => {
    if (
      total !== undefined &&
      total > 0 &&
      totalPages > 0 &&
      filters.page > totalPages
    ) {
      setFilters({ page: totalPages });
    }
  }, [filters.page, setFilters, total, totalPages]);

  useEffect(() => {
    if (!filters.machine && returnFocusRef.current) {
      returnFocusRef.current.focus();
      returnFocusRef.current = null;
    }
  }, [filters.machine]);

  if (!user) return <MachinesScreenSkeleton />;

  const openMachine = (
    machine: Machine,
    trigger: HTMLButtonElement,
  ) => {
    returnFocusRef.current = trigger;
    setFilters({ machine: machine.id });
  };
  const clearDrawer = () => setFilters({ machine: undefined });
  const retryMachines = () => {
    void machines.refetch();
  };

  return (
    <section className="@container min-w-0 space-y-4">
      <PageHeader title="Machines" hideTitle />
      <h1 className="sr-only">Machines</h1>

      {machines.isError &&
      machines.error instanceof ApiError &&
      machines.error.status === 403 ? (
        <ForbiddenState homePath={getHomePath(user)} />
      ) : (
        <>
          <MachineFilters
            filters={filters}
            isAdmin={isAdmin}
            hasActiveFilters={hasActiveFilters}
            onChange={setFilters}
            onClear={clearFilters}
          />

          <Card title="Status">
            {statusCounts.isError ? (
              <ErrorState
                title="Unable to load status counts"
                message={statusCounts.error?.message ?? "The request failed."}
                onRetry={() => {
                  void statusCounts.refetch();
                }}
              />
            ) : (
              <MachineStatusChips
                selected={filters.status}
                counts={statusCounts.counts}
                total={statusCounts.total}
                isLoading={statusCounts.isLoading}
                onChange={(status) => setFilters({ status })}
              />
            )}
          </Card>

          {machines.isError &&
          machines.error instanceof ApiError &&
          machines.error.status === 404 ? (
            <Card>
              <div
                role="alert"
                className="flex flex-col items-center gap-3 px-4 py-8 text-center"
              >
                <p className="text-sm font-medium text-ink">
                  That factory or line no longer exists
                </p>
                <Button variant="navy" onClick={clearFilters}>
                  Clear filters
                </Button>
              </div>
            </Card>
          ) : machines.isError ? (
            <Card>
              <ErrorState
                title="Unable to load machines"
                message={machines.error.message}
                onRetry={retryMachines}
              />
            </Card>
          ) : machines.isLoading || !data || !machines.meta ? (
            <MachinesResultsSkeleton />
          ) : data.length === 0 ? (
            <Card>
              <EmptyState
                title="No machines match these filters"
                message="Try adjusting or clearing the selected filters."
              />
              <div className="flex justify-center pb-6">
                <Button variant="navy" onClick={clearFilters}>
                  Clear filters
                </Button>
              </div>
            </Card>
          ) : (
            <Card
              title="Machines"
              action={
                <span className="text-xs font-medium text-muted">
                  {machines.meta.total.toLocaleString()} total
                </span>
              }
              className="@container"
            >
              <div
                className={
                  machines.isFetching
                    ? "space-y-4 opacity-60 transition-opacity motion-reduce:transition-none"
                    : "space-y-4"
                }
              >
                <MachineTable
                  machines={data}
                  isAdmin={isAdmin}
                  isFetching={machines.isFetching}
                  onOpen={openMachine}
                />
                <MachineCardList
                  machines={data}
                  isAdmin={isAdmin}
                  isFetching={machines.isFetching}
                  onOpen={openMachine}
                />
                {machines.meta.total > 0 && (
                  <Pagination
                    page={filters.page}
                    totalPages={totalPages}
                    total={machines.meta.total}
                    limit={machines.meta.limit}
                    onPageChange={(page) => setFilters({ page })}
                    isFetching={machines.isFetching}
                  />
                )}
              </div>
            </Card>
          )}
        </>
      )}

      <MachineDrawer
        machineId={filters.machine}
        placeholder={machinePlaceholder}
        onClose={clearDrawer}
        returnFocusRef={returnFocusRef}
      />
    </section>
  );
}

function filtersKey(filters: {
  factoryId?: string;
  lineId?: string;
  status?: string;
  type?: string;
  page: number;
}) {
  return [
    filters.factoryId ?? "",
    filters.lineId ?? "",
    filters.status ?? "",
    filters.type ?? "",
    filters.page,
  ].join("|");
}
