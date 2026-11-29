import axios, { type AxiosError } from "axios";
import type { ApiFailure, FieldError } from "@/types/api";
import { API_BASE_URL } from "./apiConfig";
import { clearToken, getToken } from "./tokenStorage";

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldError[];
  readonly retryAfterSeconds: number | null;

  constructor(
    status: number,
    message: string,
    fieldErrors: FieldError[] = [],
    retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 20_000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error);

    if (apiError.status === 401 && !isLoginRequest(error)) {
      clearToken();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("mes:unauthorized"));
      }
    }

    return Promise.reject(apiError);
  },
);

function isLoginRequest(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  const requestUrl = error.config?.url?.split("?")[0] ?? "";
  return error.config?.method?.toLowerCase() === "post" &&
    requestUrl.endsWith("/auth/login");
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!axios.isAxiosError<ApiFailure>(error)) {
    return new ApiError(0, "Cannot reach the server");
  }

  const response = error.response;
  if (!response) return new ApiError(0, "Cannot reach the server");

  const body: unknown = response.data;
  const failure = isRecord(body) ? body : {};
  const message =
    typeof failure.message === "string" ? failure.message : error.message;
  const fieldErrors = readFieldErrors(failure.errors);
  const retryAfterSeconds =
    readRetryAfterSeconds(failure.retryAfterSeconds) ??
    readRetryAfterHeader(error);

  return new ApiError(
    response.status,
    message,
    fieldErrors,
    retryAfterSeconds,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readFieldErrors(value: unknown): FieldError[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (
      isRecord(item) &&
      typeof item.field === "string" &&
      typeof item.message === "string"
    ) {
      return [{ field: item.field, message: item.message }];
    }
    return [];
  });
}

function readRetryAfterSeconds(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

function readRetryAfterHeader(error: AxiosError): number | null {
  const header = error.response?.headers["retry-after"];
  if (typeof header === "number" && Number.isFinite(header)) return header;
  if (typeof header !== "string") return null;

  const seconds = Number(header);
  if (Number.isFinite(seconds)) return seconds;

  const retryTime = Date.parse(header);
  return Number.isNaN(retryTime)
    ? null
    : Math.max(0, Math.ceil((retryTime - Date.now()) / 1000));
}

export default api;
