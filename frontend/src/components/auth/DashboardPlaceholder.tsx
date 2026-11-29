"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthLoading from "@/components/auth/AuthLoading";
import TemporaryAuthHeader from "@/components/auth/TemporaryAuthHeader";
import Button from "@/components/ui/Button";
import ErrorState from "@/components/ui/ErrorState";
import useAuth from "@/hooks/useAuth";
import { getHomePath } from "@/utils/access";

export default function DashboardPlaceholder() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const homePath = user ? getHomePath(user) : null;

  useEffect(() => {
    if (user && user.role !== "admin" && homePath) {
      router.replace(homePath);
    }
  }, [homePath, router, user]);

  if (!user) return <AuthLoading />;
  if (user.role !== "admin") {
    if (!homePath) {
      return (
        <main className="min-h-screen bg-page">
          <TemporaryAuthHeader />
          <div className="mx-auto max-w-2xl p-4 sm:p-8">
            <ErrorState
              title="No factory is assigned to your account"
              message="Contact your administrator to get access to a factory."
            />
            <div className="flex justify-center">
              <Button onClick={logout}>Logout</Button>
            </div>
          </div>
        </main>
      );
    }
    return <AuthLoading />;
  }

  return (
    <main className="min-h-screen bg-page">
      <TemporaryAuthHeader />
      <div className="mx-auto max-w-7xl p-4 sm:p-8">
        <h1 className="text-2xl font-semibold text-ink">Dashboard</h1>
        <p className="mt-2 text-sm text-muted">Dashboard screen coming soon.</p>
      </div>
    </main>
  );
}
