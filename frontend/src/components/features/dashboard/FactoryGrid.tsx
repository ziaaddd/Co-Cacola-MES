"use client";

import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import FactoryCard, {
  FactoryCardSkeleton,
} from "@/components/features/dashboard/FactoryCard";
import useFactoriesOverview from "@/hooks/queries/useFactoriesOverview";
import type { Period } from "@/types/api";

export function FactoryGridSkeleton() {
  return (
    <ul
      role="list"
      aria-label="Loading factories"
      className="grid list-none items-start gap-4"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(18rem, 1fr))" }}
    >
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index} className="min-w-0">
          <FactoryCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

export default function FactoryGrid({ period }: { period: Period }) {
  const { data, isLoading, isError, error, refetch } =
    useFactoriesOverview(period);

  if (isLoading) return <FactoryGridSkeleton />;

  if (isError) {
    return (
      <ErrorState
        title="Could not load factories"
        message={
          error instanceof Error
            ? error.message
            : "Unable to load factory data. Please try again."
        }
        onRetry={() => void refetch()}
      />
    );
  }

  if (!data?.length) {
    return (
      <EmptyState
        title="No factories found"
        message="There are no factories available for this account."
      />
    );
  }

  return (
    <ul
      role="list"
      aria-label="Factories"
      className="grid list-none items-start gap-4"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(18rem, 1fr))" }}
    >
      {data.map((factory) => (
        <li key={factory.id} className="min-w-0">
          <FactoryCard factory={factory} period={period} />
        </li>
      ))}
    </ul>
  );
}
