import Link from "next/link";
import { WrenchIcon } from "@/components/icons";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import StatusChip from "@/components/ui/StatusChip";
import type { LineMachine } from "@/types/line";
import { formatNumber } from "@/utils/format";

export interface LineMachinesCardProps {
  machines: LineMachine[];
  factoryId: string;
  lineId: string;
  isLoading: boolean;
}

function MachineRowsSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="grid min-h-12 grid-cols-1 gap-2 rounded-lg bg-page p-3 @[480px]:grid-cols-[minmax(0,1.5fr)_minmax(5rem,0.8fr)_minmax(5rem,0.7fr)_minmax(5rem,0.7fr)] @[480px]:items-center"
        >
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export default function LineMachinesCard({
  machines,
  factoryId,
  lineId,
  isLoading,
}: LineMachinesCardProps) {
  const machinesHref = `/machines?${new URLSearchParams({
    factoryId,
    lineId,
  }).toString()}`;

  return (
    <Card
      title="Machines"
      icon={<WrenchIcon size={20} aria-hidden="true" />}
      action={
        <Link
          href={machinesHref}
          className="text-xs font-medium text-navy hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          View all machines
        </Link>
      }
      className="@container min-w-0"
    >
      {isLoading ? (
        <MachineRowsSkeleton />
      ) : machines.length === 0 ? (
        <EmptyState
          title="No machines"
          message="There are no machines assigned to this line."
        />
      ) : (
        <ul className="space-y-2">
          {machines.map((machine) => (
            <li
              key={machine.name}
              className="grid min-w-0 grid-cols-1 gap-2 rounded-lg bg-page p-3 @[480px]:grid-cols-[minmax(0,1.5fr)_minmax(5rem,0.8fr)_minmax(5rem,0.7fr)_minmax(5rem,0.7fr)] @[480px]:items-center"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink" title={machine.name}>
                  {machine.name}
                </p>
                <p className="text-xs capitalize text-muted">{machine.type}</p>
              </div>
              <div>
                <span className="sr-only">Status: </span>
                <StatusChip status={machine.status} />
              </div>
              <p className="text-xs tabular-nums text-muted">
                <span className="text-ink">{formatNumber(machine.mtbf, 1)} h</span>
                <span className="ml-1">MTBF</span>
              </p>
              <p className="text-xs tabular-nums text-muted">
                <span className="text-ink">{formatNumber(machine.uptime, 1)} h</span>
                <span className="ml-1">Uptime</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
