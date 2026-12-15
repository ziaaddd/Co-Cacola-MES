"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/queryKeys";
import useAuth from "@/hooks/useAuth";
import { getMachines } from "@/services/machineService";
import {
  buildMachinesApiParams,
  type MachineFilterState,
} from "@/utils/machineFilters";
import type { MachineStatusCounts } from "@/types/machine";
import { canAccessFactory } from "@/utils/access";
import useMachines from "./useMachines";

export default function useMachineStatusCounts(filters: MachineFilterState) {
  const { user } = useAuth();
  const list = useMachines(filters);
  const params = {
    ...buildMachinesApiParams(filters, { omitStatus: true }),
    limit: 1,
  };
  const enabled =
    Boolean(filters.status) &&
    user !== null &&
    (user.role === "admin" ||
      (Boolean(filters.factoryId) &&
        canAccessFactory(user, filters.factoryId ?? "")));
  const countsQuery = useQuery({
    queryKey: queryKeys.machines.list(params),
    queryFn: () => getMachines(params),
    staleTime: 30_000,
    enabled,
  });
  const counts: MachineStatusCounts | undefined = filters.status
    ? countsQuery.data?.meta.statusCounts
    : list.meta?.statusCounts;
  const total = filters.status
    ? countsQuery.data?.meta.total
    : list.meta?.total;

  return {
    counts,
    total,
    isLoading: filters.status
      ? countsQuery.isFetching
      : list.isFetching,
    isError: filters.status && countsQuery.isError,
    error: countsQuery.error,
    refetch: countsQuery.refetch,
  };
}
