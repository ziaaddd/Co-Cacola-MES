"use client";

import { useQuery } from "@tanstack/react-query";
import { getFactories } from "@/services/factoryService";
import type { FactoryStatus } from "@/types/factory";
import { queryKeys } from "@/hooks/queryKeys";
import useAuth from "@/hooks/useAuth";

export interface FactoryOption {
  id: string;
  name: string;
  code?: string;
  status?: FactoryStatus;
}

export default function useFactoryOptions() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const query = useQuery({
    queryKey: queryKeys.factories.overview("today"),
    queryFn: () => getFactories("today"),
    enabled: isAdmin,
    staleTime: 5 * 60_000,
  });

  const data: FactoryOption[] = isAdmin
    ? (query.data?.data ?? []).map(({ id, name, code, status }) => ({
        id,
        name,
        code,
        status,
      }))
    : user?.assignedFactory
      ? [{ id: user.assignedFactory.id, name: user.assignedFactory.name }]
      : [];

  return { ...query, data, isAdmin };
}
