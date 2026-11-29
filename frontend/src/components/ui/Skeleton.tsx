import { cn } from "@/utils/cn";

export interface SkeletonProps {
  className?: string;
}

export default function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("motion-safe:animate-pulse rounded bg-mist", className)}
    />
  );
}
