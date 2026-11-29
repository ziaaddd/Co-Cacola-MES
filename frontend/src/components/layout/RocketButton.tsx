"use client";

import Link from "next/link";
import { Tooltip } from "radix-ui";
import { RocketIcon } from "@/components/icons";

interface RocketButtonProps {
  factoryId: string | null;
  lineId: string | null;
}

export default function RocketButton({
  factoryId,
  lineId,
}: RocketButtonProps) {
  const params = new URLSearchParams();
  if (factoryId) params.set("factoryId", factoryId);
  if (lineId) params.set("lineId", lineId);
  const query = params.toString();
  const href = `/machines${query ? `?${query}` : ""}`;

  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Link
          href={href}
          aria-label="Machines"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <RocketIcon aria-hidden="true" size={20} />
        </Link>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="bottom"
          sideOffset={6}
          className="z-50 rounded-md bg-ink px-2.5 py-1.5 text-xs font-medium text-white shadow-card"
        >
          Machines
          <Tooltip.Arrow className="fill-ink" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
