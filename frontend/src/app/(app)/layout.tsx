import type { ReactNode } from "react";
import AuthGate from "@/components/auth/AuthGate";

export const instant = false;

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AuthGate>{children}</AuthGate>;
}
