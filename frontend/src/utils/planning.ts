import type { PlanningItem } from "@/types/planning";
import { isObjectId } from "@/utils/ids";

export type PlanTimingPhase =
  | "running"
  | "overdue"
  | "upcoming"
  | "late_start";

export interface PlanTiming {
  phase: PlanTimingPhase;
  label: string;
}

export interface PlanningFilters {
  factoryId?: string;
  lineId?: string;
}

export interface PlanningFilterContext {
  isAdmin: boolean;
  assignedFactoryId: string | null;
}

export interface PlanningFilterPatch {
  factoryId?: string;
  lineId?: string;
}

export interface PlanningSummary {
  inProgress: number;
  planned: number;
  overdue: number;
}

export function formatDurationShort(milliseconds: number): string {
  const totalMinutes = Math.floor(Math.max(0, milliseconds) / 60_000);
  if (totalMinutes === 0) return "less than 1 min";

  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return hours > 0 ? `${days} d ${hours} h` : `${days} d`;
  if (hours > 0) return minutes > 0 ? `${hours} h ${minutes} min` : `${hours} h`;
  return `${minutes} min`;
}

export function describePlanTiming(
  plan: PlanningItem,
  now: Date,
): PlanTiming {
  const start = Date.parse(plan.startTime);
  const end = Date.parse(plan.endTime);
  const current = now.getTime();

  if (plan.status === "in_progress") {
    return current <= end
      ? {
          phase: "running",
          label: `${formatDurationShort(end - current)} left`,
        }
      : {
          phase: "overdue",
          label: `Overdue by ${formatDurationShort(current - end)}`,
        };
  }

  return current < start
    ? {
        phase: "upcoming",
        label: `Starts in ${formatDurationShort(start - current)}`,
      }
    : {
        phase: "late_start",
        label: `Should have started ${formatDurationShort(current - start)} ago`,
      };
}

function localDateKey(date: Date, timeZone?: string): string {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  };
  if (timeZone) options.timeZone = timeZone;
  const parts = new Intl.DateTimeFormat("en-US", options).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function nextDateKey(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1))
    .toISOString()
    .slice(0, 10);
}

function dayLabel(date: Date, now: Date, timeZone?: string): string {
  if (localDateKey(date, timeZone) === localDateKey(now, timeZone)) {
    return "Today";
  }

  if (
    localDateKey(date, timeZone) === nextDateKey(localDateKey(now, timeZone))
  ) {
    return "Tomorrow";
  }

  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "2-digit",
    month: "short",
  };
  if (timeZone) options.timeZone = timeZone;
  return new Intl.DateTimeFormat("en-GB", options).format(date);
}

function localTime(date: Date, timeZone?: string): string {
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  };
  if (timeZone) options.timeZone = timeZone;
  return new Intl.DateTimeFormat("en-GB", options).format(date);
}

export function formatPlanWindow(
  startISO: string,
  endISO: string,
  now: Date,
  timeZone?: string,
): string {
  const start = new Date(startISO);
  const end = new Date(endISO);
  const startDay = localDateKey(start, timeZone);
  const endDay = localDateKey(end, timeZone);
  const startLabel = `${dayLabel(start, now, timeZone)} ${localTime(start, timeZone)}`;
  const endLabel =
    startDay === endDay
      ? localTime(end, timeZone)
      : `${dayLabel(end, now, timeZone)} ${localTime(end, timeZone)}`;

  return `${startLabel} to ${endLabel}`;
}

export function summarizePlans(
  items: readonly PlanningItem[],
  now: Date,
): PlanningSummary {
  return items.reduce<PlanningSummary>(
    (summary, plan) => {
      const timing = describePlanTiming(plan, now);
      if (plan.status === "in_progress") summary.inProgress += 1;
      else summary.planned += 1;
      if (timing.phase === "overdue" || timing.phase === "late_start") {
        summary.overdue += 1;
      }
      return summary;
    },
    { inProgress: 0, planned: 0, overdue: 0 },
  );
}

export function sortPlansForDisplay(
  items: readonly PlanningItem[],
): PlanningItem[] {
  return items
    .map((plan, index) => ({ plan, index }))
    .sort(
      (left, right) =>
        Number(right.plan.status === "in_progress") -
          Number(left.plan.status === "in_progress") ||
        left.index - right.index,
    )
    .map(({ plan }) => plan);
}

export function parsePlanningFilters(
  searchParams: Pick<URLSearchParams, "get">,
  { isAdmin, assignedFactoryId }: PlanningFilterContext,
): PlanningFilters {
  const requestedFactoryId = searchParams.get("factoryId");
  const factoryId = isAdmin
    ? isObjectId(requestedFactoryId)
      ? requestedFactoryId
      : undefined
    : (assignedFactoryId ?? undefined);
  const requestedLineId = searchParams.get("lineId");
  const filters: PlanningFilters = {};

  if (factoryId) filters.factoryId = factoryId;
  if (factoryId && isObjectId(requestedLineId)) {
    filters.lineId = requestedLineId;
  }
  return filters;
}

export function serializePlanningFilters(filters: PlanningFilters): string {
  const params = new URLSearchParams();
  if (filters.factoryId) params.set("factoryId", filters.factoryId);
  if (filters.lineId && filters.factoryId) {
    params.set("lineId", filters.lineId);
  }
  return params.toString();
}

export function applyPlanningFilterChange(
  current: PlanningFilters,
  patch: PlanningFilterPatch,
): PlanningFilters {
  const next = { ...current, ...patch };
  if (patch.factoryId !== undefined && patch.factoryId !== current.factoryId) {
    delete next.lineId;
  }
  if (!next.factoryId || !next.lineId) delete next.lineId;
  if (!next.factoryId) delete next.factoryId;
  return next;
}
