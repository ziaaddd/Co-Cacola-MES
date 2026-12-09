"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/queryKeys";
import useAuth from "@/hooks/useAuth";
import useRouteContext from "@/hooks/useRouteContext";
import { getLineTimeline } from "@/services/lineService";
import type { Period } from "@/types/api";
import { canAccessFactory } from "@/utils/access";

export default function useLineTimeline(lineId: string, period: Period) {
  const { user } = useAuth();
  const { factoryId } = useRouteContext();
  const enabled =
    user !== null &&
    factoryId !== null &&
    canAccessFactory(user, factoryId) &&
    lineId.length > 0;
  const query = useQuery({
    queryKey: queryKeys.lines.timeline(lineId, period),
    queryFn: () => getLineTimeline(lineId, period),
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
    isLoading:
      query.isLoading ||
      (query.data !== undefined && query.data.data.lineId !== lineId),
  };
}
