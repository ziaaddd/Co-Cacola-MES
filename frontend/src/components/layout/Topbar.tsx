"use client";

import { Dialog } from "radix-ui";
import { Menu } from "@/components/icons/lucide";
import useAuth from "@/hooks/useAuth";
import useRouteContext from "@/hooks/useRouteContext";
import FactorySelect from "@/components/layout/FactorySelect";
import LineSelect from "@/components/layout/LineSelect";
import PeriodTabs from "@/components/layout/PeriodTabs";
import RocketButton from "@/components/layout/RocketButton";
import type { RouteScreen } from "@/hooks/useRouteContext";

const pageTitles: Partial<Record<RouteScreen, string>> = {
  machines: "Machines",
  planning: "Planning",
  reports: "Reports",
  settings: "Settings",
} as const;

export default function Topbar() {
  const { user } = useAuth();
  const { screen, factoryId, lineId } = useRouteContext();
  const hasFilters =
    screen === "dashboard" || screen === "factory" || screen === "line";
  const showFactorySelect =
    hasFilters && (screen !== "dashboard" || user?.role === "admin");
  const showLineControls = screen === "factory" || screen === "line";
  const title = pageTitles[screen] ?? "Coca-Cola MES";

  return (
    <header className="sticky top-0 z-30 bg-surface shadow-card">
      <div className="flex h-16 min-w-0 items-center gap-2 px-3 sm:px-4">
        <Dialog.Trigger asChild>
          <button
            type="button"
            aria-label="Open navigation"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-ink hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy md:hidden"
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>
        </Dialog.Trigger>
        {hasFilters ? (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-none">
              {showFactorySelect && <FactorySelect factoryId={factoryId} />}
              {showLineControls && (
                <>
                  <LineSelect factoryId={factoryId} lineId={lineId} />
                  <RocketButton factoryId={factoryId} lineId={lineId} />
                </>
              )}
            </div>
            <div className="ml-auto hidden shrink-0 lg:block">
              <PeriodTabs />
            </div>
          </>
        ) : (
          <h1 className="min-w-0 flex-1 truncate text-base font-semibold text-ink">
            {title}
          </h1>
        )}
      </div>
      {hasFilters && (
        <div className="overflow-x-auto border-t border-line px-3 py-1.5 sm:px-4 lg:hidden">
          <PeriodTabs />
        </div>
      )}
    </header>
  );
}
