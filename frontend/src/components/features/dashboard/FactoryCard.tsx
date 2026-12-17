import Link from "next/link";
import {
  ActiveIcon,
  ActivityIcon,
  CycleIcon,
  PackIcon,
  PalletIcon,
  ProductionIcon,
  SpeedIcon,
} from "@/components/icons";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import StatusChip from "@/components/ui/StatusChip";
import PerformanceCard from "@/components/widgets/PerformanceCard";
import StatRow from "@/components/widgets/StatRow";
import type { Period } from "@/types/api";
import type { FactoryOverview } from "@/types/factory";
import { formatCompact, formatNumber } from "@/utils/format";
import { PERIOD_LABELS, withPeriod } from "@/utils/period";

interface FactoryCardProps {
  factory: FactoryOverview;
  period: Period;
}

const cardClassName =
  "flex h-full min-h-[33rem] flex-col overflow-hidden p-0 transition-transform duration-200 group-hover:-translate-y-0.5";
const emptyCardClassName =
  "flex min-h-[8rem] flex-col overflow-hidden p-0 transition-transform duration-200 group-hover:-translate-y-0.5";

function formatCount(value: number): string {
  return value >= 1_000_000 ? formatCompact(value) : formatNumber(value);
}

function PeriodDivider({
  label,
  isLoading = false,
}: {
  label: string;
  isLoading?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 py-1">
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      {isLoading ? (
        <Skeleton className="h-3 w-14 shrink-0" />
      ) : (
        <span className="shrink-0 text-[10px] font-semibold text-navy">
          {label}
        </span>
      )}
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  );
}

function LoadingStatRows() {
  return (
    <div>
      <StatRow
        icon={<SpeedIcon size={20} />}
        label="Actual speed"
        value={null}
        unit="bph"
        isLoading
        className="min-h-9"
      />
      <StatRow
        icon={<ProductionIcon size={20} />}
        label="Production"
        value={null}
        unit="bottles"
        isLoading
        className="min-h-9"
      />
      <StatRow
        icon={<CycleIcon size={20} />}
        label="Last hour cycle time"
        value={null}
        unit="s"
        isLoading
        className="min-h-9"
      />
      <StatRow
        icon={<ActiveIcon size={20} />}
        label="Active lines"
        value={null}
        unit=""
        isLoading
        className="min-h-9"
      />
    </div>
  );
}

export function FactoryCardSkeleton() {
  return (
    <Card className={cardClassName}>
      <div className="flex min-h-12 items-center justify-between gap-3 bg-navy px-4 py-3">
        <Skeleton className="h-4 w-36 bg-mist/50" />
        <Skeleton className="h-6 w-20 rounded-pill bg-mist/50" />
      </div>
      <div className="flex flex-1 flex-col space-y-3 p-4">
        <LoadingStatRows />
        <PeriodDivider label="" isLoading />
        <PerformanceCard
          oee={null}
          availability={null}
          performance={null}
          quality={null}
          compact
          isLoading
        />
        <div className="border-t border-line pt-2">
          <StatRow
            icon={<PackIcon size={20} />}
            label="Packs"
            value={null}
            unit="packs"
            isLoading
            className="min-h-9"
          />
          <StatRow
            icon={<PalletIcon size={20} />}
            label="Pallets"
            value={null}
            unit="pallets"
            isLoading
            className="min-h-9"
          />
        </div>
      </div>
    </Card>
  );
}

export default function FactoryCard({ factory, period }: FactoryCardProps) {
  const metrics = factory.metrics;
  const accessibleName = metrics
    ? `${factory.name}, OEE ${formatNumber(metrics.oee.overall, 0)} percent`
    : `${factory.name}, no data for ${PERIOD_LABELS[period]}`;

  return (
    <Link
      href={withPeriod(
        `/factories/${encodeURIComponent(factory.id)}`,
        period,
      )}
      aria-label={accessibleName}
      className="group block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
    >
      <Card className={metrics ? cardClassName : emptyCardClassName}>
        <div className="flex min-h-12 items-center justify-between gap-3 bg-navy px-4 py-3 text-white">
          <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">
            {factory.name}
          </h2>
          <StatusChip
            status={factory.status}
            className="shrink-0 bg-white/15 text-white"
          />
        </div>

        {metrics ? (
          <div className="flex flex-1 flex-col space-y-3 p-4">
            <div>
              <StatRow
                icon={<SpeedIcon size={20} />}
                label="Actual speed"
                value={formatNumber(metrics.speed.actual, 2)}
                unit="bph"
                isLoading={false}
                className="min-h-9"
              />
              <StatRow
                icon={<ProductionIcon size={20} />}
                label="Production"
                value={formatCount(metrics.productionVolume.bottles)}
                unit="bottles"
                isLoading={false}
                className="min-h-9"
              />
              <StatRow
                icon={<CycleIcon size={20} />}
                label="Last hour cycle time"
                value={
                  factory.lastCompletedHour
                    ? formatNumber(factory.lastCompletedHour.cycleTime, 2)
                    : null
                }
                unit={factory.lastCompletedHour ? "s" : ""}
                isLoading={false}
                className="min-h-9"
              />
              <StatRow
                icon={<ActiveIcon size={20} />}
                label="Active lines"
                value={`${factory.activeLines} / ${factory.totalLines}`}
                unit=""
                isLoading={false}
                className="min-h-9"
              />
            </div>

            <PeriodDivider label={PERIOD_LABELS[period]} />

            <PerformanceCard
              oee={metrics.oee.overall}
              availability={metrics.oee.availability}
              performance={metrics.oee.performance}
              quality={metrics.oee.quality}
              compact
              isLoading={false}
            />

            <div className="border-t border-line pt-2">
              <StatRow
                icon={<PackIcon size={20} />}
                label="Packs"
                value={formatCount(metrics.productionVolume.packs)}
                unit="packs"
                isLoading={false}
                className="min-h-9"
              />
              <StatRow
                icon={<PalletIcon size={20} />}
                label="Pallets"
                value={formatCount(metrics.productionVolume.pallets)}
                unit="pallets"
                isLoading={false}
                className="min-h-9"
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center gap-2 p-4">
            <ActivityIcon size={16} className="shrink-0 text-muted" />
            <p className="text-sm text-muted">No data for this period</p>
          </div>
        )}
      </Card>
    </Link>
  );
}
