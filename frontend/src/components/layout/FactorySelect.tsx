"use client";

import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { WarehouseIcon } from "@/components/icons";
import { ChevronDown } from "@/components/icons/lucide";
import Skeleton from "@/components/ui/Skeleton";
import useAuth from "@/hooks/useAuth";
import useFactoryOptions from "@/hooks/useFactoryOptions";
import usePeriod from "@/hooks/usePeriod";
import { cn } from "@/utils/cn";
import { withPeriod } from "@/utils/period";

interface FactorySelectProps {
  factoryId: string | null;
}

const triggerClass =
  "inline-flex min-h-10 max-w-56 shrink-0 items-center gap-2 rounded-pill bg-navy px-3 text-sm font-medium text-white shadow-card transition-colors hover:bg-navy-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

export default function FactorySelect({ factoryId }: FactorySelectProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { period } = usePeriod();
  const {
    data: factories,
    isAdmin,
    isError,
    isPending,
  } = useFactoryOptions();

  if (!isAdmin) {
    return (
      <div
        title={user?.assignedFactory?.name ?? "No factory assigned"}
        className={cn(triggerClass, "cursor-default")}
      >
        <WarehouseIcon size={18} className="shrink-0" />
        <span className="truncate">
          {user?.assignedFactory?.name ?? "No factory assigned"}
        </span>
      </div>
    );
  }

  if (isPending) {
    return <Skeleton className="h-10 w-36 shrink-0 rounded-pill" />;
  }

  if (isError) {
    return (
      <button
        type="button"
        disabled
        title="Could not load factories"
        className={cn(triggerClass, "cursor-not-allowed opacity-60")}
      >
        <WarehouseIcon size={18} className="shrink-0" />
        <span className="truncate">Could not load factories</span>
      </button>
    );
  }

  const currentFactory = factories.find((factory) => factory.id === factoryId);
  const triggerLabel =
    factoryId === null
      ? "All factories"
      : currentFactory?.name ?? "Factory not found";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className={triggerClass} title={triggerLabel}>
          <WarehouseIcon size={18} className="shrink-0" />
          <span className="truncate">{triggerLabel}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 max-h-[min(60vh,24rem)] min-w-56 overflow-y-auto rounded-xl border border-line bg-surface p-1.5 text-ink shadow-card"
        >
          <DropdownMenu.Item
            onSelect={() => router.push(withPeriod("/dashboard", period))}
            className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-page"
          >
            <span className="min-w-0 flex-1">All factories</span>
            {factoryId === null && (
              <span aria-hidden="true" className="font-semibold text-brand-red">
                ✓
              </span>
            )}
          </DropdownMenu.Item>
          {factories.map((factory) => (
            <DropdownMenu.Item
              key={factory.id}
              onSelect={() =>
                router.push(
                  withPeriod(
                    `/factories/${encodeURIComponent(factory.id)}`,
                    period,
                  ),
                )
              }
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-page"
            >
              <span
                aria-hidden="true"
                title={factory.status ?? "unknown"}
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  factory.status === "active"
                    ? "bg-status-running"
                    : factory.status === "maintenance"
                      ? "bg-status-maintenance"
                      : "bg-mist",
                )}
              />
              <span className="min-w-0 flex-1 truncate">{factory.name}</span>
              {factory.id === factoryId && (
                <span aria-hidden="true" className="font-semibold text-brand-red">
                  ✓
                </span>
              )}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
