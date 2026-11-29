import type { ApiResult, ApiSuccess } from "@/types/api";

export function unwrapData<T, M = never>(response: ApiSuccess<T, M>): T {
  return response.data;
}

export function unwrapResult<T, M>(
  response: ApiSuccess<T, M>,
  endpoint: string,
): ApiResult<T, M> {
  if (response.meta === undefined) {
    throw new Error(`The API response for ${endpoint} is missing metadata.`);
  }

  return { data: response.data, meta: response.meta };
}
