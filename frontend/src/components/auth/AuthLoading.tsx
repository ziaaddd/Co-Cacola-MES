import LottiePlayer from "@/components/ui/LottiePlayer";
import ErrorState from "@/components/ui/ErrorState";

export default function AuthLoading({
  error,
  onRetry,
}: {
  error?: string | null;
  onRetry?: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page p-4">
      {error ? (
        <ErrorState
          title="Unable to verify your session"
          message={error}
          onRetry={onRetry}
        />
      ) : (
        <LottiePlayer src="/lottie/loader.json" size={56} />
      )}
    </main>
  );
}
