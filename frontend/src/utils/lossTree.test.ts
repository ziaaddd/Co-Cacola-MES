import { describe, expect, it } from "vitest";
import {
  computeLossPercentages,
  formatLossPercent,
  type LossMinutes,
} from "@/utils/lossTree";

const emptyLosses: LossMinutes = {
  breakdown: 0,
  cleansing: 0,
  changeover: 0,
  idle: 0,
  minorStops: 0,
  speedLoss: 0,
  qualityLoss: 0,
};

describe("computeLossPercentages", () => {
  it("calculates every category as a percentage of total line time", () => {
    const losses = { ...emptyLosses, breakdown: 60, idle: 30 };

    expect(computeLossPercentages(losses, 600, 2)).toMatchObject({
      breakdown: 5,
      idle: 2.5,
    });
  });

  it.each([
    [0, 2],
    [600, 0],
    [-1, 2],
    [600, -1],
  ])("returns zeros for a non-positive denominator (%s, %s)", (period, lines) => {
    expect(computeLossPercentages(emptyLosses, period, lines)).toEqual(
      emptyLosses,
    );
  });

  it("clamps categories to the 0..100 range", () => {
    const losses = {
      ...emptyLosses,
      breakdown: 1200,
      cleansing: -1,
    };

    expect(computeLossPercentages(losses, 600, 1)).toMatchObject({
      breakdown: 100,
      cleansing: 0,
    });
  });

  it("rounds to two decimal places", () => {
    const losses = { ...emptyLosses, breakdown: 1 };
    expect(computeLossPercentages(losses, 3, 1).breakdown).toBe(33.33);
  });
});

describe("formatLossPercent", () => {
  it.each([
    [0, "0%"],
    [0.01, "<0.1%"],
    [0.1, "0.1%"],
    [9.96, "10.0%"],
    [12.4, "12%"],
  ])("formats %s as %s", (value, expected) => {
    expect(formatLossPercent(value)).toBe(expected);
  });
});
