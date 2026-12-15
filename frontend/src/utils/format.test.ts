import { describe, expect, it } from "vitest";
import {
  formatCompact,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatPercent,
} from "@/utils/format";

describe("format utilities", () => {
  it("formats grouped numbers and compact numbers", () => {
    expect(formatNumber(1234567)).toBe(
      new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(
        1234567,
      ),
    );
    expect(formatCompact(1_200_000)).toBe(
      new Intl.NumberFormat(undefined, {
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(1_200_000),
    );
  });

  it("formats percentages and durations", () => {
    expect(formatPercent(92.34)).toBe("92.3%");
    expect(formatNumber(92, 1, 1)).toBe(
      new Intl.NumberFormat(undefined, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(92),
    );
    expect(formatDuration(135)).toBe("2h 15m");
    expect(formatDuration(0)).toBe("0m");
  });

  it("formats date/time in a 24-hour browser-locale format", () => {
    const date = new Date("2026-01-01T13:05:00.000Z");
    expect(formatDateTime(date)).toBe(
      new Intl.DateTimeFormat(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(date),
    );
  });
});
