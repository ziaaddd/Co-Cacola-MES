"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthLoading from "@/components/auth/AuthLoading";
import Button from "@/components/ui/Button";
import ErrorState from "@/components/ui/ErrorState";
import PageHeader from "@/components/layout/PageHeader";
import useAuth from "@/hooks/useAuth";
import usePeriod from "@/hooks/usePeriod";
import { getHomePath } from "@/utils/access";
import { withPeriod } from "@/utils/period";

export default function DashboardPlaceholder() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { period } = usePeriod();
  const homePath = user ? getHomePath(user) : null;

  useEffect(() => {
    if (user && user.role !== "admin" && homePath) {
      router.replace(withPeriod(homePath, period));
    }
  }, [homePath, period, router, user]);

  if (!user) return <AuthLoading />;
  if (user.role !== "admin") {
    if (!homePath) {
      return (
        <section>
          <PageHeader />
          <div className="mx-auto max-w-2xl">
            <ErrorState
              title="No factory is assigned to your account"
              message="Contact your administrator to get access to a factory."
            />
            <div className="flex justify-center">
              <Button onClick={logout}>Logout</Button>
            </div>
          </div>
        </section>
      );
    }
    return <AuthLoading />;
  }

  return (
    <section>
      <PageHeader />
      <div className="mx-auto max-w-7xl">
        <p className="text-sm text-muted">Dashboard screen coming soon.</p>
      </div>
    </section>
  );
}
