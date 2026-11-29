"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Dialog, Tooltip } from "radix-ui";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import Skeleton from "@/components/ui/Skeleton";

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const drawerOpen = drawerPath === pathname;

  return (
    <Tooltip.Provider delayDuration={250}>
      <Dialog.Root
        open={drawerOpen}
        onOpenChange={(open) => setDrawerPath(open ? pathname : null)}
      >
        <div className="flex min-h-screen">
          <a
            href="#main"
            className="sr-only fixed left-4 top-4 z-[70] rounded-pill bg-surface px-4 py-2 text-sm font-semibold text-ink shadow-card focus:not-sr-only focus:outline-2 focus:outline-offset-2 focus:outline-brand-red"
          >
            Skip to main content
          </a>
          <Sidebar onNavigate={() => setDrawerPath(null)} />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            <main
              id="main"
              className="min-w-0 flex-1 p-4 md:p-6"
              tabIndex={-1}
            >
              {children}
            </main>
          </div>
        </div>
      </Dialog.Root>
    </Tooltip.Provider>
  );
}

export function AppShellFallback() {
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-[72px] shrink-0 bg-brand-red p-4 md:block xl:w-[240px]">
        <Skeleton className="mx-auto h-8 w-10 rounded-pill xl:mx-0 xl:w-32" />
      </aside>
      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-30 h-16 bg-surface shadow-card" />
        <main className="space-y-5 p-4 md:p-6">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-40 w-full rounded-card" />
        </main>
      </div>
    </div>
  );
}
