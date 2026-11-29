"use client";

import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { RouteIcon } from "@/components/icons";
import { ChevronDown } from "@/components/icons/lucide";
import Skeleton from "@/components/ui/Skeleton";
import useLineOptions from "@/hooks/useLineOptions";
import usePeriod from "@/hooks/usePeriod";
import { cn } from "@/utils/cn";
import { withPeriod } from "@/utils/period";
import type { LineStatus } from "@/types/line";

interface LineSelectProps {
  factoryId: string | null;
  lineId: string | null;
}

const triggerClass =
  "inline-flex min-h-10 max-w-52 shrink-0 items-center gap-2 rounded-pill bg-navy px-3 text-sm font-medium text-white shadow-card transition-colors hover:bg-navy-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

const statusDot: Record<LineStatus, string> = {
  active: "bg-status-running",
  stopped: "bg-status-stopped",
  maintenance: "bg-status-maintenance",
};

export default function LineSelect({
  factoryId,
  lineId,
}: LineSelectProps) {
  const router = useRouter();
  const { period } = usePeriod();
  const { data: lines, isAuthorized, isError, isPending } =
    useLineOptions(factoryId);
  const currentLine = lines.find((line) => line.id === lineId);

  if (factoryId && isAuthorized && isPending) {
    return <Skeleton className="h-10 w-32 shrink-0 rounded-pill" />;
  }

  if (isError) {
    return (
      <button
        type="button"
        disabled
        title="Could not load lines"
        className={cn(triggerClass, "cursor-not-allowed opacity-60")}
      >
        <RouteIcon size={18} className="shrink-0" />
        <span className="truncate">Could not load lines</span>
      </button>
    );
  }

  if (!factoryId || !isAuthorized) {
    return (
      <div
        title={
          factoryId
            ? "You do not have access to this factory"
            : "No factory selected"
        }
        className={cn(triggerClass, "cursor-default opacity-70")}
      >
        <RouteIcon size={18} className="shrink-0" />
        <span className="truncate">Lines unavailable</span>
      </div>
    );
  }

  const triggerLabel =
    lineId === null ? "All lines" : currentLine?.name ?? "Line not found";
  const factoryPath = `/factories/${encodeURIComponent(factoryId)}`;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className={triggerClass} title={triggerLabel}>
          <RouteIcon size={18} className="shrink-0" />
          <span className="truncate">{triggerLabel}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 max-h-[min(60vh,24rem)] min-w-52 overflow-y-auto rounded-xl border border-line bg-surface p-1.5 text-ink shadow-card"
        >
          <DropdownMenu.Item
            onSelect={() => router.push(withPeriod(factoryPath, period))}
            className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-page"
          >
            <span className="min-w-0 flex-1">All lines</span>
            {lineId === null && (
              <span aria-hidden="true" className="font-semibold text-brand-red">
                ✓
              </span>
            )}
          </DropdownMenu.Item>
          {lines.map((line) => (
            <DropdownMenu.Item
              key={line.id}
              onSelect={() =>
                router.push(
                  withPeriod(
                    `${factoryPath}/lines/${encodeURIComponent(line.id)}`,
                    period,
                  ),
                )
              }
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-page"
            >
              <span
                aria-hidden="true"
                title={line.status}
                className={cn("size-2 shrink-0 rounded-full", statusDot[line.status])}
              />
              <span className="min-w-0 flex-1 truncate">{line.name}</span>
              {line.id === lineId && (
                <span aria-hidden="true" className="font-semibold text-brand-red">
                  ✓
                </span>
              )}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
