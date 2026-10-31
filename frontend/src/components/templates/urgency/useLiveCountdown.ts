"use client";

import { useEffect, useState } from "react";

export type CountdownUnit = { label: string; value: string };

export function useLiveCountdown(hoursFromNow = 14): CountdownUnit[] {
  const [remaining, setRemaining] = useState(hoursFromNow * 3600);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const h = Math.floor(remaining / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  return [
    { label: "Hours", value: pad(h) },
    { label: "Mins", value: pad(m) },
    { label: "Secs", value: pad(s) },
  ];
}
