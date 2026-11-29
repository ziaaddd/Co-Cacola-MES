"use client";

import AuthLoading from "@/components/auth/AuthLoading";
import Card from "@/components/ui/Card";
import ForbiddenState from "@/components/ui/ForbiddenState";
import PageHeader from "@/components/layout/PageHeader";
import useAuth from "@/hooks/useAuth";
import usePeriod from "@/hooks/usePeriod";
import { canAccessFactory, getHomePath } from "@/utils/access";
import { withPeriod } from "@/utils/period";

export default function FactoryPlaceholder({
  factoryId,
}: {
  factoryId: string;
}) {
  const { user } = useAuth();
  const { period } = usePeriod();

  if (!user) return <AuthLoading />;

  const homePath = getHomePath(user);
  const hasAccess = canAccessFactory(user, factoryId);

  return (
    <section>
      <PageHeader />
      <div className="mx-auto max-w-7xl">
        {hasAccess ? (
            <Card title="Factory screen coming soon">
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted">Factory ID</dt>
                  <dd className="break-all font-medium text-ink">{factoryId}</dd>
                </div>
                <div>
                  <dt className="text-muted">Name</dt>
                  <dd className="font-medium text-ink">{user.name}</dd>
                </div>
                <div>
                  <dt className="text-muted">Email</dt>
                  <dd className="break-all font-medium text-ink">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-muted">Role</dt>
                  <dd className="capitalize text-ink">
                    {user.role.replaceAll("_", " ")}
                  </dd>
                </div>
              </dl>
            </Card>
        ) : (
          <ForbiddenState
            homePath={homePath ? withPeriod(homePath, period) : null}
          />
        )}
      </div>
    </section>
  );
}
