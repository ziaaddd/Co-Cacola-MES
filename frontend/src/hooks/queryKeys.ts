import type { Period } from "@/types/api";
import type { MachineFilters } from "@/types/machine";
import type { MetricsSeriesMeta } from "@/types/metrics";

export const queryKeys = {
  all: ["mes"] as const,
  factories: {
    all: ["mes", "factories"] as const,
    overview: (period: Period) => ["mes", "factories", "overview", period] as const,
    details: (factoryId: string, period: Period) =>
      ["mes", "factories", factoryId, "details", period] as const,
    metrics: (
      factoryId: string,
      period: Period,
      metric: MetricsSeriesMeta["metric"] = "oee",
    ) => ["mes", "factories", factoryId, "metrics", period, metric] as const,
    lines: (factoryId: string) =>
      ["mes", "factories", factoryId, "lines"] as const,
    timeline: (factoryId: string, period: Period) =>
      ["mes", "factories", factoryId, "timeline", period] as const,
  },
  lines: {
    all: ["mes", "lines"] as const,
    details: (lineId: string, period: Period) =>
      ["mes", "lines", lineId, "details", period] as const,
    metrics: (lineId: string, period: Period, metric = "oee") =>
      ["mes", "lines", lineId, "metrics", period, metric] as const,
    timeline: (lineId: string, period: Period) =>
      ["mes", "lines", lineId, "timeline", period] as const,
    productionBySku: (lineId: string, period: Period) =>
      ["mes", "lines", lineId, "production-by-sku", period] as const,
    planning: (lineId: string) =>
      ["mes", "lines", lineId, "planning"] as const,
  },
  machines: {
    all: ["mes", "machines"] as const,
    list: (filters: MachineFilters) => ["mes", "machines", filters] as const,
    details: (machineId: string) => ["mes", "machines", machineId] as const,
  },
  reports: {
    all: ["mes", "reports"] as const,
    list: (filters: object) => ["mes", "reports", filters] as const,
  },
  users: {
    all: ["mes", "users"] as const,
    list: (filters: object) => ["mes", "users", filters] as const,
    details: (userId: string) => ["mes", "users", userId] as const,
  },
  auth: {
    currentUser: ["mes", "auth", "me"] as const,
  },
};
