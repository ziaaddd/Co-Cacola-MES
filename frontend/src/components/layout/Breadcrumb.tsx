"use client";

import Link from "next/link";
import useFactoryOptions from "@/hooks/useFactoryOptions";
import useLineOptions from "@/hooks/useLineOptions";
import usePeriod from "@/hooks/usePeriod";
import useRouteContext from "@/hooks/useRouteContext";
import Skeleton from "@/components/ui/Skeleton";
import { withPeriod } from "@/utils/period";

export default function Breadcrumb() {
  const { screen, factoryId, lineId } = useRouteContext();
  const { period } = usePeriod();
  const factories = useFactoryOptions();
  const lines = useLineOptions(factoryId);

  if (screen === "dashboard") {
    return <span>Dashboard / Production</span>;
  }
  if (screen !== "factory" && screen !== "line") {
    return <span>{screen === "other" ? "Page" : screen}</span>;
  }

  const factory = factories.data.find((item) => item.id === factoryId);
  const factoryLoading = factories.isAdmin && factories.isPending;
  if (factoryLoading || (screen === "line" && lines.isAuthorized && lines.isPending)) {
    return <Skeleton className="h-4 w-44 rounded" />;
  }

  const factoryName = factory?.name ?? (factories.isError ? "Factory unavailable" : "Factory not found");
  if (screen === "factory") return <span>{factoryName}</span>;

  const line = lines.data.find((item) => item.id === lineId);
  const lineName = line?.name ?? (lines.isError ? "Lines unavailable" : "Line not found");

  return (
    <span className="flex min-w-0 items-center gap-2">
      <Link
        href={withPeriod(
          `/factories/${encodeURIComponent(factoryId ?? "")}`,
          period,
        )}
        className="truncate hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        {factoryName}
      </Link>
      <span aria-hidden="true" className="text-muted">
        /
      </span>
      <span className="truncate">{lineName}</span>
    </span>
  );
}
