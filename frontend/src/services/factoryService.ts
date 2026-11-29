import type { ApiSuccess, Period } from "@/types/api";
import type {
  FactoriesOverviewResult,
  FactoryDetails,
  FactoryDetailsResult,
  FactoryLines,
  FactoryOverview,
} from "@/types/factory";
import type { PeriodMeta } from "@/types/api";
import type { FactoryTimelineResult } from "@/types/timeline";
import api from "./api";
import { unwrapData, unwrapResult } from "./apiResponse";

export async function getFactories(
  period: Period = "today",
): Promise<FactoriesOverviewResult> {
  const { data } = await api.get<ApiSuccess<FactoryOverview[], PeriodMeta>>(
    "/factories",
    { params: { period } },
  );
  return unwrapResult(data, "GET /factories");
}

export async function getFactory(
  factoryId: string,
  period: Period = "today",
): Promise<FactoryDetailsResult> {
  const { data } = await api.get<ApiSuccess<FactoryDetails, PeriodMeta>>(
    `/factories/${encodeURIComponent(factoryId)}`,
    { params: { period } },
  );
  return unwrapResult(data, "GET /factories/:id");
}

export async function getFactoryLines(factoryId: string): Promise<FactoryLines> {
  const { data } = await api.get<ApiSuccess<FactoryLines>>(
    `/factories/${encodeURIComponent(factoryId)}/lines`,
  );
  return unwrapData(data);
}

export async function getFactoryTimeline(
  factoryId: string,
  period: Period = "today",
): Promise<FactoryTimelineResult> {
  const { data } = await api.get<
    ApiSuccess<FactoryTimelineResult["data"], PeriodMeta>
  >(`/factories/${encodeURIComponent(factoryId)}/timeline`, {
    params: { period },
  });
  return unwrapResult(data, "GET /factories/:id/timeline");
}
