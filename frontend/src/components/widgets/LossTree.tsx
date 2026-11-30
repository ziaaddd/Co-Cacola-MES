"use client";

import type { ReactNode } from "react";
import { Tooltip } from "radix-ui";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { formatDuration } from "@/utils/format";
import { formatLossPercent, type LossKey, type LossPercentages } from "@/utils/lossTree";
import { cn } from "@/utils/cn";

export type LossTreeMinutes = Partial<Record<LossKey, number | null | undefined>>;
export type LossTreeValues = Partial<
  Record<LossKey, number | null | undefined>
>;

export interface LossTreeProps {
  onPercent: number | null | undefined;
  offPercent: number | null | undefined;
  losses: LossTreeValues | LossPercentages;
  minutes?: LossTreeMinutes;
  scaleMax?: number;
  isLoading: boolean;
}

const onCategories: { key: LossKey; label: string }[] = [
  { key: "qualityLoss", label: "Quality Loss" },
  { key: "speedLoss", label: "Speed Loss" },
];

const offCategories: { key: LossKey; label: string }[] = [
  { key: "breakdown", label: "Breakdown" },
  { key: "cleansing", label: "Cleansing" },
  { key: "changeover", label: "Changeover" },
  { key: "idle", label: "Idle" },
  { key: "minorStops", label: "Minor stops" },
];

function percentage(value: number | null | undefined): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return null;
  }
  return Math.min(100, Math.max(0, value));
}

function durationLabel(minutes: number | null | undefined) {
  return minutes === null || minutes === undefined || !Number.isFinite(minutes)
    ? null
    : formatDuration(minutes);
}

function LossSkeleton() {
  return (
    <Card title="Loss Tree" className="min-h-[370px]">
      <div
        aria-hidden="true"
        className="grid min-h-[285px] grid-cols-1 gap-4 md:grid-cols-[6rem_1fr_2fr]"
      >
        <Skeleton className="h-52 w-full rounded" />
        <div className="grid grid-cols-2 gap-3">
          {[0, 1].map((item) => (
            <Skeleton key={item} className="h-48 w-full rounded" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[0, 1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-48 w-full rounded" />
          ))}
        </div>
      </div>
    </Card>
  );
}

function LossTooltip({
  label,
  value,
  minutes,
  children,
}: {
  label: string;
  value: number | null;
  minutes: number | null | undefined;
  children: ReactNode;
}) {
  const duration = durationLabel(minutes);
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={5}
          className="z-50 rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-card"
        >
          <p className="font-semibold text-ink">{label}</p>
          <p className="mt-1 tabular-nums text-muted">
            {value === null ? "—" : formatLossPercent(value)}
            {duration ? ` · ${duration}` : ""}
          </p>
          <Tooltip.Arrow className="fill-surface" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function StackedOnOff({
  onPercent,
  offPercent,
}: {
  onPercent: number | null;
  offPercent: number | null;
}) {
  const onValue = onPercent ?? 0;
  const offValue = offPercent ?? 0;
  const total = onValue + offValue;
  const onHeight = total > 0 ? (onValue / total) * 100 : 0;
  const offHeight = total > 0 ? (offValue / total) * 100 : 0;

  return (
    <>
      <div className="hidden min-h-[245px] flex-col items-center justify-center md:flex">
        <div className="relative flex h-48 w-16 flex-col overflow-hidden rounded-md bg-line">
          <div
            className="flex items-center justify-center bg-brand-red text-[10px] font-semibold tabular-nums text-white"
            style={{ height: `${offHeight}%` }}
            title={`OFF ${offPercent === null ? "—" : formatLossPercent(offPercent)}`}
          >
            {offPercent === null ? "—" : formatLossPercent(offPercent)}
          </div>
          <div
            className="mt-auto flex items-center justify-center bg-teal text-[10px] font-semibold tabular-nums text-white"
            style={{ height: `${onHeight}%` }}
            title={`ON ${onPercent === null ? "—" : formatLossPercent(onPercent)}`}
          >
            {onPercent === null ? "—" : formatLossPercent(onPercent)}
          </div>
        </div>
        <div className="mt-2 text-center text-[10px] font-semibold uppercase tracking-wide text-ink">
          ON / OFF
        </div>
      </div>
      <div className="space-y-2 md:hidden">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold uppercase tracking-wide text-ink">
            ON / OFF
          </span>
          <span className="tabular-nums text-muted">
            ON {onPercent === null ? "—" : formatLossPercent(onPercent)} · OFF{" "}
            {offPercent === null ? "—" : formatLossPercent(offPercent)}
          </span>
        </div>
        <div className="flex h-4 overflow-hidden rounded-pill bg-line">
          <div
            className="bg-teal"
            style={{ width: `${onHeight}%` }}
            title={`ON ${onPercent === null ? "—" : formatLossPercent(onPercent)}`}
          />
          <div
            className="bg-brand-red"
            style={{ width: `${offHeight}%` }}
            title={`OFF ${offPercent === null ? "—" : formatLossPercent(offPercent)}`}
          />
        </div>
      </div>
    </>
  );
}

function LossCategory({
  label,
  value,
  minutes,
  scaleMax,
  variant,
}: {
  label: string;
  value: number | null;
  minutes: number | null | undefined;
  scaleMax: number;
  variant: "on" | "off";
}) {
  const fill = value === null || scaleMax <= 0
    ? 0
    : Math.min(100, Math.max(0, (value / scaleMax) * 100));
  const color = variant === "on" ? "bg-teal" : "bg-brand-red";
  const track = variant === "on" ? "bg-teal-soft" : "bg-flame-soft";

  return (
    <LossTooltip label={label} value={value} minutes={minutes}>
      <button
        type="button"
        aria-label={`${label}: ${value === null ? "no data" : formatLossPercent(value)}${durationLabel(minutes) ? `, ${durationLabel(minutes)}` : ""}`}
        className="group min-w-0 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        <span className="mb-1 flex items-center justify-between gap-1 md:flex-col md:items-center">
          <span className="w-full truncate text-[10px] font-medium text-muted md:text-center">
            {label}
          </span>
          <span className="shrink-0 text-[10px] font-semibold tabular-nums text-ink md:order-first md:mb-1 md:text-xs">
            {value === null ? "—" : formatLossPercent(value)}
          </span>
        </span>
        <span className="block h-2 overflow-hidden rounded-pill bg-line md:hidden">
          <span
            className={cn("block h-full rounded-pill", color)}
            style={{ width: `${fill}%` }}
          />
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "mx-auto hidden h-28 w-7 overflow-hidden rounded-pill md:block",
            track,
          )}
        >
          <span
            className={cn("mt-auto block w-full rounded-pill", color)}
            style={{ height: `${fill}%`, marginTop: `${100 - fill}%` }}
          />
        </span>
      </button>
    </LossTooltip>
  );
}

export default function LossTree({
  onPercent,
  offPercent,
  losses,
  minutes,
  scaleMax = 20,
  isLoading,
}: LossTreeProps) {
  if (isLoading) return <LossSkeleton />;

  const onValue = percentage(onPercent);
  const offValue = percentage(offPercent);

  return (
    <Tooltip.Provider delayDuration={250}>
      <Card title="Loss Tree" className="min-h-[370px]">
        <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-[6rem_1fr_2fr]">
          <StackedOnOff onPercent={onValue} offPercent={offValue} />
          <section aria-label="On-time losses">
            <h3 className="mb-3 text-[10px] font-bold uppercase tracking-wide text-teal">
              ON
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {onCategories.map(({ key, label }) => (
                <LossCategory
                  key={key}
                  label={label}
                  value={percentage(losses[key])}
                  minutes={minutes?.[key]}
                  scaleMax={scaleMax}
                  variant="on"
                />
              ))}
            </div>
          </section>
          <section aria-label="Off-time losses">
            <h3 className="mb-3 text-[10px] font-bold uppercase tracking-wide text-brand-red">
              OFF
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {offCategories.map(({ key, label }) => (
                <LossCategory
                  key={key}
                  label={label}
                  value={percentage(losses[key])}
                  minutes={minutes?.[key]}
                  scaleMax={scaleMax}
                  variant="off"
                />
              ))}
            </div>
          </section>
        </div>
      </Card>
    </Tooltip.Provider>
  );
}
