// Success envelope used by all endpoints documented in back-end/docs/openapi.yaml.
export interface ApiSuccess<T, M = never> {
  success: true;
  data: T;
  meta?: M;
}

// Error envelope used by API failure responses.
export interface ApiFailure {
  success: false;
  message: string;
  errors?: FieldError[];
  retryAfterSeconds?: number;
}

// Validation errors returned by endpoints that validate request fields.
export interface FieldError {
  field: string;
  message: string;
}

// Pagination metadata returned by GET /users and GET /reports.
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
}

// Period metadata returned by period-filtered factory and line endpoints.
export interface PeriodMeta {
  period: Period;
  start: string;
  end: string;
}

// Period values accepted by period-filtered endpoints.
export type Period = "today" | "yesterday" | "last_week";

// Result wrapper returned by typed service methods when an endpoint has metadata.
export interface ApiResult<T, M> {
  data: T;
  meta: M;
}
