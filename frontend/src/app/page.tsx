"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthLoading from "@/components/auth/AuthLoading";
import Button from "@/components/ui/Button";
import ErrorState from "@/components/ui/ErrorState";
import useAuth from "@/hooks/useAuth";
import { getHomePath } from "@/utils/access";

export default function Home() {
  const router = useRouter();
  const {
    status,
    user,
    sessionExpired,
    logout,
    bootstrapError,
    retryBootstrap,
  } = useAuth();
  const homePath = user ? getHomePath(user) : null;

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(sessionExpired ? "/login?reason=expired" : "/login");
    }
    if (status === "authenticated" && homePath) router.replace(homePath);
  }, [homePath, router, sessionExpired, status]);

  if (status === "loading") {
    return <AuthLoading error={bootstrapError} onRetry={retryBootstrap} />;
  }

  if (status === "authenticated" && user && !homePath) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-page p-4">
        <div className="flex flex-col items-center">
          <ErrorState
            title="No factory is assigned to your account"
            message="Contact your administrator to get access to a factory."
          />
          <Button onClick={logout}>Logout</Button>
        </div>
      </main>
    );
  }

  if (status === "authenticated" && !user) {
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

  return <AuthLoading />;
}
