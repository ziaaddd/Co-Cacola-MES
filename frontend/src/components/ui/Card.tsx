import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export interface CardProps {
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function Card({
  title,
  icon,
  action,
  children,
  className,
}: CardProps) {
  const hasHeader = title !== undefined || icon !== undefined || action !== undefined;

  return (
    <section
      className={cn("rounded-card bg-surface p-4 shadow-card", className)}
    >
      {hasHeader && (
        <div className="mb-4 flex min-w-0 items-center gap-2">
          {icon && <span className="shrink-0 text-navy">{icon}</span>}
          {title && (
            <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
              {title}
            </h2>
          )}
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
