"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/queryKeys";
import useAuth from "@/hooks/useAuth";
import { getLinePlanning } from "@/services/lineService";
import { canAccessFactory } from "@/utils/access";

export default function useLinePlanning(
  factoryId: string,
  lineId: string,
) {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.lines.planning(lineId),
    queryFn: () => getLinePlanning(lineId),
    staleTime: 30_000,
    enabled:
      user !== null &&
      factoryId.length > 0 &&
      lineId.length > 0 &&
      canAccessFactory(user, factoryId),
  });
}
