import { ProductIcon } from "@/components/icons";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import type { ProductionBySku } from "@/types/production";
import { formatNumber, formatPercent } from "@/utils/format";

export interface SkuBreakdownProps {
  items: ProductionBySku[];
  totalBottles?: number | null;
  isLoading: boolean;
}

function SkuRowsSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-2 w-full rounded-pill" />
        </div>
      ))}
    </div>
  );
}

export default function SkuBreakdown({
  items,
  totalBottles,
  isLoading,
}: SkuBreakdownProps) {
  const sortedItems = [...items].sort(
    (left, right) =>
      right.productionVolume.bottles - left.productionVolume.bottles ||
      left.sku.localeCompare(right.sku),
  );
  const computedTotal = sortedItems.reduce(
    (total, item) => total + item.productionVolume.bottles,
    0,
  );
  const denominator = totalBottles ?? computedTotal;

  return (
    <Card
      title="Production by SKU"
      icon={<ProductIcon size={20} aria-hidden="true" />}
      className="min-w-0"
    >
      {isLoading ? (
        <SkuRowsSkeleton />
      ) : sortedItems.length === 0 ? (
        <EmptyState
          title="No production recorded for this period"
          message="There are no SKU production totals for the selected period."
        />
      ) : (
        <ul className="space-y-4">
          {sortedItems.map((item) => {
            const bottles = item.productionVolume.bottles;
            const share = denominator > 0 ? (bottles / denominator) * 100 : 0;
            const barWidth = Math.min(100, Math.max(0, share));

            return (
              <li key={item.sku} className="min-w-0">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <p
                    className="min-w-0 truncate text-sm font-medium text-ink"
                    title={item.sku}
                  >
                    {item.sku}
                  </p>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold tabular-nums text-ink">
                      {formatNumber(bottles)}
                    </p>
                    <p className="text-xs tabular-nums text-muted">
                      {formatPercent(share, 1)}
                    </p>
                  </div>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${item.sku} share of line production`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={barWidth}
                  className="mt-2 h-2 overflow-hidden rounded-pill bg-line"
                >
                  <div
                    className="h-full rounded-pill bg-steel transition-[width] duration-300 motion-reduce:transition-none"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-muted">
                  {formatNumber(item.productionVolume.packs)} packs
                  <span aria-hidden="true"> · </span>
                  {formatNumber(item.productionVolume.pallets)} pallets
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
