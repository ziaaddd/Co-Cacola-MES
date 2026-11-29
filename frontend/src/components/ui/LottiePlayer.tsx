"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";

const Lottie = dynamic(
  () => import("lottie-react").then((module) => module.Lottie),
  {
  ssr: false,
  loading: () => <FallbackSpinner />,
  },
);

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function getServerMotionPreference() {
  return true;
}

export interface LottiePlayerProps {
  src: string;
  loop?: boolean;
  size?: number | string;
}

export default function LottiePlayer({
  src,
  loop = true,
  size = 48,
}: LottiePlayerProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    getServerMotionPreference,
  );
  const [animation, setAnimation] = useState<{
    src: string;
    data: object;
  } | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (reducedMotion || !src) return;

    const controller = new AbortController();

    void fetch(src, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Lottie file request failed: ${response.status}`);
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        if (typeof data !== "object" || data === null || Array.isArray(data)) {
          throw new Error("Lottie file must contain a JSON object.");
        }
        setAnimation({ src, data });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
      });

    return () => controller.abort();
  }, [reducedMotion, src]);

  const animationData =
    animation?.src === src && failedSrc !== src ? animation.data : null;

  return (
    <div
      aria-label="Animation"
      role="img"
      style={{ width: size, height: size }}
      className="flex items-center justify-center"
    >
      {animationData && !reducedMotion ? (
        <Lottie
          src={animationData}
          autoplay
          loop={loop}
          subscriptions={{ error: () => setFailedSrc(src) }}
          style={{ width: "100%", height: "100%" }}
        />
      ) : (
        <FallbackSpinner />
      )}
    </div>
  );
}

function FallbackSpinner() {
  return (
    <span
      aria-hidden="true"
      className="size-6 rounded-full border-2 border-mist border-t-navy motion-safe:animate-spin"
    />
  );
}
