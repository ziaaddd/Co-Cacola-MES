"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/queryKeys";
import useAuth from "@/hooks/useAuth";
import { getMachines } from "@/services/machineService";
import {
  buildMachinesApiParams,
  type MachineFilterState,
} from "@/utils/machineFilters";
import { canAccessFactory } from "@/utils/access";

export default function useMachines(filters: MachineFilterState) {
  const { user } = useAuth();
  const params = buildMachinesApiParams(filters, { omitStatus: false });
  const enabled =
    user !== null &&
    (user.role === "admin" ||
      (Boolean(filters.factoryId) &&
        canAccessFactory(user, filters.factoryId ?? "")));
  const query = useQuery({
    queryKey: queryKeys.machines.list(params),
    queryFn: () => getMachines(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled,
  });

  return {
    ...query,
    data: query.data?.data,
    meta: query.data?.meta,
  };
}
