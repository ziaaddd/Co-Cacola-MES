"use client";

import { Tooltip } from "radix-ui";
import { Calendar } from "@/components/icons/lucide";
import usePeriod from "@/hooks/usePeriod";
import { cn } from "@/utils/cn";
import { PERIODS, PERIOD_LABELS } from "@/utils/period";

export default function PeriodTabs({ className }: { className?: string }) {
  const { period, setPeriod } = usePeriod();

  return (
    <div
      role="group"
      aria-label="Reporting period"
      className={cn("flex min-w-max items-center gap-1", className)}
    >
      {PERIODS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={period === option}
          onClick={() => setPeriod(option)}
          className={cn(
            "min-h-9 rounded-pill px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
            period === option
              ? "bg-navy text-white"
              : "text-muted hover:bg-page hover:text-ink",
          )}
        >
          {PERIOD_LABELS[option]}
        </button>
      ))}
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-label="Custom range coming soon"
            aria-disabled="true"
            tabIndex={0}
            onClick={(event) => event.preventDefault()}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <Calendar aria-hidden="true" className="size-4" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="bottom"
            sideOffset={6}
            className="z-50 rounded-md bg-ink px-2.5 py-1.5 text-xs font-medium text-white shadow-card"
          >
            Custom range coming soon
            <Tooltip.Arrow className="fill-ink" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  );
}
