"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/queryKeys";
import { getFactories } from "@/services/factoryService";
import type { Period } from "@/types/api";

export default function useFactoriesOverview(period: Period) {
  const query = useQuery({
    queryKey: queryKeys.factories.overview(period),
    queryFn: () => getFactories(period),
    placeholderData: keepPreviousData,
    refetchInterval: period === "today" ? 60_000 : false,
    refetchIntervalInBackground: false,
  });

  return {
    data: query.data?.data,
    meta: query.data?.meta,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
