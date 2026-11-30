"use client";

import { useState } from "react";
import Link from "next/link";
import LoginHero from "@/components/auth/LoginHero";
import { iconShowcase } from "@/components/icons";
import BrandLogo from "./BrandLogo";
import Button from "./Button";
import Card from "./Card";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";
import LottiePlayer from "./LottiePlayer";
import Skeleton from "./Skeleton";
import StatusChip from "./StatusChip";

const colorTokens = [
  ["brand-red", "#F40009"],
  ["page", "#F4F7FE"],
  ["surface", "#FFFFFF"],
  ["ink", "#2C3E50"],
  ["navy", "#08415C"],
  ["navy-deep", "#003F5C"],
  ["steel", "#457B9D"],
  ["teal", "#2EC4B6"],
  ["orange", "#FF9F1C"],
  ["pink", "#CA4E82"],
  ["cyan", "#00D1DE"],
  ["flame", "#FF5400"],
  ["mist", "#CDD5E1"],
  ["fog", "#B2BEC3"],
  ["muted", "#707070"],
  ["line", "#EFEFEF"],
  ["navy-ink", "#2E4A79"],
  ["orange-soft", "#FF9F1C33"],
  ["pink-soft", "#CA4E8233"],
  ["teal-soft", "#2EC4B633"],
  ["flame-soft", "#FF540033"],
  ["on-red-strong", "#FFFFFF99"],
  ["on-red-soft", "#FFFFFF66"],
  ["status-running", "#2EC4B6"],
  ["status-idle", "#CDD5E1"],
  ["status-stopped", "#FF5400"],
  ["status-faulty", "#F40009"],
  ["status-maintenance", "#457B9D"],
] as const;

const statuses = [
  "running",
  "idle",
  "stopped",
  "faulty",
  "maintenance",
  "active",
  "inactive",
] as const;

const planStatuses = ["planned", "in_progress"] as const;
const reportTypes = [
  "daily_summary",
  "oee_analysis",
  "downtime_report",
  "sustainability",
] as const;

export default function UiPlayground() {
  const [retryCount, setRetryCount] = useState(0);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            Frontend foundations
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">UI playground</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dev/widgets"
            className="inline-flex min-h-10 items-center rounded-pill bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Widget playground
          </Link>
          <BrandLogo variant="red" />
        </div>
      </header>

      <Card title="XD icons">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {iconShowcase.map(({ name, Icon }) => (
            <div key={name} className="min-w-0">
              <div className="flex items-center justify-center gap-3">
                <div className="flex size-14 items-center justify-center rounded-lg border border-line text-ink">
                  <Icon size={28} />
                </div>
                <div className="flex size-14 items-center justify-center rounded-lg bg-brand-red text-white">
                  <Icon size={28} />
                </div>
              </div>
              <p className="mt-2 text-center text-xs text-muted">{name}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Brand logo variants">
        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-lg bg-surface p-4">
            <BrandLogo variant="red" size={32} />
          </div>
          <div className="rounded-lg bg-brand-red p-4">
            <BrandLogo variant="white" size={32} />
          </div>
        </div>
      </Card>

      <Card title="Login hero">
        <div className="flex flex-col items-start gap-4">
          <LoginHero className="h-[400px] w-full max-w-[600px]" />
          <LoginHero className="h-[200px] w-full max-w-[320px]" />
        </div>
      </Card>

      <Card title="Color tokens">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {colorTokens.map(([name, value]) => (
            <div
              key={name}
              className="min-w-0 overflow-hidden rounded-lg border border-line"
            >
              <div
                className="h-10 border-b border-line"
                style={{ backgroundColor: `var(--color-${name})` }}
              />
              <div className="p-2">
                <p className="truncate text-xs font-medium text-ink">{name}</p>
                <p className="text-[10px] text-muted">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Status chips">
        <div className="flex flex-wrap gap-2">
          {statuses.map((status) => (
            <StatusChip key={status} status={status} />
          ))}
          {planStatuses.map((status) => (
            <StatusChip key={status} status={status} tone="plan" />
          ))}
          {reportTypes.map((status) => (
            <StatusChip key={status} status={status} tone="report" />
          ))}
        </div>
      </Card>

      <Card title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="navy">Navy</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="primary" loading>
            Saving
          </Button>
        </div>
      </Card>

      <Card title="Skeleton blocks">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 rounded-card border border-line p-4">
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="h-10 w-3/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
          <div className="space-y-3 rounded-card border border-line p-4">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </Card>

      <Card title="Empty and error states">
        <div className="grid gap-4 md:grid-cols-2">
          <EmptyState
            title="No production yet"
            message="Production data will appear here when the selected period has records."
          />
          <ErrorState
            title="Could not load this section"
            message={`This retry button has been used ${retryCount} times.`}
            lottieSrc="/lottie/ui-playground-missing.json"
            onRetry={() => setRetryCount((count) => count + 1)}
          />
        </div>
      </Card>

      <Card title="Lottie fallback">
        <div className="flex items-center gap-3">
          <LottiePlayer src="/lottie/ui-playground-missing.json" size={40} />
          <p className="text-sm text-muted">
            A missing animation file falls back to the CSS spinner.
          </p>
        </div>
      </Card>
    </main>
  );
}
