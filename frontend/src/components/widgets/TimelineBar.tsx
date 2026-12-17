"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Tooltip } from "radix-ui";
import { ActivityIcon } from "@/components/icons";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import type { TimelineEvent, TimelineStatus } from "@/types/timeline";
import { formatDuration } from "@/utils/format";
import {
  buildSegments,
  formatTimelineLabel,
  type TimelineDateInput,
} from "@/utils/timeline";
import { cn } from "@/utils/cn";

export interface TimelineRow {
  id: string;
  label: string;
  events: TimelineEvent[];
}

export interface TimelineBarProps {
  rows: TimelineRow[];
  rangeStart: TimelineDateInput;
  rangeEnd: TimelineDateInput;
  now?: number;
  onRowClick?: (id: string) => void;
  isLoading: boolean;
}

type TimelineSegment = ReturnType<typeof buildSegments>[number];

const statusNames: Record<TimelineStatus | "gap", string> = {
  running: "Running",
  idle: "Idle",
  stopped: "Stopped",
  faulty: "Faulty",
  maintenance: "Maintenance",
  gap: "No activity",
};

const statusColors: Record<TimelineStatus | "gap", string> = {
  running: "bg-status-running",
  idle: "bg-status-idle",
  stopped: "bg-status-stopped",
  faulty: "bg-status-faulty",
  maintenance: "bg-status-maintenance",
  gap: "",
};

const legendStatuses: TimelineStatus[] = [
  "running",
  "idle",
  "stopped",
  "faulty",
  "maintenance",
];

function timestampLabel(timestamp: number, longRange: boolean) {
  return formatTimelineLabel(timestamp, longRange);
}

function segmentDescription(
  segment: TimelineSegment,
  rangeEnd: number,
  now: number,
) {
  const start = segment.startedAt ? Date.parse(segment.startedAt) : now;
  const end = segment.endedAt ? Date.parse(segment.endedAt) : rangeEnd;
  const duration = Math.max(0, (end - start) / 60_000);
  const startLabel = timestampLabel(start, false);
  const endLabel = timestampLabel(end, false);
  const reason = segment.reason?.trim();
  return {
    name: statusNames[segment.status],
    reason: reason || (segment.status === "gap" ? "No recorded event" : "No reason recorded"),
    interval: `${startLabel}–${endLabel}`,
    duration: formatDuration(duration),
  };
}

function TimelineSkeleton() {
  return (
    <Card
      title="Time line"
      icon={<ActivityIcon size={20} aria-hidden="true" />}
      className="h-[360px] min-w-0"
    >
      <div className="space-y-5" aria-hidden="true">
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[8rem_minmax(0,1fr)]"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-5 w-full rounded" />
          </div>
        ))}
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-4 w-52" />
      </div>
    </Card>
  );
}

function SegmentTooltip({
  segment,
  rangeEnd,
  now,
  children,
}: {
  segment: TimelineSegment;
  rangeEnd: number;
  now: number;
  children: ReactNode;
}) {
  const description = segmentDescription(segment, rangeEnd, now);
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={5}
          className="z-50 max-w-56 rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-card"
        >
          <p className="font-semibold text-ink">{description.name}</p>
          <p className="mt-1 break-words text-muted">{description.reason}</p>
          <p className="mt-1 tabular-nums text-muted">
            {description.interval} · {description.duration}
          </p>
          <Tooltip.Arrow className="fill-surface" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export default function TimelineBar({
  rows,
  rangeStart,
  rangeEnd,
  now,
  onRowClick,
  isLoading,
}: TimelineBarProps) {
  const [defaultNow, setDefaultNow] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMounted(true);
      if (now === undefined) setDefaultNow(Date.now());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [now]);

  if (isLoading) return <TimelineSkeleton />;

  const start = toTimestamp(rangeStart);
  const end = toTimestamp(rangeEnd);
  const currentNow = now ?? defaultNow ?? end;
  const longRange = end - start > 24 * 60 * 60_000;
  const statusesInUse = new Set(
    rows.flatMap((row) =>
      buildSegments(row.events, rangeStart, rangeEnd, currentNow)
        .map((segment) => segment.status)
        .filter((status): status is TimelineStatus => status !== "gap"),
    ),
  );
  const axisLabels = [start, start + (end - start) / 2, end].map((time) =>
    timestampLabel(time, longRange),
  );

  return (
    <Tooltip.Provider delayDuration={250}>
      <Card
        title="Time line"
        icon={<ActivityIcon size={20} aria-hidden="true" />}
        className="h-[360px] min-w-0"
      >
        {rows.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center">
            <EmptyState title="No timeline data" message="No activity was recorded for this period." />
          </div>
        ) : (
          <div className="flex h-[280px] min-w-0 flex-col">
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden pr-1">
              {rows.map((row) => {
                const segments = buildSegments(
                  row.events,
                  rangeStart,
                  rangeEnd,
                  currentNow,
                );
                const label = onRowClick ? (
                  <button
                    type="button"
                    onClick={() => onRowClick(row.id)}
                    className="max-w-full truncate text-left text-[10px] font-semibold uppercase tracking-wide text-ink hover:text-navy-ink focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                    title={row.label}
                  >
                    {row.label}
                  </button>
                ) : (
                  <span
                    className="max-w-full truncate text-[10px] font-semibold uppercase tracking-wide text-ink"
                    title={row.label}
                  >
                    {row.label}
                  </span>
                );

                return (
                  <div
                    key={row.id}
                    className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-[8rem_minmax(0,1fr)]"
                  >
                    {label}
                    <div
                      role="group"
                      aria-label={`${row.label} status timeline`}
                      className="relative flex h-5 min-w-0 overflow-hidden rounded-sm bg-line"
                    >
                      {segments.map((segment, index) => {
                        const description = segmentDescription(
                          segment,
                          end,
                          currentNow,
                        );
                        return (
                          <SegmentTooltip
                            key={`${row.id}-${index}-${segment.startedAt}`}
                            segment={segment}
                            rangeEnd={end}
                            now={currentNow}
                          >
                            <button
                              type="button"
                              aria-label={`${row.label}: ${description.name}, ${description.reason}${mounted ? `, ${description.interval}` : ""}, ${description.duration}`}
                              className={cn(
                                "absolute inset-y-0 min-w-[2px] border-0 p-0 outline-offset-1 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-navy",
                                statusColors[segment.status],
                                segment.status === "gap" &&
                                  "bg-[repeating-linear-gradient(135deg,var(--color-line)_0,var(--color-line)_3px,var(--color-surface)_3px,var(--color-surface)_6px)]",
                              )}
                              style={{
                                left: `${segment.leftPct}%`,
                                width: `${segment.widthPct}%`,
                              }}
                            />
                          </SegmentTooltip>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div
              aria-hidden={!mounted}
              className="mt-3 flex min-h-6 justify-between border-t border-line pt-2 text-[10px] tabular-nums text-muted"
            >
              {mounted &&
                axisLabels.map((label, index) => (
                  <span key={`${index}-${label}`}>{label}</span>
                ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
              {legendStatuses
                .filter((status) => statusesInUse.has(status))
                .map((status) => (
                  <span
                    key={status}
                    className="inline-flex items-center gap-1.5 text-[10px] text-muted"
                  >
                    <span
                      aria-hidden="true"
                      className={cn("size-2 rounded-full", statusColors[status])}
                    />
                    {statusNames[status]}
                  </span>
                ))}
            </div>
          </div>
        )}
      </Card>
    </Tooltip.Provider>
  );
}

function toTimestamp(value: TimelineDateInput): number {
  return value instanceof Date
    ? value.getTime()
    : typeof value === "number"
      ? value
      : Date.parse(value);
}
