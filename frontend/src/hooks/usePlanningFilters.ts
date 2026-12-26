"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import useAuth from "@/hooks/useAuth";
import useFactoryOptions from "@/hooks/useFactoryOptions";
import {
  applyPlanningFilterChange,
  parsePlanningFilters,
  serializePlanningFilters,
  type PlanningFilterPatch,
} from "@/utils/planning";

function planningUrl(query: string): string {
  return `/planning${query ? `?${query}` : ""}`;
}

export default function usePlanningFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = useAuth();
  const factories = useFactoryOptions();
  const rawSearch = searchParams.toString();
  const isAdmin = auth.user?.role === "admin";
  const assignedFactoryId = auth.user?.assignedFactory?.id ?? null;
  const parsed = useMemo(
    () =>
      parsePlanningFilters(new URLSearchParams(rawSearch), {
        isAdmin,
        assignedFactoryId,
      }),
    [assignedFactoryId, isAdmin, rawSearch],
  );
  const defaultFactoryId =
    isAdmin && !parsed.factoryId && !factories.isError
      ? factories.data[0]?.id
      : undefined;
  const filters = useMemo(
    () => ({
      ...parsed,
      ...(defaultFactoryId ? { factoryId: defaultFactoryId } : {}),
    }),
    [defaultFactoryId, parsed],
  );
  const serialized = serializePlanningFilters(filters);

  useEffect(() => {
    if (!auth.user || (isAdmin && factories.isLoading)) return;
    if (rawSearch !== serialized) {
      router.replace(planningUrl(serialized), { scroll: false });
    }
  }, [
    auth.user,
    factories.isLoading,
    isAdmin,
    rawSearch,
    router,
    serialized,
  ]);

  const setFilters = useCallback(
    (patch: PlanningFilterPatch) => {
      const next = applyPlanningFilterChange(filters, patch);
      router.replace(
        planningUrl(serializePlanningFilters(next)),
        { scroll: false },
      );
    },
    [filters, router],
  );

  const clearFilters = useCallback(() => {
    const factoryId =
      isAdmin
        ? !factories.isError
          ? factories.data[0]?.id
          : undefined
        : (assignedFactoryId ?? undefined);
    router.replace(
      planningUrl(serializePlanningFilters({ factoryId })),
      { scroll: false },
    );
  }, [
    assignedFactoryId,
    factories.data,
    factories.isError,
    isAdmin,
    router,
  ]);

  return {
    filters,
    setFilters,
    clearFilters,
    factories: factories.data,
    isAdmin,
    factoryOptionsLoading: factories.isLoading,
    factoryOptionsError: factories.isError ? factories.error : null,
    refetchFactories: factories.refetch,
    user: auth.user,
  };
}
