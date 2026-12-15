"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/queryKeys";
import { getMachine } from "@/services/machineService";
import type { Machine, MachineDetails } from "@/types/machine";

export default function useMachine(
  machineId: string | undefined,
  placeholder: Machine | undefined,
) {
  const query = useQuery<Machine | MachineDetails>({
    queryKey: queryKeys.machines.details(machineId ?? ""),
    queryFn: () => {
      if (!machineId) {
        throw new Error("A machine id is required to load machine details.");
      }
      return getMachine(machineId);
    },
    placeholderData: placeholder,
    staleTime: 30_000,
    enabled: Boolean(machineId),
  });

  return { ...query, data: query.data };
}
