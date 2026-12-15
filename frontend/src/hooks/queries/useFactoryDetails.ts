"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/queryKeys";
import useAuth from "@/hooks/useAuth";
import { getFactory } from "@/services/factoryService";
import type { Period } from "@/types/api";
import { canAccessFactory } from "@/utils/access";

export default function useFactoryDetails(factoryId: string, period: Period) {
  const { user } = useAuth();
  const enabled =
    user !== null &&
    factoryId.length > 0 &&
    canAccessFactory(user, factoryId);
  const query = useQuery({
    queryKey: queryKeys.factories.details(factoryId, period),
    queryFn: () => getFactory(factoryId, period),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[2] === factoryId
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
      (query.data !== undefined && query.data.data.factory.id !== factoryId),
  };
}
