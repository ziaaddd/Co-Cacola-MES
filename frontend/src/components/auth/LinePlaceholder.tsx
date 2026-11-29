"use client";

import AuthLoading from "@/components/auth/AuthLoading";
import Card from "@/components/ui/Card";
import ErrorState from "@/components/ui/ErrorState";
import ForbiddenState from "@/components/ui/ForbiddenState";
import NotFoundState from "@/components/ui/NotFoundState";
import PageHeader from "@/components/layout/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import useAuth from "@/hooks/useAuth";
import useLineOptions from "@/hooks/useLineOptions";
import usePeriod from "@/hooks/usePeriod";
import { canAccessFactory, getHomePath } from "@/utils/access";
import { PERIOD_LABELS, withPeriod } from "@/utils/period";

export default function LinePlaceholder({
  factoryId,
  lineId,
}: {
  factoryId: string;
  lineId: string;
}) {
  const { user } = useAuth();
  const { period } = usePeriod();

  if (!user) return <AuthLoading />;

  const hasAccess = canAccessFactory(user, factoryId);
  const homePath = getHomePath(user);

  return (
    <section>
      <PageHeader />
      {hasAccess ? (
        <AuthorizedLinePlaceholder
          factoryId={factoryId}
          lineId={lineId}
          user={user}
          period={period}
        />
      ) : (
        <ForbiddenState
          homePath={homePath ? withPeriod(homePath, period) : null}
        />
      )}
    </section>
  );
}

function AuthorizedLinePlaceholder({
  factoryId,
  lineId,
  user,
  period,
}: {
  factoryId: string;
  lineId: string;
  user: NonNullable<ReturnType<typeof useAuth>["user"]>;
  period: ReturnType<typeof usePeriod>["period"];
}) {
  const lines = useLineOptions(factoryId);
  if (lines.isPending) {
    return <Skeleton className="h-40 w-full rounded-card" />;
  }
  if (lines.isError) {
    return (
      <ErrorState
        title="Unable to load lines"
        message={lines.error.message}
        onRetry={() => {
          void lines.refetch();
        }}
      />
    );
  }

  const line = lines.data.find((item) => item.id === lineId);
  if (!line) return <NotFoundState />;

  return (
    <Card title="Line screen coming soon">
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Factory ID</dt>
          <dd className="break-all font-medium text-ink">{factoryId}</dd>
        </div>
        <div>
          <dt className="text-muted">Line</dt>
          <dd className="font-medium text-ink">{line.name}</dd>
        </div>
        <div>
          <dt className="text-muted">Period</dt>
          <dd className="font-medium text-ink">{PERIOD_LABELS[period]}</dd>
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
  );
}
