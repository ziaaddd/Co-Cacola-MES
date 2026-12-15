import type { PeriodMeta } from "./api";
import type {
  MetricsSeriesMeta,
  MetricsSeriesPoint,
  MetricsSummary,
} from "./metrics";
import type { Line, LineFilterItem } from "./line";

// Status values returned by GET /factories and GET /factories/:id.
export type FactoryStatus = "active" | "maintenance" | "inactive";

// Factory reference returned by auth, user, and report endpoints.
export interface FactoryReference {
  id: string;
  name: string;
}

// Factory fields returned by GET /factories/:id?period=.
export interface Factory {
  id: string;
  name: string;
  code: string;
  location: string;
  status: FactoryStatus;
  totalCapacity: number;
}

// Factory card returned by GET /factories?period=.
export interface FactoryOverview extends Factory {
  activeLines: number;
  totalLines: number;
  activeLineRatio: number;
  metrics?: MetricsSummary;
  lastCompletedHour: {
    timestamp: string;
    productionVolume: { bottles: number; packs: number; pallets: number };
    speed: number;
    cycleTime: number;
  } | null;
}

// Payload returned by GET /factories/:id?period=.
export interface FactoryDetails {
  factory: Factory;
  lines: Line[];
  metrics: MetricsSummary | null;
}

// Result returned by GET /factories?period=.
export interface FactoriesOverviewResult {
  data: FactoryOverview[];
  meta: PeriodMeta;
}

// Result returned by GET /factories/:id?period=.
export interface FactoryDetailsResult {
  data: FactoryDetails;
  meta: PeriodMeta;
}

// Series point returned by GET /factories/:id/metrics.
export interface FactoryMetricsSeriesPoint extends MetricsSeriesPoint {
  lineCount: number;
}

// Result returned by GET /factories/:id/metrics.
export interface FactoryMetricsSeriesResult {
  data: FactoryMetricsSeriesPoint[];
  meta: MetricsSeriesMeta;
}

// Result returned by GET /factories/:id/lines.
export type FactoryLines = LineFilterItem[];
