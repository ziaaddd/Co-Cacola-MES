import { EnergyIcon, UsageIcon, WaterIcon } from "@/components/icons";
import type { ReactNode } from "react";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/utils/cn";

export interface UsageCardProps {
  energyPerLiter: number | null | undefined;
  energyPerBottle: number | null | undefined;
  waterPerLiter: number | null | undefined;
  waterPerBottle: number | null | undefined;
  isLoading: boolean;
}

function formatUsage(
  value: number | null | undefined,
  kind: "energy" | "water",
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  const digits =
    kind === "water" ? 2 : Math.abs(value) < 0.1 ? 4 : 3;
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function UsageGroup({
  label,
  unit,
  icon,
  perLiter,
  perBottle,
  kind,
  className,
}: {
  label: string;
  unit: string;
  icon: ReactNode;
  perLiter: number | null | undefined;
  perBottle: number | null | undefined;
  kind: "energy" | "water";
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="mb-3 flex items-center gap-2 text-muted">
        <span aria-hidden="true">{icon}</span>
        <h3 className="text-sm font-semibold text-ink">{label}</h3>
      </div>
      <dl className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-xs text-muted">Per Liter</dt>
          <dd className="text-right text-sm font-medium tabular-nums text-ink">
            {formatUsage(perLiter, kind)} <span className="text-xs text-muted">{unit}</span>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-xs text-muted">Per Bottle</dt>
          <dd className="text-right text-sm font-medium tabular-nums text-ink">
            {formatUsage(perBottle, kind)} <span className="text-xs text-muted">{unit}</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default function UsageCard({
  energyPerLiter,
  energyPerBottle,
  waterPerLiter,
  waterPerBottle,
  isLoading,
}: UsageCardProps) {
  return (
    <Card
      title="Usage KPI"
      icon={<UsageIcon size={20} aria-hidden="true" />}
      className="min-h-48"
    >
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4" aria-hidden="true">
          {[0, 1].map((group) => (
            <div key={group} className="space-y-4">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
          <UsageGroup
            label="Energy"
            unit="kWh"
            icon={<EnergyIcon size={20} />}
            perLiter={energyPerLiter}
            perBottle={energyPerBottle}
            kind="energy"
          />
          <UsageGroup
            label="Water"
            unit="L"
            icon={<WaterIcon size={20} />}
            perLiter={waterPerLiter}
            perBottle={waterPerBottle}
            kind="water"
            className="border-t border-line pt-4 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0"
          />
        </div>
      )}
    </Card>
  );
}
