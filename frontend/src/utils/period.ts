import type { Period } from "@/types/api";

export const PERIODS = ["today", "yesterday", "last_week"] as const satisfies readonly Period[];

export const DEFAULT_PERIOD: Period = "today";

export const PERIOD_LABELS: Record<Period, string> = {
  today: "Today",
  yesterday: "Yesterday",
  last_week: "Last Week",
};

export type ExtraPeriodParams =
  | Readonly<
      Record<string, string | number | boolean | null | undefined>
    >
  | URLSearchParams;

export function isPeriod(value: string | null | undefined): value is Period {
  return value !== null && value !== undefined && PERIODS.some((period) => period === value);
}

export function parsePeriod(raw: string | null | undefined): Period {
  return isPeriod(raw) ? raw : DEFAULT_PERIOD;
}

export function withPeriod(
  path: string,
  period: Period,
  extraParams?: ExtraPeriodParams,
): string {
  const hashIndex = path.indexOf("#");
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : "";
  const pathWithoutHash = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const queryIndex = pathWithoutHash.indexOf("?");
  const pathname =
    queryIndex >= 0 ? pathWithoutHash.slice(0, queryIndex) : pathWithoutHash;
  const params = new URLSearchParams(
    queryIndex >= 0 ? pathWithoutHash.slice(queryIndex + 1) : "",
  );

  if (extraParams instanceof URLSearchParams) {
    extraParams.forEach((value, key) => params.set(key, value));
  } else if (extraParams) {
    for (const [key, value] of Object.entries(extraParams)) {
      if (value === null || value === undefined) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    }
  }

  if (period === DEFAULT_PERIOD) {
    params.delete("period");
  } else {
    params.set("period", period);
  }

  const query = params.toString();
  return `${pathname}${query ? `?${query}` : ""}${hash}`;
}
