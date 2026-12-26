import { describe, expect, it } from "vitest";
import type { PlanningItem } from "@/types/planning";
import {
  applyPlanningFilterChange,
  describePlanTiming,
  formatDurationShort,
  formatPlanWindow,
  parsePlanningFilters,
  serializePlanningFilters,
  sortPlansForDisplay,
  summarizePlans,
} from "@/utils/planning";

const factoryId = "6af11b666719f7d94646596a";
const otherFactoryId = "6af11b666719f7d946465978";
const lineId = "6af11b666719f7d94646596b";

function plan(
  status: PlanningItem["status"],
  startTime = "2026-12-27T06:00:00.000Z",
  endTime = "2026-12-27T18:00:00.000Z",
): PlanningItem {
  return {
    id: "6af11b666719f7d946465991",
    lineId,
    productSKU: "COKE-500ML-PET",
    targetQuantity: 500,
    producedQuantity: 100,
    startTime,
    endTime,
    status,
    progress: 20,
  };
}

describe("formatDurationShort", () => {
  it("formats minute, hour, and day boundaries without seconds", () => {
    expect(formatDurationShort(59_999)).toBe("less than 1 min");
    expect(formatDurationShort(60_000)).toBe("1 min");
    expect(formatDurationShort(45 * 60_000)).toBe("45 min");
    expect(formatDurationShort((3 * 60 + 20) * 60_000)).toBe("3 h 20 min");
    expect(formatDurationShort(24 * 60 * 60_000 - 1)).toBe("23 h 59 min");
    expect(formatDurationShort(24 * 60 * 60_000)).toBe("1 d");
    expect(formatDurationShort((2 * 24 + 4) * 60 * 60_000)).toBe("2 d 4 h");
  });
});

describe("describePlanTiming", () => {
  it("keeps an in-progress plan running exactly at its end", () => {
    expect(
      describePlanTiming(plan("in_progress"), new Date("2026-12-27T18:00:00Z")),
    ).toEqual({ phase: "running", label: "less than 1 min left" });
  });

  it("marks an in-progress plan overdue after its end", () => {
    expect(
      describePlanTiming(plan("in_progress"), new Date("2026-12-27T20:00:00Z")),
    ).toEqual({ phase: "overdue", label: "Overdue by 2 h" });
  });

  it("treats the exact planned start as late_start", () => {
    expect(
      describePlanTiming(plan("planned"), new Date("2026-12-27T06:00:00Z")),
    ).toEqual({
      phase: "late_start",
      label: "Should have started less than 1 min ago",
    });
    expect(
      describePlanTiming(
        plan("planned"),
        new Date("2026-12-27T05:40:00Z"),
      ),
    ).toEqual({ phase: "upcoming", label: "Starts in 20 min" });
  });
});

describe("formatPlanWindow", () => {
  const now = new Date("2026-12-17T12:00:00.000Z");

  it("formats same-day and midnight-crossing windows in the selected time zone", () => {
    expect(
      formatPlanWindow(
        "2026-12-17T04:00:00.000Z",
        "2026-12-17T16:00:00.000Z",
        now,
        "Africa/Cairo",
      ),
    ).toBe("Today 06:00 to 18:00");
    expect(
      formatPlanWindow(
        "2026-12-17T20:00:00.000Z",
        "2026-12-18T04:00:00.000Z",
        now,
        "Africa/Cairo",
      ),
    ).toBe("Today 22:00 to Tomorrow 06:00");
  });

  it("uses weekday and date for other days", () => {
    expect(
      formatPlanWindow(
        "2026-12-18T06:00:00.000Z",
        "2026-12-18T18:00:00.000Z",
        new Date("2026-12-16T12:00:00.000Z"),
        "UTC",
      ),
    ).toBe("Fri 18 Dec 06:00 to 18:00");
  });
});

describe("summarizePlans", () => {
  it("counts statuses and overdue timing phases", () => {
    expect(
      summarizePlans(
        [
          plan("in_progress", "2026-12-27T06:00:00Z", "2026-12-27T10:00:00Z"),
          plan("in_progress"),
          plan("planned"),
        ],
        new Date("2026-12-27T12:00:00Z"),
      ),
    ).toEqual({ inProgress: 2, planned: 1, overdue: 2 });
  });
});

describe("sortPlansForDisplay", () => {
  it("puts the in-progress plan first and keeps the remaining API order", () => {
    const items = [
      plan("planned", "2026-12-28T06:00:00Z", "2026-12-28T18:00:00Z"),
      plan("in_progress"),
      plan("planned", "2026-12-29T06:00:00Z", "2026-12-29T18:00:00Z"),
    ];
    expect(sortPlansForDisplay(items)).toEqual([items[1], items[0], items[2]]);
  });
});

describe("planning filters", () => {
  it("drops invalid ids and a line without a factory", () => {
    expect(
      parsePlanningFilters(
        new URLSearchParams("factoryId=bad&lineId=6af11b666719f7d94646596b"),
        { isAdmin: true, assignedFactoryId: null },
      ),
    ).toEqual({});
  });

  it("forces managers to their assigned factory", () => {
    expect(
      parsePlanningFilters(
        new URLSearchParams(`factoryId=${otherFactoryId}&lineId=${lineId}`),
        { isAdmin: false, assignedFactoryId: factoryId },
      ),
    ).toEqual({ factoryId, lineId });
  });

  it("serializes only valid non-empty filter values", () => {
    expect(
      serializePlanningFilters({ factoryId, lineId }),
    ).toBe(`factoryId=${factoryId}&lineId=${lineId}`);
    expect(serializePlanningFilters({})).toBe("");
  });

  it("clears the selected line when the factory changes", () => {
    expect(
      applyPlanningFilterChange(
        { factoryId, lineId },
        { factoryId: otherFactoryId },
      ),
    ).toEqual({ factoryId: otherFactoryId });
  });
});
