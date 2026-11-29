"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Period } from "@/types/api";
import { parsePeriod } from "@/utils/period";

export default function usePeriod(): {
  period: Period;
  setPeriod: (period: Period) => void;
} {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const serializedSearchParams = searchParams.toString();
  const period = parsePeriod(searchParams.get("period"));

  const setPeriod = useCallback(
    (nextPeriod: Period) => {
      const params = new URLSearchParams(serializedSearchParams);
      if (nextPeriod === "today") {
        params.delete("period");
      } else {
        params.set("period", nextPeriod);
      }
      const query = params.toString();
      router.replace(`${pathname}${query ? `?${query}` : ""}`, {
        scroll: false,
      });
    },
    [pathname, router, serializedSearchParams],
  );

  return { period, setPeriod };
}
