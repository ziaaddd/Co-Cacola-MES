"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import LoginHero from "@/components/auth/LoginHero";
import { Eye, EyeOff, Lock, Mail } from "@/components/icons/lucide";
import AuthLoading from "@/components/auth/AuthLoading";
import Button from "@/components/ui/Button";
import { CocaColaLogo, MesLockup } from "@/components/ui/BrandLogo";
import ErrorState from "@/components/ui/ErrorState";
import useAuth from "@/hooks/useAuth";
import { ApiError } from "@/services/api";
import type { AuthProfileUser } from "@/types/auth";
import { getHomePath } from "@/utils/access";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function NoFactoryAssigned({
  logout,
}: {
  logout: () => void;
}) {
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

export default function LoginScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status, user, login, logout, bootstrapError, retryBootstrap } =
    useAuth();
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [retrySeconds, setRetrySeconds] = useState<number | null>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    shouldFocusError: true,
  });

  const homePath = user ? getHomePath(user) : null;

  useEffect(() => {
    if (status === "authenticated" && homePath) {
      router.replace(homePath);
    }
  }, [homePath, router, status]);

  useEffect(() => {
    if (retrySeconds === null) return;
    if (retrySeconds <= 0) return;

    const timer = window.setTimeout(() => {
      setRetrySeconds((seconds) =>
        seconds === null ? null : Math.max(0, seconds - 1),
      );
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [retrySeconds]);

  async function onSubmit(values: LoginFormValues) {
    setServerMessage(null);
    setRetrySeconds(null);

    try {
      const profile: AuthProfileUser = await login(
        values.email,
        values.password,
      );
      const destination = getHomePath(profile);
      if (destination) router.replace(destination);
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 401) {
        setServerMessage("Invalid email or password.");
        return;
      }
      if (error instanceof ApiError && error.status === 429) {
        setRetrySeconds(error.retryAfterSeconds ?? 60);
        return;
      }
      if (error instanceof ApiError && error.status === 0) {
        setServerMessage(
          "Cannot reach the server. Check your connection and try again.",
        );
        return;
      }
      setServerMessage(
        error instanceof Error ? error.message : "Unable to sign in.",
      );
    }
  }

  if (status === "loading") {
    return (
      <AuthLoading error={bootstrapError} onRetry={retryBootstrap} />
    );
  }

  if (status === "authenticated") {
    if (user && !homePath) return <NoFactoryAssigned logout={logout} />;
    return <AuthLoading />;
  }

  const showExpiredBanner = searchParams.get("reason") === "expired";
  const countdownMessage =
    retrySeconds !== null && retrySeconds > 0
      ? `Too many attempts. Try again in ${formatCountdown(retrySeconds)}.`
      : null;

  return (
    <main className="min-h-screen bg-surface lg:flex">
      <section className="relative hidden min-h-screen w-[70%] lg:block">
        <LoginHero className="absolute inset-0 h-full w-full" />
      </section>
      <section className="flex min-h-screen min-w-0 flex-1 flex-col items-center">
        <div className="flex h-40 w-full shrink-0 items-center justify-center bg-brand-red lg:hidden">
          <CocaColaLogo size={29} className="text-white" />
        </div>
        <div className="flex w-full flex-1 items-center justify-center px-5 py-8 sm:px-10 lg:px-8 xl:px-12">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex justify-center text-brand-red">
              <MesLockup size={32} />
            </div>
            {showExpiredBanner && (
              <p
                role="status"
                className="mb-5 rounded-lg border border-orange/30 bg-orange/10 px-4 py-3 text-sm text-ink"
              >
                Your session expired. Please sign in again.
              </p>
            )}
            <div className="mb-6">
              <h1 className="text-xl font-semibold text-ink">Welcome back</h1>
              <p className="mt-1 text-sm text-muted">
                Sign in to your Coca-Cola MES account.
              </p>
            </div>
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div>
                <label className="sr-only" htmlFor="email">
                  Email
                </label>
                <div className="flex h-11 items-center gap-3 rounded-pill border border-brand-red px-4 text-brand-red focus-within:ring-2 focus-within:ring-brand-red/20">
                  <Mail aria-hidden="true" size={18} />
                  <input
                    id="email"
                    type="email"
                    placeholder="Email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p
                    id="email-error"
                    role="alert"
                    className="mt-1 px-4 text-xs text-brand-red"
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="sr-only" htmlFor="password">
                  Password
                </label>
                <div className="flex h-11 items-center gap-3 rounded-pill border border-brand-red px-4 text-brand-red focus-within:ring-2 focus-within:ring-brand-red/20">
                  <Lock aria-hidden="true" size={18} />
                  <input
                    id="password"
                    type={passwordVisible ? "text" : "password"}
                    placeholder="Password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setPasswordVisible((visible) => !visible)}
                    aria-label={
                      passwordVisible ? "Hide password" : "Show password"
                    }
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted outline-none hover:text-brand-red focus-visible:ring-2 focus-visible:ring-brand-red"
                  >
                    {passwordVisible ? (
                      <EyeOff aria-hidden="true" size={18} />
                    ) : (
                      <Eye aria-hidden="true" size={18} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="password-error"
                    role="alert"
                    className="mt-1 px-4 text-xs text-brand-red"
                  >
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div
                aria-live="polite"
                aria-atomic="true"
                className="min-h-5 text-sm text-brand-red"
              >
                {countdownMessage ?? serverMessage}
              </div>
              <Button
                type="submit"
                loading={isSubmitting}
                disabled={retrySeconds !== null && retrySeconds > 0}
                className="h-11 w-full text-xs font-bold tracking-widest"
              >
                LOGIN
              </Button>
            </form>
          </div>
        </div>
        <footer className="flex w-full justify-center px-5 pb-8 pt-2 text-brand-red">
          <CocaColaLogo size={24} />
        </footer>
      </section>
    </main>
  );
}
