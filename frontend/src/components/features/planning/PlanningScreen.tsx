"use client";

import { useEffect } from "react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import ForbiddenState from "@/components/ui/ForbiddenState";
import NotFoundState from "@/components/ui/NotFoundState";
import LinePlanCard from "@/components/features/planning/LinePlanCard";
import LinePlanCardSkeleton from "@/components/features/planning/LinePlanCardSkeleton";
import PlanningFilters from "@/components/features/planning/PlanningFilters";
import PlanningScreenSkeleton from "@/components/features/planning/PlanningScreenSkeleton";
import PlanningSummary from "@/components/features/planning/PlanningSummary";
import useFactoryPlanning from "@/hooks/queries/useFactoryPlanning";
import useLineOptions from "@/hooks/useLineOptions";
import useNow from "@/hooks/useNow";
import usePlanningFilters from "@/hooks/usePlanningFilters";
import { ApiError } from "@/services/api";
import { getHomePath } from "@/utils/access";
import { summarizePlans } from "@/utils/planning";

export default function PlanningScreen() {
  const {
    filters,
    setFilters,
    clearFilters,
    factories,
    isAdmin,
    factoryOptionsLoading,
    factoryOptionsError,
    refetchFactories,
    user,
  } = usePlanningFilters();
  const factoryId = filters.factoryId ?? "";
  const lineOptions = useLineOptions(factoryId || null);
  const selectedLineMissing =
    Boolean(filters.lineId) &&
    !lineOptions.isLoading &&
    !lineOptions.isError &&
    !lineOptions.data.some((line) => line.id === filters.lineId);

  useEffect(() => {
    if (selectedLineMissing) setFilters({ lineId: undefined });
  }, [selectedLineMissing, setFilters]);

  const visibleLines = filters.lineId
    ? lineOptions.data.filter((line) => line.id === filters.lineId)
    : lineOptions.data;
  const planning = useFactoryPlanning(factoryId, visibleLines);
  const now = useNow();
  const nowReady = now.getTime() > 0;
  const allPlans = planning.flatMap(({ plans }) => plans);
  const summary = summarizePlans(allPlans, now);

  if (!user || (isAdmin && factoryOptionsLoading) || lineOptions.isLoading) {
    return <PlanningScreenSkeleton />;
  }

  if (factoryOptionsError) {
    return (
      <PlanningShell>
        <Card>
          <ErrorState
            title="Could not load factories"
            message={factoryOptionsError.message}
            onRetry={() => void refetchFactories()}
          />
        </Card>
      </PlanningShell>
    );
  }

  if (!isAdmin && !factoryId) {
    return (
      <PlanningShell>
        <ForbiddenState homePath={getHomePath(user)} />
      </PlanningShell>
    );
  }

  if (isAdmin && !factoryId) {
    return (
      <PlanningShell>
        <EmptyState
          title="No factories available"
          message="There are no factories to show planning for."
        />
      </PlanningShell>
    );
  }

  if (lineOptions.isError) {
    if (
      lineOptions.error instanceof ApiError &&
      lineOptions.error.status === 403
    ) {
      return (
        <PlanningShell>
          <ForbiddenState homePath={getHomePath(user)} />
        </PlanningShell>
      );
    }
    if (
      lineOptions.error instanceof ApiError &&
      [400, 404].includes(lineOptions.error.status)
    ) {
      return (
        <PlanningShell>
          <Card>
            <NotFoundState />
            <div className="flex justify-center">
              <Button
                variant="navy"
                className="min-h-11"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </div>
          </Card>
        </PlanningShell>
      );
    }
    return (
      <PlanningShell>
        <Card>
          <ErrorState
            title="Could not load lines"
            message={lineOptions.error.message}
            onRetry={() => void lineOptions.refetch()}
          />
        </Card>
      </PlanningShell>
    );
  }

  if (selectedLineMissing) return <PlanningScreenSkeleton />;

  const summaryLoading = !nowReady || planning.some((entry) => entry.isLoading);

  return (
    <PlanningShell>
      <PlanningFilters
        filters={filters}
        isAdmin={isAdmin}
        factories={factories}
        lines={lineOptions.data}
        onChange={setFilters}
      />
      <PlanningSummary
        lineCount={visibleLines.length}
        summary={summary}
        isLoading={summaryLoading}
      />

      {visibleLines.length === 0 ? (
        <EmptyState
          title="No lines found"
          message="This factory has no lines available for planning."
        />
      ) : (
        <div className="space-y-4">
          {planning.map((entry) =>
            entry.isLoading || !nowReady ? (
              <LinePlanCardSkeleton
                key={entry.line.id}
                factoryId={factoryId}
                line={entry.line}
              />
            ) : (
              <LinePlanCard
                key={entry.line.id}
                factoryId={factoryId}
                line={entry.line}
                plans={entry.plans}
                isLoading={entry.isLoading}
                isError={entry.isError}
                error={entry.error}
                onRetry={() => void entry.refetch()}
                now={now}
                user={user}
              />
            ),
          )}
        </div>
      )}
    </PlanningShell>
  );
}

function PlanningShell({ children }: { children: React.ReactNode }) {
  return (
    <section className="@container min-w-0 space-y-4">
      <header>
        <PageHeader title="Planning" hideTitle />
        <h1 className="sr-only">Planning</h1>
      </header>
      {children}
    </section>
  );
}
