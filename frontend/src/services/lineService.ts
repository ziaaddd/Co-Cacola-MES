import type { ApiSuccess, Period } from "@/types/api";
import type { LineDetails } from "@/types/line";
import type { MetricsSeriesMeta, MetricsSeriesPoint } from "@/types/metrics";
import type { PlanningItem } from "@/types/planning";
import type { ProductionBySku } from "@/types/production";
import type { LineTimelineResult } from "@/types/timeline";
import type { PeriodMeta } from "@/types/api";
import api from "./api";
import { unwrapData, unwrapResult } from "./apiResponse";

export type LineMetric = MetricsSeriesMeta["metric"];

export async function getLine(
  lineId: string,
  period: Period = "today",
): Promise<{ data: LineDetails; meta: PeriodMeta }> {
  const { data } = await api.get<ApiSuccess<LineDetails, PeriodMeta>>(
    `/lines/${encodeURIComponent(lineId)}`,
    { params: { period } },
  );
  return unwrapResult(data, "GET /lines/:id");
}

export async function getLineMetrics(
  lineId: string,
  period: Period = "today",
  metric: LineMetric = "oee",
): Promise<{ data: MetricsSeriesPoint[]; meta: MetricsSeriesMeta }> {
  const { data } = await api.get<
    ApiSuccess<MetricsSeriesPoint[], MetricsSeriesMeta>
  >(`/lines/${encodeURIComponent(lineId)}/metrics`, {
    params: { period, metric },
  });
  return unwrapResult(data, "GET /lines/:id/metrics");
}

export async function getLineTimeline(
  lineId: string,
  period: Period = "today",
): Promise<LineTimelineResult> {
  const { data } = await api.get<
    ApiSuccess<LineTimelineResult["data"], PeriodMeta>
  >(`/lines/${encodeURIComponent(lineId)}/timeline`, { params: { period } });
  return unwrapResult(data, "GET /lines/:id/timeline");
}

export async function getProductionBySku(
  lineId: string,
  period: Period = "today",
): Promise<{ data: ProductionBySku[]; meta: PeriodMeta }> {
  const { data } = await api.get<ApiSuccess<ProductionBySku[], PeriodMeta>>(
    `/lines/${encodeURIComponent(lineId)}/production-by-sku`,
    { params: { period } },
  );
  return unwrapResult(data, "GET /lines/:id/production-by-sku");
}

export async function getLinePlanning(
  lineId: string,
): Promise<PlanningItem[]> {
  const { data } = await api.get<ApiSuccess<PlanningItem[]>>(
    `/lines/${encodeURIComponent(lineId)}/planning`,
  );
  return unwrapData(data);
}
