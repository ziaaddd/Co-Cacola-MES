"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/utils/cn";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  placeholder: string;
  disabled?: boolean;
}

export default function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
}: FilterSelectProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 @[480px]:flex-row @[480px]:items-center @[480px]:gap-3">
      <label
        htmlFor={id}
        className="shrink-0 text-xs font-medium text-muted @[480px]:w-16"
      >
        {label}
      </label>
      <span className="relative min-w-0 flex-1">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.currentTarget.value)}
          className={cn(
            "h-11 w-full appearance-none rounded-lg border border-line bg-surface px-3 pr-10 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:bg-page disabled:text-muted",
          )}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        />
      </span>
    </div>
  );
}
