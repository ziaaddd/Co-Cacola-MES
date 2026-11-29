"use client";

import Link from "next/link";
import AuthLoading from "@/components/auth/AuthLoading";
import TemporaryAuthHeader from "@/components/auth/TemporaryAuthHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorState from "@/components/ui/ErrorState";
import useAuth from "@/hooks/useAuth";
import { canAccessFactory, getHomePath } from "@/utils/access";

export default function FactoryPlaceholder({
  factoryId,
}: {
  factoryId: string;
}) {
  const { user, logout } = useAuth();

  if (!user) return <AuthLoading />;

  const homePath = getHomePath(user);
  const hasAccess = canAccessFactory(user, factoryId);

  return (
    <main className="min-h-screen bg-page">
      <TemporaryAuthHeader />
      <div className="mx-auto max-w-7xl p-4 sm:p-8">
        {hasAccess ? (
          <>
            <h1 className="mb-5 text-2xl font-semibold text-ink">
              Factory details
            </h1>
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
          </>
        ) : (
          <div className="flex flex-col items-center">
            <ErrorState
              title="You do not have access to this factory"
              message="Open the factory assigned to your account instead."
            />
            {homePath ? (
              <Link
                href={homePath}
                className="inline-flex min-h-10 items-center rounded-pill bg-brand-red px-5 py-2 text-sm font-semibold text-white hover:bg-brand-red/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
              >
                Go to my factory
              </Link>
            ) : (
              <Button onClick={logout}>Logout</Button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
