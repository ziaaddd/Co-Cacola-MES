"use client";

import Button from "./Button";

export interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  isFetching: boolean;
}

export default function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  isFetching,
}: PaginationProps) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <nav
      aria-label="Pagination"
      aria-busy={isFetching}
      className="flex min-w-0 flex-wrap items-center justify-between gap-3"
    >
      <p
        aria-live="polite"
        className="text-xs text-muted @[480px]:text-sm"
      >
        <span className="hidden @[480px]:inline">Showing </span>
        {start} to {end} of {total}
      </p>
      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          aria-label="Previous page"
          disabled={page <= 1 || totalPages === 0}
          onClick={() => onPageChange(page - 1)}
          className="min-h-9 px-3"
        >
          Previous
        </Button>
        <span className="whitespace-nowrap text-xs font-medium text-ink @[480px]:text-sm">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="ghost"
          aria-label="Next page"
          disabled={page >= totalPages || totalPages === 0}
          onClick={() => onPageChange(page + 1)}
          className="min-h-9 px-3"
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
