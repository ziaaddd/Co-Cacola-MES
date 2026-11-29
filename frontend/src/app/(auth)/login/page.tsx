import { Suspense } from "react";
import AuthLoading from "@/components/auth/AuthLoading";
import LoginScreen from "@/components/auth/LoginScreen";

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <LoginScreen />
    </Suspense>
  );
}
