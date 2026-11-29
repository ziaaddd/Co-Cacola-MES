"use client";

import { useQuery } from "@tanstack/react-query";
import { getFactoryLines } from "@/services/factoryService";
import type { FactoryLines } from "@/types/factory";
import { queryKeys } from "@/hooks/queryKeys";
import useAuth from "@/hooks/useAuth";
import { canAccessFactory } from "@/utils/access";

export default function useLineOptions(factoryId: string | null) {
  const { user } = useAuth();
  const isAuthorized =
    factoryId !== null && user !== null && canAccessFactory(user, factoryId);

  const query = useQuery<FactoryLines>({
    queryKey: queryKeys.factories.lines(factoryId ?? ""),
    queryFn: () => {
      if (factoryId === null) {
        throw new Error("A factory id is required to load lines.");
      }
      return getFactoryLines(factoryId);
    },
    enabled: isAuthorized,
    staleTime: 5 * 60_000,
  });

  return { ...query, data: query.data ?? [], isAuthorized };
}
