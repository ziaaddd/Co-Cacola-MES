"use client";

import { useQueries } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/queryKeys";
import useAuth from "@/hooks/useAuth";
import { getLinePlanning } from "@/services/lineService";
import type { LineFilterItem } from "@/types/line";
import { canAccessFactory } from "@/utils/access";

export default function useFactoryPlanning(
  factoryId: string,
  lines: LineFilterItem[],
) {
  const { user } = useAuth();
  const authorized =
    user !== null &&
    factoryId.length > 0 &&
    canAccessFactory(user, factoryId);
  const results = useQueries({
    queries: lines.map((line) => ({
      queryKey: queryKeys.lines.planning(line.id),
      queryFn: () => getLinePlanning(line.id),
      staleTime: 30_000,
      enabled: authorized,
    })),
  });

  return lines.map((line, index) => {
    const query = results[index];
    if (!query) {
      throw new Error(`Planning query result missing for line ${line.id}.`);
    }
    return {
      line,
      plans: query.data ?? [],
      isLoading: query.isLoading,
      isFetching: query.isFetching,
      isError: query.isError,
      error: query.error,
      refetch: query.refetch,
    };
  });
}
