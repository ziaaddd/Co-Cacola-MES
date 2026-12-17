import type { TimelineEvent, TimelineStatus } from "@/types/timeline";

export type TimelineDateInput = string | number | Date;

export interface TimelineSegment {
  status: TimelineStatus | "gap";
  reason?: string;
  startedAt?: string;
  endedAt?: string;
  leftPct: number;
  widthPct: number;
}

export function formatTimelineLabel(
  timestamp: number,
  longRange: boolean,
  timeZone?: string,
): string {
  const options: Intl.DateTimeFormatOptions = longRange
    ? { weekday: "short" }
    : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
  if (timeZone) options.timeZone = timeZone;

  return new Intl.DateTimeFormat(longRange ? "en-US" : "en-GB", options).format(
    timestamp,
  );
}

export function mergeAdjacentEvents(
  events: readonly TimelineEvent[],
  now: number = Date.now(),
): TimelineEvent[] {
  const sorted = events
    .map((event, index) => ({ event, index, start: Date.parse(event.startedAt) }))
    .filter(({ start }) => Number.isFinite(start))
    .sort((a, b) => a.start - b.start || a.index - b.index);

  const merged: TimelineEvent[] = [];
  let previousEnd = Number.NEGATIVE_INFINITY;

  for (const { event, start } of sorted) {
    const previous = merged.at(-1);
    const eventEnd =
      event.endedAt === null
        ? now
        : (Date.parse(event.endedAt) || start);
    if (
      previous &&
      previous.status === event.status &&
      previous.reason === event.reason &&
      start <= previousEnd
    ) {
      merged[merged.length - 1] = {
        ...previous,
        endedAt: event.endedAt,
      };
      previousEnd = Math.max(previousEnd, eventEnd);
      continue;
    }

    merged.push({ ...event });
    previousEnd = eventEnd;
  }

  return merged;
}

export function buildSegments(
  events: readonly TimelineEvent[],
  rangeStart: TimelineDateInput,
  rangeEnd: TimelineDateInput,
  now: number = Date.now(),
): TimelineSegment[] {
  const start = toTimestamp(rangeStart);
  const end = toTimestamp(rangeEnd);
  const rangeDuration = end - start;
  if (!Number.isFinite(start) || !Number.isFinite(end) || rangeDuration <= 0) {
    return [];
  }

  const segments: TimelineSegment[] = [];
  let cursor = start;

  for (const event of mergeAdjacentEvents(events, now)) {
    const eventStart = Date.parse(event.startedAt);
    const parsedEventEnd = event.endedAt === null ? now : Date.parse(event.endedAt);
    if (!Number.isFinite(eventStart) || !Number.isFinite(parsedEventEnd)) continue;

    const clippedStart = Math.max(start, cursor, eventStart);
    const clippedEnd = Math.min(end, now, parsedEventEnd);
    if (clippedEnd <= clippedStart) continue;

    if (clippedStart > cursor) {
      appendSegment(segments, "gap", undefined, cursor, clippedStart, start, rangeDuration);
    }
    appendSegment(
      segments,
      event.status,
      event.reason,
      clippedStart,
      clippedEnd,
      start,
      rangeDuration,
    );
    cursor = clippedEnd;
  }

  if (cursor < end) {
    appendSegment(segments, "gap", undefined, cursor, end, start, rangeDuration);
  }

  return segments;
}

function appendSegment(
  segments: TimelineSegment[],
  status: TimelineStatus | "gap",
  reason: string | undefined,
  start: number,
  end: number,
  rangeStart: number,
  rangeDuration: number,
) {
  if (end <= start) return;
  const segment: TimelineSegment = {
    status,
    leftPct: ((start - rangeStart) / rangeDuration) * 100,
    widthPct: ((end - start) / rangeDuration) * 100,
    startedAt: new Date(start).toISOString(),
    endedAt: new Date(end).toISOString(),
  };
  if (reason !== undefined) segment.reason = reason;
  segments.push(segment);
}

function toTimestamp(value: TimelineDateInput): number {
  return value instanceof Date
    ? value.getTime()
    : typeof value === "number"
      ? value
      : Date.parse(value);
}
