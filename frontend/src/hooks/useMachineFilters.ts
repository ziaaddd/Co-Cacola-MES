"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import useAuth from "@/hooks/useAuth";
import {
  applyFilterChange,
  parseMachineFilters,
  serializeMachineFilters,
  type MachineFilterPatch,
} from "@/utils/machineFilters";

function machinesUrl(query: string) {
  return `/machines${query ? `?${query}` : ""}`;
}

export default function useMachineFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const rawSearch = searchParams.toString();
  const isAdmin = user?.role === "admin";
  const assignedFactoryId = user?.assignedFactory?.id ?? null;
  const filters = useMemo(
    () =>
      parseMachineFilters(new URLSearchParams(rawSearch), {
        isAdmin,
        assignedFactoryId,
      }),
    [assignedFactoryId, isAdmin, rawSearch],
  );
  const serialized = serializeMachineFilters(filters);

  useEffect(() => {
    if (rawSearch !== serialized) {
      router.replace(machinesUrl(serialized), { scroll: false });
    }
  }, [rawSearch, router, serialized]);

  const setFilters = useCallback(
    (patch: MachineFilterPatch) => {
      const next = applyFilterChange(filters, patch);
      router.replace(
        machinesUrl(serializeMachineFilters(next)),
        { scroll: false },
      );
    },
    [filters, router],
  );

  const clearFilters = useCallback(() => {
    router.replace(
      machinesUrl(serializeMachineFilters({ page: 1 })),
      { scroll: false },
    );
  }, [router]);

  return { filters, setFilters, clearFilters };
}
