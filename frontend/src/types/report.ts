import type { FactoryReference } from "./factory";
import type { PaginationMeta } from "./api";

// Report types returned by GET /reports.
export type ReportType =
  | "daily_summary"
  | "oee_analysis"
  | "downtime_report"
  | "sustainability";

// Report returned by GET /reports.
export interface Report {
  id: string;
  title: string;
  type: ReportType;
  factory: FactoryReference | null;
  lineId: string | null;
  generatedBy: { id: string; name: string } | null;
  fileUrl: string | null;
  period: { start: string; end: string };
  createdAt: string;
}

// Result returned by GET /reports.
export interface ReportsResult {
  data: Report[];
  meta: PaginationMeta & { totalPages: number };
}

// Filters accepted by GET /reports.
export interface ReportFilters {
  factoryId?: string;
  type?: ReportType;
  page?: number;
  limit?: number;
}
