import { describe, expect, it } from "vitest";
import type { MachineFilterState } from "@/utils/machineFilters";
import {
  applyFilterChange,
  buildMachinesApiParams,
  DEFAULT_LIMIT,
  parseMachineFilters,
  serializeMachineFilters,
} from "@/utils/machineFilters";

const factoryId = "6af11b666719f7d94646596a";
const otherFactoryId = "6af11b666719f7d946465978";
const lineId = "6af11b666719f7d94646596b";
const machineId = "6af11b666719f7d946465991";

describe("machine filters", () => {
  it("drops invalid statuses, types, ids, and admin line ids without a factory", () => {
    const params = new URLSearchParams({
      factoryId: "not-an-id",
      lineId,
      status: "stopped",
      type: "motor",
      machine: "invalid",
    });

    expect(
      parseMachineFilters(params, {
        isAdmin: true,
        assignedFactoryId: null,
      }),
    ).toEqual({ page: 1 });
  });

  it("accepts only positive integer pages", () => {
    expect(
      parseMachineFilters(new URLSearchParams("page=12"), {
        isAdmin: true,
        assignedFactoryId: null,
      }).page,
    ).toBe(12);
    for (const page of ["", "0", "-3", "1.5", "1.0", "2e3", "abc"]) {
      expect(
        parseMachineFilters(new URLSearchParams(`page=${page}`), {
          isAdmin: true,
          assignedFactoryId: null,
        }).page,
      ).toBe(1);
    }
  });

  it("forces managers to their assigned factory regardless of the URL", () => {
    expect(
      parseMachineFilters(
        new URLSearchParams(`factoryId=${otherFactoryId}&lineId=${lineId}`),
        { isAdmin: false, assignedFactoryId: factoryId },
      ),
    ).toEqual({ factoryId, lineId, page: 1 });
  });

  it("clears the line and resets the page when the factory changes", () => {
    expect(
      applyFilterChange(
        { factoryId, lineId, page: 4 },
        { factoryId: otherFactoryId },
      ),
    ).toEqual({ factoryId: otherFactoryId, page: 1 });
  });

  it("resets page for filter changes but preserves it for page and drawer changes", () => {
    const current: MachineFilterState = {
      factoryId,
      page: 3,
      status: "running",
    };
    expect(applyFilterChange(current, { type: "filler" }).page).toBe(1);
    expect(applyFilterChange(current, { page: 2 }).page).toBe(2);
    expect(applyFilterChange(current, { machine: machineId }).page).toBe(3);
  });

  it("round-trips the supported filter values", () => {
    const filters: MachineFilterState = {
      factoryId,
      lineId,
      status: "idle",
      type: "packer",
      page: 3,
      machine: machineId,
    };

    expect(
      parseMachineFilters(
        new URLSearchParams(serializeMachineFilters(filters)),
        { isAdmin: true, assignedFactoryId: null },
      ),
    ).toEqual(filters);
  });

  it("builds API parameters with the fixed limit and can omit status", () => {
    const filters: MachineFilterState = {
      factoryId,
      lineId,
      status: "faulty",
      type: "filler",
      page: 2,
      machine: machineId,
    };

    expect(buildMachinesApiParams(filters, { omitStatus: false })).toEqual({
      factoryId,
      lineId,
      status: "faulty",
      type: "filler",
      page: 2,
      limit: DEFAULT_LIMIT,
    });
    expect(buildMachinesApiParams(filters, { omitStatus: true })).toEqual({
      factoryId,
      lineId,
      type: "filler",
      page: 2,
      limit: DEFAULT_LIMIT,
    });
  });
});
