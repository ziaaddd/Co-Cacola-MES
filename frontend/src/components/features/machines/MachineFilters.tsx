"use client";

import { X } from "lucide-react";
import Card from "@/components/ui/Card";
import FilterSelect, {
  type FilterOption,
} from "@/components/ui/FilterSelect";
import Button from "@/components/ui/Button";
import useFactoryOptions from "@/hooks/useFactoryOptions";
import useLineOptions from "@/hooks/useLineOptions";
import type { MachineFilterState } from "@/utils/machineFilters";
import {
  MACHINE_STATUSES,
  MACHINE_TYPES,
} from "@/utils/machineFilters";
import type { MachineStatus, MachineType } from "@/types/machine";

export interface MachineFiltersProps {
  filters: MachineFilterState;
  isAdmin: boolean;
  hasActiveFilters: boolean;
  onChange: (patch: {
    factoryId?: string;
    lineId?: string;
    status?: MachineStatus;
    type?: MachineType;
  }) => void;
  onClear: () => void;
}

export default function MachineFilters({
  filters,
  isAdmin,
  hasActiveFilters,
  onChange,
  onClear,
}: MachineFiltersProps) {
  const factories = useFactoryOptions();
  const lines = useLineOptions(filters.factoryId ?? null);
  const factoryOptions: FilterOption[] = factories.data.map((factory) => ({
    value: factory.id,
    label: factory.name,
  }));
  const lineOptions: FilterOption[] = lines.data.map((line) => ({
    value: line.id,
    label: `${line.name} (${line.lineCode})`,
  }));
  const statusOptions: FilterOption[] = MACHINE_STATUSES.map((status) => ({
    value: status,
    label: status,
  }));
  const typeOptions: FilterOption[] = MACHINE_TYPES.map((type) => ({
    value: type,
    label: type[0].toUpperCase() + type.slice(1),
  }));

  return (
    <Card
      title="Filters"
      action={
        hasActiveFilters ? (
          <Button
            variant="ghost"
            onClick={onClear}
            className="min-h-9 px-3"
          >
            <X aria-hidden="true" className="size-4" />
            Clear filters
          </Button>
        ) : undefined
      }
      className="@container"
    >
      <div className="grid min-w-0 grid-cols-1 gap-3 @[480px]:grid-cols-2 @[900px]:grid-cols-4">
        {isAdmin && (
          <FilterSelect
            id="machine-factory-filter"
            label="Factory"
            value={filters.factoryId ?? ""}
            onChange={(value) => onChange({ factoryId: value || undefined })}
            options={factoryOptions}
            placeholder="All factories"
          />
        )}
        <FilterSelect
          id="machine-line-filter"
          label="Line"
          value={filters.lineId ?? ""}
          onChange={(value) => onChange({ lineId: value || undefined })}
          options={lineOptions}
          placeholder={
            isAdmin && !filters.factoryId
              ? "Select a factory first"
              : "All lines"
          }
          disabled={isAdmin && !filters.factoryId}
        />
        <FilterSelect
          id="machine-status-filter"
          label="Status"
          value={filters.status ?? ""}
          onChange={(value) =>
            onChange({
              status: MACHINE_STATUSES.find((status) => status === value),
            })
          }
          options={statusOptions}
          placeholder="All statuses"
        />
        <FilterSelect
          id="machine-type-filter"
          label="Type"
          value={filters.type ?? ""}
          onChange={(value) =>
            onChange({ type: MACHINE_TYPES.find((type) => type === value) })
          }
          options={typeOptions}
          placeholder="All types"
        />
      </div>
    </Card>
  );
}
