import { AlertCircle } from "lucide-react";
import Button from "./Button";
import LottiePlayer from "./LottiePlayer";

export interface ErrorStateProps {
  title: string;
  message: string;
  onRetry?: () => void;
  lottieSrc?: string;
}

export default function ErrorState({
  title,
  message,
  onRetry,
  lottieSrc,
}: ErrorStateProps) {
  return (
    <section className="flex flex-col items-center px-4 py-10 text-center">
      {lottieSrc ? (
        <LottiePlayer src={lottieSrc} />
      ) : (
        <AlertCircle aria-hidden="true" className="mb-3 size-8 text-brand-red" />
      )}
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <Button className="mt-4" onClick={onRetry}>
          Retry
        </Button>
      )}
    </section>
  );
}
