"use client";

import Link from "next/link";
import { Dialog, Tooltip } from "radix-ui";
import {
  GearIcon,
  MesMarkIcon,
  RouteIcon,
  WrenchIcon,
} from "@/components/icons";
import { CocaColaLogo, MesLockup } from "@/components/ui/BrandLogo";
import Button from "@/components/ui/Button";
import { ClipboardList, LayoutGrid, LogOut, X } from "@/components/icons/lucide";
import useAuth from "@/hooks/useAuth";
import usePeriod from "@/hooks/usePeriod";
import useRouteContext from "@/hooks/useRouteContext";
import { getHomePath } from "@/utils/access";
import { cn } from "@/utils/cn";
import { withPeriod } from "@/utils/period";

interface SidebarProps {
  onNavigate: () => void;
}

interface SidebarLinkProps {
  label: string;
  href: string;
  active: boolean;
  onNavigate?: () => void;
  compact?: boolean;
  children: React.ReactNode;
}

function SidebarLink({
  label,
  href,
  active,
  onNavigate,
  compact = false,
  children,
}: SidebarLinkProps) {
  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
        compact && "justify-center xl:justify-start",
        active
          ? "bg-on-red-soft text-white"
          : "text-white/80 hover:bg-white/15 hover:text-white",
      )}
    >
      {children}
      <span className={compact ? "sr-only xl:not-sr-only" : undefined}>
        {label}
      </span>
    </Link>
  );

  if (!compact) return link;

  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{link}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right"
          sideOffset={8}
          className="hidden rounded-md bg-ink px-2.5 py-1.5 text-xs font-medium text-white shadow-card md:block xl:hidden"
        >
          {label}
          <Tooltip.Arrow className="fill-ink" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function SidebarNavigation({
  compact,
  onNavigate,
  mobile = false,
}: {
  compact: boolean;
  onNavigate?: () => void;
  mobile?: boolean;
}) {
  const { user, logout } = useAuth();
  const { period } = usePeriod();
  const { screen } = useRouteContext();
  const homePath = user ? getHomePath(user) : null;
  const dashboardPath = homePath
    ? withPeriod(homePath, period)
    : null;
  const dashboardActive =
    screen === "dashboard" || screen === "factory" || screen === "line";
  const settingsActive = screen === "settings";

  const linkProps = { compact, onNavigate };
  const dashboardLink = dashboardPath ? (
    <SidebarLink
      {...linkProps}
      label="Dashboard"
      href={dashboardPath}
      active={dashboardActive}
    >
      <LayoutGrid aria-hidden="true" className="size-5 shrink-0" />
    </SidebarLink>
  ) : (
    <span
      aria-label="Dashboard"
      aria-disabled="true"
      title="No factory is assigned to your account"
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-white/50",
        compact && "justify-center xl:justify-start",
      )}
    >
      <LayoutGrid aria-hidden="true" className="size-5 shrink-0" />
      <span className={compact ? "sr-only xl:not-sr-only" : undefined}>
        Dashboard
      </span>
    </span>
  );

  return (
    <div className="flex h-full flex-col px-3 pb-5">
      <div className="flex min-h-16 items-center justify-between px-1 text-white">
        <div className={compact ? "hidden xl:block" : undefined}>
          <MesLockup size={28} />
        </div>
        {compact && <MesMarkIcon size={28} className="mx-auto xl:hidden" />}
        {mobile && (
          <Dialog.Close asChild>
            <button
              type="button"
              aria-label="Close navigation"
              className="inline-flex size-10 items-center justify-center rounded-full text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </Dialog.Close>
        )}
      </div>

      <nav aria-label="Main navigation" className="space-y-1">
        {dashboardLink}
        <SidebarLink
          {...linkProps}
          label="Machines"
          href="/machines"
          active={screen === "machines"}
        >
          <WrenchIcon aria-hidden="true" size={20} className="shrink-0" />
        </SidebarLink>
        <SidebarLink
          {...linkProps}
          label="Planning"
          href="/planning"
          active={screen === "planning"}
        >
          <RouteIcon aria-hidden="true" size={20} className="shrink-0" />
        </SidebarLink>
        <SidebarLink
          {...linkProps}
          label="Reports"
          href="/reports"
          active={screen === "reports"}
        >
          <ClipboardList aria-hidden="true" className="size-5 shrink-0" />
        </SidebarLink>
      </nav>

      <div className="mt-auto space-y-1">
        {user && (
          <div
            className={cn(
              "mb-3 border-t border-white/20 px-2 pt-4",
              compact && "hidden xl:block",
            )}
          >
            <p className="truncate text-sm font-semibold text-white">
              {user.name}
            </p>
            <p className="mt-0.5 truncate text-xs capitalize text-white/70">
              {user.role.replaceAll("_", " ")}
            </p>
          </div>
        )}
        <SidebarLink
          {...linkProps}
          label="Settings"
          href="/settings"
          active={settingsActive}
        >
          <GearIcon aria-hidden="true" size={20} className="shrink-0" />
        </SidebarLink>
        <Button
          variant="ghost"
          onClick={() => {
            logout();
            onNavigate?.();
          }}
          aria-label="Logout"
          className={cn(
            "w-full justify-start text-white hover:bg-white/15 focus-visible:outline-white",
            compact && "justify-center px-3 xl:justify-start xl:px-4",
          )}
        >
          <LogOut aria-hidden="true" className="size-5 shrink-0" />
          <span className={compact ? "sr-only xl:not-sr-only" : undefined}>
            Logout
          </span>
        </Button>
        <div
          className={cn(
            "mt-5 border-t border-white/20 pt-5 text-white",
            compact && "hidden xl:block",
          )}
        >
          <CocaColaLogo size={24} className="opacity-60" />
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[72px] shrink-0 bg-brand-red text-white md:block xl:w-[240px]">
        <SidebarNavigation compact />
      </aside>
      <Dialog.Portal>
        <Dialog.Overlay className="mobile-nav-overlay fixed inset-0 z-40 bg-black/50 data-[state=open]:animate-[fade-in_150ms_ease-out] data-[state=closed]:animate-[fade-out_150ms_ease-in]" />
        <Dialog.Content className="mobile-nav-dialog fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] bg-brand-red text-white shadow-card outline-none data-[state=open]:animate-[drawer-in_180ms_ease-out] data-[state=closed]:animate-[drawer-out_180ms_ease-in]">
          <Dialog.Title className="sr-only">Main navigation</Dialog.Title>
          <SidebarNavigation
            compact={false}
            onNavigate={onNavigate}
            mobile
          />
        </Dialog.Content>
      </Dialog.Portal>
    </>
  );
}
