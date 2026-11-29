import type { ApiSuccess } from "@/types/api";
import type { Report, ReportFilters, ReportsResult } from "@/types/report";
import api from "./api";
import { unwrapResult } from "./apiResponse";

export async function getReports(
  filters: ReportFilters = {},
): Promise<ReportsResult> {
  const { data } = await api.get<
    ApiSuccess<Report[], ReportsResult["meta"]>
  >("/reports", { params: filters });
  return unwrapResult(data, "GET /reports");
}
