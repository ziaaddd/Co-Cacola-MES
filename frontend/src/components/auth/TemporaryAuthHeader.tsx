"use client";

import Button from "@/components/ui/Button";
import useAuth from "@/hooks/useAuth";

export default function TemporaryAuthHeader() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-4 py-3 sm:px-6">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
        <p className="text-xs capitalize text-muted">{user.role.replaceAll("_", " ")}</p>
      </div>
      <Button variant="ghost" onClick={logout}>
        Logout
      </Button>
    </header>
  );
}
