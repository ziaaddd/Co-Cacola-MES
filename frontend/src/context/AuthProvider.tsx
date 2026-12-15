"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { AuthProfileUser } from "@/types/auth";
import { ApiError } from "@/services/api";
import {
  getCurrentUser,
  login as loginService,
} from "@/services/authService";
import { clearToken, getToken } from "@/services/tokenStorage";
import { useRouter } from "next/navigation";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthProfileUser | null;
  sessionExpired: boolean;
  bootstrapError: string | null;
  retryBootstrap: () => void;
  login: (email: string, password: string) => Promise<AuthProfileUser>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const generation = useRef(0);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AuthProfileUser | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [bootstrapAttempt, setBootstrapAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const requestGeneration = generation.current;

    const handleUnauthorized = () => {
      generation.current += 1;
      clearToken();
      queryClient.clear();
      setUser(null);
      setStatus("unauthenticated");
      setSessionExpired(true);
      setBootstrapError(null);
      router.replace("/login?reason=expired");
    };

    window.addEventListener("mes:unauthorized", handleUnauthorized);

    void Promise.resolve().then(async () => {
      if (!active) return;
      if (!getToken()) {
        setUser(null);
        setStatus("unauthenticated");
        setSessionExpired(false);
        setBootstrapError(null);
        return;
      }

      setStatus("loading");
      setBootstrapError(null);

      try {
        const profile = await getCurrentUser();
        if (!active || requestGeneration !== generation.current) return;
        setUser(profile);
        setStatus("authenticated");
      } catch (error: unknown) {
        if (!active || requestGeneration !== generation.current) return;

        if (error instanceof ApiError) {
          if (error.status === 0) {
            setBootstrapError(
              "Cannot reach the server. Check your connection and try again.",
            );
            setStatus("loading");
            return;
          }

          if (error.status === 429 || error.status >= 500) {
            setBootstrapError(
              "The server is not responding. Try again in a moment.",
            );
            setStatus("loading");
            return;
          }

          if (error.status >= 400 && error.status < 500) {
            setUser(null);
            setStatus("unauthenticated");
            return;
          }

          setBootstrapError(
            "Unable to verify your session. Please try again.",
          );
          setStatus("loading");
          return;
        }

        setBootstrapError(
          error instanceof Error
            ? error.message
            : "Unable to verify your session. Please try again.",
        );
        setStatus("loading");
      }
    });

    return () => {
      active = false;
      window.removeEventListener("mes:unauthorized", handleUnauthorized);
    };
  }, [bootstrapAttempt, queryClient, router]);

  const retryBootstrap = useCallback(() => {
    setBootstrapAttempt((attempt) => attempt + 1);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      setBootstrapError(null);
      await loginService({ email, password });
      const profile = await getCurrentUser();
      setUser(profile);
      setStatus("authenticated");
      setSessionExpired(false);
      return profile;
    },
    [],
  );

  const logout = useCallback(() => {
    clearToken();
    queryClient.clear();
    setUser(null);
    setSessionExpired(false);
    setBootstrapError(null);
    setStatus("unauthenticated");
    router.replace("/login");
  }, [queryClient, router]);

  const value = useMemo(
    () => ({
      status,
      user,
      sessionExpired,
      bootstrapError,
      retryBootstrap,
      login,
      logout,
    }),
    [status, user, sessionExpired, bootstrapError, retryBootstrap, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
