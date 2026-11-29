import { Inbox } from "lucide-react";
import Button from "./Button";
import LottiePlayer from "./LottiePlayer";

export interface EmptyStateProps {
  title: string;
  message: string;
  onRetry?: () => void;
  lottieSrc?: string;
}

export default function EmptyState({
  title,
  message,
  onRetry,
  lottieSrc,
}: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center px-4 py-10 text-center">
      {lottieSrc ? (
        <LottiePlayer src={lottieSrc} />
      ) : (
        <Inbox aria-hidden="true" className="mb-3 size-8 text-muted" />
      )}
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <Button
          className="mt-4"
          variant="ghost"
          onClick={onRetry}
        >
          Retry
        </Button>
      )}
    </section>
  );
}
