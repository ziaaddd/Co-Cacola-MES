"use client";

import Card from "@/components/ui/Card";
import FilterSelect from "@/components/ui/FilterSelect";
import type { FactoryOption } from "@/hooks/useFactoryOptions";
import type { LineFilterItem } from "@/types/line";
import type { PlanningFilters as PlanningFilterState } from "@/utils/planning";

export interface PlanningFiltersProps {
  filters: PlanningFilterState;
  isAdmin: boolean;
  factories: FactoryOption[];
  lines: LineFilterItem[];
  onChange: (patch: { factoryId?: string; lineId?: string }) => void;
}

export default function PlanningFilters({
  filters,
  isAdmin,
  factories,
  lines,
  onChange,
}: PlanningFiltersProps) {
  return (
    <Card title="Filters" className="@container">
      <div className="grid min-w-0 grid-cols-1 gap-3 @[600px]:grid-cols-2">
        {isAdmin && (
          <FilterSelect
            id="planning-factory-filter"
            label="Factory"
            value={filters.factoryId ?? ""}
            onChange={(factoryId) =>
              onChange({ factoryId: factoryId || undefined })
            }
            options={factories.map((factory) => ({
              value: factory.id,
              label: factory.name,
            }))}
            placeholder="Select a factory"
            disabled={factories.length === 0}
          />
        )}
        <FilterSelect
          id="planning-line-filter"
          label="Line"
          value={filters.lineId ?? ""}
          onChange={(lineId) => onChange({ lineId: lineId || undefined })}
          options={lines.map((line) => ({
            value: line.id,
            label: `${line.name} (${line.lineCode})`,
          }))}
          placeholder="All lines"
          disabled={!filters.factoryId}
        />
      </div>
    </Card>
  );
}
