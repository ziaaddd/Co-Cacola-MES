"use client";

import { useState } from "react";
import {
  ActivityIcon,
  BottleIcon,
  ProductIcon,
} from "@/components/icons";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";
import { formatNumber, formatPercent } from "@/utils/format";
import {
  ActivityChart,
  AreaMiniChart,
  KpiRing,
  LineMachinesCard,
  LossTree,
  MetricBar,
  PerformanceCard,
  PowerCard,
  ProductionCard,
  SkuBreakdown,
  StatRow,
  TimelineBar,
  UsageCard,
} from "@/components/widgets";
import type { TimelineEvent, TimelineStatus } from "@/types/timeline";
import type { LineMachine } from "@/types/line";
import type { ProductionBySku } from "@/types/production";
import type { LossTreeValues } from "@/components/widgets/LossTree";

const rangeStart = Date.parse("2026-01-01T00:00:00.000Z");
const rangeEnd = Date.parse("2026-01-02T00:00:00.000Z");
const rangeNow = rangeEnd;
const day = 24 * 60 * 60_000;
const eventStatuses = [
  "running",
  "idle",
  "stopped",
  "faulty",
  "maintenance",
] as const satisfies readonly TimelineStatus[];

const normalLosses: LossTreeValues = {
  breakdown: 1.2,
  cleansing: 0.8,
  changeover: 1.6,
  idle: 2.4,
  minorStops: 0.9,
  speedLoss: 3.2,
  qualityLoss: 1.4,
};

const extremeLosses: LossTreeValues = {
  breakdown: 100,
  cleansing: 0,
  changeover: 0.04,
  idle: 18.7,
  minorStops: 2.1,
  speedLoss: 0,
  qualityLoss: 100,
};

function event(
  startMinute: number,
  endMinute: number | null,
  status: TimelineEvent["status"],
  reason: string,
): TimelineEvent {
  return {
    status,
    reason,
    startedAt: new Date(rangeStart + startMinute * 60_000).toISOString(),
    endedAt:
      endMinute === null
        ? null
        : new Date(rangeStart + endMinute * 60_000).toISOString(),
  };
}

const normalRows = [
  {
    id: "line-1",
    label: "Line 1 · Glass Bottles",
    events: [
      event(0, 360, "running", "Scheduled production"),
      event(360, 390, "idle", "Shift change"),
      event(390, 780, "running", "Scheduled production"),
      event(780, 840, "stopped", "Changeover"),
      event(840, null, "running", "Scheduled production"),
    ],
  },
  {
    id: "line-2",
    label: "Line 2 · PET Bottles",
    events: [
      event(0, 300, "running", "Scheduled production"),
      event(300, 330, "faulty", "Cap feeder jam"),
      event(330, 750, "running", "Scheduled production"),
      event(750, 810, "maintenance", "Preventive maintenance"),
      event(810, null, "running", "Scheduled production"),
    ],
  },
  {
    id: "line-3",
    label: "Line 3 · Cans",
    events: [
      event(0, 120, "idle", "Waiting for materials"),
      event(120, 600, "running", "Scheduled production"),
      event(600, 660, "stopped", "Cleaning"),
      event(660, null, "running", "Scheduled production"),
    ],
  },
  {
    id: "line-4",
    label: "Line 4 · PET 1.5L",
    events: [
      event(0, 240, "running", "Scheduled production"),
      event(240, 300, "maintenance", "Nozzle inspection"),
      event(300, 720, "running", "Scheduled production"),
      event(720, 750, "idle", "Waiting for operator"),
      event(750, null, "running", "Scheduled production"),
    ],
  },
];

const areaPoints = Array.from({ length: 14 }, (_, index) => ({
  timestamp: new Date(rangeStart + index * 90 * 60_000).toISOString(),
  value: 88 + Math.sin(index / 2) * 5 + (index % 3),
}));

const normalActivityPoints = Array.from({ length: 24 }, (_, index) => ({
  timestamp: new Date(rangeStart + index * 60 * 60_000).toISOString(),
  oee: 76 + Math.sin(index / 3) * 8,
  mtbf: 18 + Math.cos(index / 4) * 5,
  onPercent: 88 + Math.sin(index / 5) * 6,
}));

const extremeActivityPoints = Array.from({ length: 168 }, (_, index) => {
  const value = index % 2 === 0 ? 0 : 100;
  return {
    timestamp: new Date(rangeStart + index * 60 * 60_000).toISOString(),
    oee: value,
    mtbf: value,
    onPercent: value,
  };
});

const oneActivityPoint = [extremeActivityPoints[0]];

const oneMachine: LineMachine = {
  name: "CAI-01-L1 Filler",
  type: "filler",
  status: "running",
  mtbf: 143.5,
  uptime: 2.5,
};

const eightMachines: LineMachine[] = [
  oneMachine,
  { name: "CAI-01-L1 Blower", type: "blower", status: "idle", mtbf: 92, uptime: 4.25 },
  { name: "CAI-01-L1 Capper", type: "capper", status: "faulty", mtbf: 71.4, uptime: 0 },
  { name: "CAI-01-L1 Labeler", type: "labeler", status: "running", mtbf: 115.3, uptime: 7.5 },
  { name: "CAI-01-L1 Packer", type: "packer", status: "running", mtbf: 86.8, uptime: 5.2 },
  { name: "CAI-01-L1 Conveyor A", type: "conveyor", status: "idle", mtbf: 33.1, uptime: 1.8 },
  { name: "CAI-01-L1 Conveyor B", type: "conveyor", status: "running", mtbf: 0, uptime: 0 },
  { name: "CAI-01-L1 Spare Filler", type: "filler", status: "faulty", mtbf: 100, uptime: 100 },
];

const normalSkus: ProductionBySku[] = [
  {
    sku: "COKE-500ML-PET",
    productionVolume: { bottles: 240_000, packs: 10_000, pallets: 166 },
  },
  {
    sku: "COKE-ZERO-330ML-CAN",
    productionVolume: { bottles: 144_250, packs: 7_212, pallets: 301 },
  },
];

const oneSku: ProductionBySku[] = [
  {
    sku: "COKE-500ML-PET-SINGLE-SKU-CASE",
    productionVolume: { bottles: 100, packs: 4, pallets: 1 },
  },
];

const twelveSkus: ProductionBySku[] = Array.from({ length: 12 }, (_, index) => ({
  sku:
    index === 0
      ? "COCA-COLA-EXTREMELY-LONG-SKU-CODE-WITH-MANY-DESCRIPTIVE-PACKAGING-AND-FLAVOR-SEGMENTS-500ML-PET"
      : `SKU-${String(index + 1).padStart(2, "0")}-EXTREME`,
  productionVolume: {
    bottles: index === 0 ? 100 : 0,
    packs: index === 0 ? 5 : 0,
    pallets: index === 0 ? 1 : 0,
  },
}));

const manyEvents = Array.from({ length: 300 }, (_, index) => {
  const start = index * 4;
  const status = eventStatuses[index % eventStatuses.length];
  return event(start, start + 3, status, `Event ${index + 1}`);
});

export default function WidgetPlayground() {
  const [frameWidth, setFrameWidth] = useState(768);
  const frameOptions = [375, 768, 1280] as const;

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            Frontend foundations
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">
            Widget playground
          </h1>
        </div>
        <div
          role="group"
          aria-label="Widget frame width"
          className="flex flex-wrap gap-2"
        >
          {frameOptions.map((width) => (
            <button
              key={width}
              type="button"
              aria-pressed={frameWidth === width}
              onClick={() => setFrameWidth(width)}
              className={cn(
                "min-h-9 rounded-pill px-3 text-xs font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
                frameWidth === width
                  ? "bg-navy text-white"
                  : "bg-surface text-ink hover:bg-line",
              )}
            >
              {width}px
            </button>
          ))}
        </div>
      </header>

      <div
        className="mx-auto flex w-full flex-col gap-6"
        style={{ maxWidth: frameWidth }}
        data-frame-width={frameWidth}
      >
        <Card title="Line widgets - normal">
          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
            <PowerCard kWh={18_450} powerFactor={0.96} isLoading={false} />
            <ActivityChart
              points={normalActivityPoints}
              interval="hour"
              isLoading={false}
            />
            <LineMachinesCard
              machines={[oneMachine]}
              factoryId="cairo"
              lineId="cairo-line-1"
              isLoading={false}
            />
            <SkuBreakdown
              items={normalSkus}
              totalBottles={384_250}
              isLoading={false}
            />
          </div>
        </Card>

        <Card title="Line widgets - loading">
          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
            <PowerCard kWh={null} powerFactor={null} isLoading />
            <ActivityChart points={[]} interval="hour" isLoading />
            <LineMachinesCard
              machines={[]}
              factoryId="cairo"
              lineId="cairo-line-1"
              isLoading
            />
            <SkuBreakdown items={[]} isLoading />
          </div>
        </Card>

        <Card title="Line widgets - empty">
          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
            <PowerCard kWh={null} powerFactor={null} isLoading={false} />
            <ActivityChart points={[]} interval="hour" isLoading={false} />
            <LineMachinesCard
              machines={[]}
              factoryId="cairo"
              lineId="cairo-line-1"
              isLoading={false}
            />
            <SkuBreakdown items={[]} isLoading={false} />
          </div>
        </Card>

        <Card title="Line widgets - extreme values">
          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
            <PowerCard kWh={0} powerFactor={1} isLoading={false} />
            <ActivityChart
              points={extremeActivityPoints}
              interval="hour"
              isLoading={false}
            />
            <ActivityChart
              points={oneActivityPoint}
              interval="hour"
              isLoading={false}
            />
            <LineMachinesCard
              machines={eightMachines}
              factoryId="cairo"
              lineId="cairo-line-1"
              isLoading={false}
            />
            <SkuBreakdown
              items={oneSku}
              totalBottles={100}
              isLoading={false}
            />
            <SkuBreakdown
              items={twelveSkus}
              totalBottles={100}
              isLoading={false}
            />
          </div>
        </Card>

        <Card title="Normal data">
          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
            <PerformanceCard
              oee={79.6}
              availability={92.1}
              performance={88.4}
              quality={97.8}
              isLoading={false}
            />
            <ProductionCard
              bottles={384_250}
              packs={19_212}
              pallets={801}
              isLoading={false}
            />
            <UsageCard
              energyPerLiter={0.084}
              energyPerBottle={0.25}
              waterPerLiter={1.42}
              waterPerBottle={4.26}
              isLoading={false}
            />
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3">
              <AreaMiniChart
                title="Cycle Time"
                unit="s"
                color="orange"
                points={areaPoints.map((point) => ({
                  ...point,
                  value: 2.1 + (point.value - 88) * 0.03,
                }))}
                avg={2.14}
                min={1.92}
                max={2.48}
                interval="hour"
                formatValue={(value) => `${value.toFixed(2)} s`}
                isLoading={false}
              />
              <AreaMiniChart
                title="Speed"
                unit="bph"
                color="pink"
                points={areaPoints.map((point) => ({
                  ...point,
                  value: 18_000 + (point.value - 88) * 700,
                }))}
                avg={18_240}
                min={14_200}
                max={21_500}
                interval="hour"
                formatValue={(value) => `${formatNumber(value)} bph`}
                isLoading={false}
              />
              <AreaMiniChart
                title="Uptime"
                unit="%"
                color="teal"
                points={areaPoints}
                avg={91.4}
                min={78.2}
                max={99.1}
                interval="hour"
                formatValue={formatPercent}
                isLoading={false}
              />
            </div>
            <LossTree
              onPercent={91.2}
              offPercent={8.8}
              losses={normalLosses}
              minutes={{
                breakdown: 44,
                cleansing: 29,
                changeover: 58,
                idle: 86,
                minorStops: 32,
                speedLoss: 115,
                qualityLoss: 50,
              }}
              isLoading={false}
            />
          </div>
          <div className="mt-4">
            <TimelineBar
              rows={normalRows}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              now={rangeNow}
              isLoading={false}
            />
          </div>
        </Card>

        <Card title="Shared primitives">
          <div className="flex flex-wrap items-center gap-8">
            <KpiRing
              value={79.6}
              label="OEE"
              color="orange"
              size="lg"
              isLoading={false}
            />
            <div className="min-w-[220px] flex-1">
              <MetricBar
                label="Availability"
                value={92.1}
                isLoading={false}
              />
            </div>
            <div className="min-w-[220px] flex-1">
              <StatRow
                icon={<BottleIcon size={20} />}
                label="Bottle"
                value="384,250"
                unit="bottles"
                isLoading={false}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 text-muted">
                <ProductIcon size={20} aria-hidden="true" />
                <span className="min-w-0 truncate text-sm">
                  Product icon example
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Loading states">
          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
            <PerformanceCard
              oee={null}
              availability={null}
              performance={null}
              quality={null}
              isLoading
            />
            <ProductionCard
              bottles={null}
              packs={null}
              pallets={null}
              isLoading
            />
            <UsageCard
              energyPerLiter={null}
              energyPerBottle={null}
              waterPerLiter={null}
              waterPerBottle={null}
              isLoading
            />
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3">
              {(["Cycle Time", "Speed", "Uptime"] as const).map((title, index) => (
                <AreaMiniChart
                  key={title}
                  title={title}
                  unit={index === 0 ? "s" : index === 1 ? "bph" : "%"}
                  color={index === 0 ? "orange" : index === 1 ? "pink" : "teal"}
                  points={[]}
                  avg={null}
                  min={null}
                  max={null}
                  interval="hour"
                  formatValue={formatNumber}
                  isLoading
                />
              ))}
            </div>
            <LossTree
              onPercent={null}
              offPercent={null}
              losses={{}}
              isLoading
            />
            <TimelineBar
              rows={normalRows}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              now={rangeNow}
              isLoading
            />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <KpiRing
              value={null}
              label="Loading OEE"
              color="orange"
              isLoading
            />
            <MetricBar label="Loading availability" value={null} isLoading />
            <StatRow
              icon={<BottleIcon size={20} />}
              label="Bottle"
              value={null}
              unit="bottles"
              isLoading
            />
          </div>
        </Card>

        <Card title="Empty and null values">
          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
            <PerformanceCard
              oee={null}
              availability={null}
              performance={null}
              quality={null}
              isLoading={false}
            />
            <ProductionCard
              bottles={null}
              packs={undefined}
              pallets={null}
              isLoading={false}
            />
            <UsageCard
              energyPerLiter={null}
              energyPerBottle={undefined}
              waterPerLiter={null}
              waterPerBottle={undefined}
              isLoading={false}
            />
            <AreaMiniChart
              title="Cycle Time"
              unit="s"
              color="orange"
              points={[]}
              avg={null}
              min={null}
              max={null}
              interval="hour"
              formatValue={(value) => `${value.toFixed(2)} s`}
              isLoading={false}
            />
            <LossTree
              onPercent={null}
              offPercent={undefined}
              losses={{}}
              isLoading={false}
            />
            <TimelineBar
              rows={[]}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              now={rangeNow}
              isLoading={false}
            />
            <StatRow
              icon={<ActivityIcon size={20} />}
              label="No recorded value"
              value={null}
              unit="%"
              isLoading={false}
            />
          </div>
        </Card>

        <Card title="Extreme values and long series">
          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
            <PerformanceCard
              oee={100}
              availability={0}
              performance={100}
              quality={0}
              isLoading={false}
            />
            <ProductionCard
              bottles={0}
              packs={100_000_000}
              pallets={0}
              isLoading={false}
            />
            <UsageCard
              energyPerLiter={0}
              energyPerBottle={0.00001}
              waterPerLiter={0}
              waterPerBottle={100}
              isLoading={false}
            />
            <AreaMiniChart
              title="Extremely long cycle-time title used to verify truncation"
              unit="s"
              color="pink"
              points={[
                {
                  timestamp: new Date(rangeStart + day / 2).toISOString(),
                  value: 0,
                },
              ]}
              avg={0}
              min={0}
              max={0}
              interval="day"
              formatValue={(value) => `${value.toFixed(2)} s`}
              isLoading={false}
            />
            <LossTree
              onPercent={0}
              offPercent={100}
              losses={extremeLosses}
              minutes={{ breakdown: 1440, qualityLoss: 0 }}
              scaleMax={20}
              isLoading={false}
            />
            <TimelineBar
              rows={[
                {
                  id: "many",
                  label:
                    "Extremely long line label · 300 rapid events · responsive width check",
                  events: manyEvents,
                },
                {
                  id: "gap",
                  label: "Long idle gap",
                  events: [
                    event(0, 30, "running", "Short startup run"),
                    event(1380, 1410, "stopped", "End of reporting range"),
                  ],
                },
              ]}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              now={rangeNow}
              isLoading={false}
            />
          </div>
        </Card>
      </div>
      <p className="text-center text-xs text-muted">
        Selected frame: {frameWidth}px. The frame fits the viewport when it is narrower.
      </p>
    </main>
  );
}
