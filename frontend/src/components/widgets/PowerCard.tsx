import { EnergyIcon } from "@/components/icons";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import StatRow from "@/components/widgets/StatRow";
import { formatNumber } from "@/utils/format";

export interface PowerCardProps {
  kWh: number | null | undefined;
  powerFactor: number | null | undefined;
  isLoading: boolean;
}

function formatValue(value: number | null | undefined, digits = 0): string {
  return value === null || value === undefined || !Number.isFinite(value)
    ? "—"
    : formatNumber(value, digits);
}

export default function PowerCard({
  kWh,
  powerFactor,
  isLoading,
}: PowerCardProps) {
  return (
    <Card
      title="Power KPI"
      icon={<EnergyIcon size={20} aria-hidden="true" />}
      className="min-h-52"
    >
      {isLoading ? (
        <div className="space-y-2" aria-hidden="true">
          {[0, 1].map((row) => (
            <div key={row} className="flex min-h-12 items-center justify-between">
              <div className="flex items-center gap-2">
                <Skeleton className="size-5 rounded-full" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-6 w-20" />
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-line">
          <StatRow
            icon={<EnergyIcon size={20} />}
            label="Energy used"
            value={formatValue(kWh)}
            unit="kWh"
            isLoading={false}
          />
          <StatRow
            icon={<EnergyIcon size={20} />}
            label="Power factor"
            value={formatValue(powerFactor, 2)}
            unit=""
            isLoading={false}
          />
        </div>
      )}
    </Card>
  );
}
