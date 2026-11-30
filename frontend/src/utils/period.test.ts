import { describe, expect, it } from "vitest";
import { parsePeriod, withPeriod } from "@/utils/period";

describe("parsePeriod", () => {
  it.each(["", "abc", "Last Week", "tomorrow", null, undefined])(
    "defaults invalid values (%s) to today",
    (value) => {
      expect(parsePeriod(value)).toBe("today");
    },
  );

  it.each(["today", "yesterday", "last_week"])(
    "accepts %s",
    (value) => {
      expect(parsePeriod(value)).toBe(value);
    },
  );
});

describe("withPeriod", () => {
  it("omits the default period and keeps other query parameters", () => {
    expect(withPeriod("/dashboard?source=nav", "today")).toBe(
      "/dashboard?source=nav",
    );
  });

  it("writes non-default periods and preserves a hash", () => {
    expect(withPeriod("/dashboard#main", "last_week", { source: "nav" })).toBe(
      "/dashboard?source=nav&period=last_week#main",
    );
  });
});
