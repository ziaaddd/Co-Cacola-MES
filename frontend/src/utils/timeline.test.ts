import { describe, expect, it } from "vitest";
import {
  buildSegments,
  formatTimelineLabel,
  mergeAdjacentEvents,
} from "@/utils/timeline";
import type { TimelineEvent } from "@/types/timeline";

const rangeStart = Date.parse("2026-01-01T00:00:00.000Z");
const rangeEnd = Date.parse("2026-01-01T04:00:00.000Z");
const now = Date.parse("2026-01-01T03:00:00.000Z");

describe("formatTimelineLabel", () => {
  it("formats time and weekday in the requested time zone", () => {
    const timestamp = Date.parse("2026-01-01T22:00:00.000Z");

    expect(formatTimelineLabel(timestamp, false, "Africa/Cairo")).toBe("00:00");
    expect(formatTimelineLabel(timestamp, true, "Africa/Cairo")).toBe("Fri");
  });
});

function event(
  startMinute: number,
  endMinute: number | null,
  status: TimelineEvent["status"] = "running",
  reason = "Production",
): TimelineEvent {
  return {
    status,
    reason,
    startedAt: new Date(rangeStart + startMinute * 60_000).toISOString(),
    endedAt:
      endMinute === null
        ? null
        : new Date(rangeStart + endMinute * 60_000).toISOString(),
  };
}

describe("mergeAdjacentEvents", () => {
  it("joins contiguous events with the same status and reason, preserving other events", () => {
    const result = mergeAdjacentEvents(
      [
        event(60, 90),
        event(30, 60),
        event(90, 120, "idle", "Waiting"),
      ],
      now,
    );

    expect(result).toEqual([
      event(30, 90),
      event(90, 120, "idle", "Waiting"),
    ]);
  });

  it("treats an open event as ending at now when checking adjacency", () => {
    const result = mergeAdjacentEvents(
      [event(0, null), event(150, 180)],
      now,
    );

    expect(result).toEqual([event(0, 180)]);
  });
});

describe("buildSegments", () => {
  it("clips events at the start and end of the range and sorts them", () => {
    const result = buildSegments(
      [event(240, 300, "idle", "Waiting"), event(-60, 60)],
      rangeStart,
      rangeEnd,
      now,
    );

    expect(result.map(({ status, leftPct, widthPct }) => ({
      status,
      leftPct,
      widthPct,
    }))).toEqual([
      { status: "running", leftPct: 0, widthPct: 25 },
      { status: "gap", leftPct: 25, widthPct: 75 },
    ]);
  });

  it("ends open events at now and leaves the future as a gap", () => {
    const result = buildSegments(
      [event(60, null)],
      rangeStart,
      rangeEnd,
      now,
    );

    expect(result.map(({ status, leftPct, widthPct }) => ({
      status,
      leftPct,
      widthPct,
    }))).toEqual([
      { status: "gap", leftPct: 0, widthPct: 25 },
      { status: "running", leftPct: 25, widthPct: 50 },
      { status: "gap", leftPct: 75, widthPct: 25 },
    ]);
  });

  it("fills no-event and internal gaps while keeping sorted widths at 100%", () => {
    const result = buildSegments(
      [event(120, 180, "stopped", "Changeover"), event(0, 60)],
      rangeStart,
      rangeEnd,
      rangeEnd,
    );

    expect(result.map(({ status }) => status)).toEqual([
      "running",
      "gap",
      "stopped",
      "gap",
    ]);
    expect(
      result.reduce((sum, segment) => sum + segment.widthPct, 0),
    ).toBeCloseTo(100, 2);
    expect(result.every((segment) => segment.widthPct >= 0)).toBe(true);
  });

  it("returns a full-width gap when there are no events", () => {
    expect(buildSegments([], rangeStart, rangeEnd, now)).toMatchObject([
      { status: "gap", leftPct: 0, widthPct: 100 },
    ]);
  });
});
