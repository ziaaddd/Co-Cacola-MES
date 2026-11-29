"use client";

import { useParams, usePathname } from "next/navigation";

export type RouteScreen =
  | "dashboard"
  | "factory"
  | "line"
  | "machines"
  | "planning"
  | "reports"
  | "settings"
  | "other";

export interface RouteContext {
  screen: RouteScreen;
  factoryId: string | null;
  lineId: string | null;
}

function readParam(value: string | string[] | undefined): string | null {
  if (typeof value === "string") return value;
  return value?.[0] ?? null;
}

export default function useRouteContext(): RouteContext {
  const pathname = usePathname();
  const params = useParams<{
    factoryId?: string | string[];
    lineId?: string | string[];
  }>();
  const segments = pathname.split("/").filter(Boolean);

  if (pathname === "/dashboard") {
    return { screen: "dashboard", factoryId: null, lineId: null };
  }
  if (segments[0] === "factories" && segments[2] === "lines") {
    return {
      screen: "line",
      factoryId: readParam(params.factoryId) ?? segments[1] ?? null,
      lineId: readParam(params.lineId) ?? segments[3] ?? null,
    };
  }
  if (segments[0] === "factories" && segments.length === 2) {
    return {
      screen: "factory",
      factoryId: readParam(params.factoryId) ?? segments[1] ?? null,
      lineId: null,
    };
  }

  const screen = segments[0];
  if (
    screen === "machines" ||
    screen === "planning" ||
    screen === "reports" ||
    screen === "settings"
  ) {
    return { screen, factoryId: null, lineId: null };
  }

  return { screen: "other", factoryId: null, lineId: null };
}
