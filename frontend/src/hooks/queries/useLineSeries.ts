"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/queryKeys";
import useAuth from "@/hooks/useAuth";
import { getLineMetrics } from "@/services/lineService";
import type { Period } from "@/types/api";
import { canAccessFactory } from "@/utils/access";

export default function useLineSeries(
  factoryId: string,
  lineId: string,
  period: Period,
) {
  const { user } = useAuth();
  const enabled =
    user !== null &&
    factoryId.length > 0 &&
    canAccessFactory(user, factoryId) &&
    lineId.length > 0;
  const query = useQuery({
    queryKey: queryKeys.lines.metrics(lineId, period, "oee"),
    queryFn: () => getLineMetrics(lineId, period, "oee"),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[2] === lineId
        ? keepPreviousData(previousData)
        : undefined,
    refetchInterval: period === "today" ? 60_000 : false,
    refetchIntervalInBackground: false,
    enabled,
  });

  return {
    ...query,
    data: query.data?.data,
    meta: query.data?.meta,
    isLoading: query.isLoading,
  };
}
