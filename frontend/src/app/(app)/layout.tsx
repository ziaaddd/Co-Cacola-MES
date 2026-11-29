import type { ReactNode } from "react";
import { Suspense } from "react";
import AuthGate from "@/components/auth/AuthGate";
import AppShell, { AppShellFallback } from "@/components/layout/AppShell";

export const instant = false;

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <Suspense fallback={<AppShellFallback />}>
        <AppShell>{children}</AppShell>
      </Suspense>
    </AuthGate>
  );
}
