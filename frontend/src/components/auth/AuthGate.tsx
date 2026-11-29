"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import AuthLoading from "@/components/auth/AuthLoading";
import ErrorState from "@/components/ui/ErrorState";
import useAuth from "@/hooks/useAuth";

export default function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const {
    status,
    user,
    sessionExpired,
    bootstrapError,
    retryBootstrap,
  } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(sessionExpired ? "/login?reason=expired" : "/login");
    }
  }, [router, sessionExpired, status]);

  if (status === "authenticated" && user) return children;
  if (status === "authenticated") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-page p-4">
        <ErrorState
          title="Unable to load your account"
          message="Please try verifying your session again."
          onRetry={retryBootstrap}
        />
      </main>
    );
  }

  return <AuthLoading error={bootstrapError} onRetry={retryBootstrap} />;
}
