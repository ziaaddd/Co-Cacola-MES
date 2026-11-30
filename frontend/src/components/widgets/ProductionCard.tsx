import {
  BottleIcon,
  PackIcon,
  PalletIcon,
  ProductIcon,
} from "@/components/icons";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import StatRow from "@/components/widgets/StatRow";
import { formatCompact, formatNumber } from "@/utils/format";

export interface ProductionCardProps {
  bottles: number | null | undefined;
  packs: number | null | undefined;
  pallets: number | null | undefined;
  isLoading: boolean;
}

function formatCount(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return value >= 1_000_000 ? formatCompact(value) : formatNumber(value);
}

export default function ProductionCard({
  bottles,
  packs,
  pallets,
  isLoading,
}: ProductionCardProps) {
  return (
    <Card
      title="Total Production"
      icon={<ProductIcon size={20} aria-hidden="true" />}
      className="min-h-56"
    >
      {isLoading ? (
        <div className="space-y-2" aria-hidden="true">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex min-h-12 items-center justify-between">
              <div className="flex items-center gap-2">
                <Skeleton className="size-5 rounded-full" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-6 w-24" />
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-line">
          <StatRow
            icon={<BottleIcon size={20} />}
            label="Bottle"
            value={formatCount(bottles)}
            unit=""
            isLoading={false}
          />
          <StatRow
            icon={<PackIcon size={20} />}
            label="Pack"
            value={formatCount(packs)}
            unit=""
            isLoading={false}
          />
          <StatRow
            icon={<PalletIcon size={20} />}
            label="Pallet"
            value={formatCount(pallets)}
            unit=""
            isLoading={false}
          />
        </div>
      )}
    </Card>
  );
}
