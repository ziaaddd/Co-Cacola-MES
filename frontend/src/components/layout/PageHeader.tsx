"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { RotateCw } from "@/components/icons/lucide";
import { queryKeys } from "@/hooks/queryKeys";

function newestActiveDataUpdate(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient
    .getQueryCache()
    .getAll()
    .filter(
      (query) =>
        query.isActive() &&
        query.queryKey[0] === queryKeys.all[0] &&
        query.queryKey[1] !== "auth",
    )
    .reduce((latest, query) => Math.max(latest, query.state.dataUpdatedAt), 0);
}

export default function PageHeader({
  title,
  hideTitle = false,
}: {
  title?: string;
  hideTitle?: boolean;
} = {}) {
  const queryClient = useQueryClient();
  const queryCache = queryClient.getQueryCache();
  const subscribe = useCallback(
    (onStoreChange: () => void) =>
      queryCache.subscribe(() => onStoreChange()),
    [queryCache],
  );
  const getSnapshot = useCallback(
    () => newestActiveDataUpdate(queryClient),
    [queryClient],
  );
  const dataUpdatedAt = useSyncExternalStore(subscribe, getSnapshot, () => 0);
  const isFetching = useIsFetching() > 0;

  return (
    <div className="mb-5 flex min-h-9 min-w-0 flex-wrap items-center justify-between gap-3">
      {!hideTitle &&
        (title ? (
          <p className="min-w-0 flex-1 break-words text-sm font-semibold text-ink">
            {title}
          </p>
        ) : (
          <h1 className="min-w-0 flex-1 break-words text-sm font-semibold text-ink">
            <Breadcrumb />
          </h1>
        ))}
      <div className="ml-auto flex shrink-0 items-center gap-3">
        {dataUpdatedAt > 0 && (
          <span className="text-xs text-muted">
            Updated{" "}
            {new Intl.DateTimeFormat(undefined, {
              hour: "2-digit",
              minute: "2-digit",
              hourCycle: "h23",
            }).format(dataUpdatedAt)}
          </span>
        )}
        <button
          type="button"
          aria-label="Refresh"
          onClick={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.all });
          }}
          className="inline-flex min-h-9 items-center gap-2 rounded-pill px-3 text-sm font-medium text-navy transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <RotateCw
            aria-hidden="true"
            className={`size-4 ${isFetching ? "motion-safe:animate-spin" : ""}`}
          />
          <span>Refresh</span>
        </button>
      </div>
    </div>
  );
}
