"use client";

import { useEffect, useState } from "react";

export default function useNow(): Date {
  const [now, setNow] = useState(() => new Date(0));

  useEffect(() => {
    let interval: number | undefined;
    const initialTimeout = window.setTimeout(() => {
      setNow(new Date());
      interval = window.setInterval(() => setNow(new Date()), 60_000);
    }, 0);

    return () => {
      window.clearTimeout(initialTimeout);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, []);

  return now;
}
