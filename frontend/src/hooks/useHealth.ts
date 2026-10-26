"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchHealth, type HealthResponse } from "@/api/health";

type ConnectionState = "checking" | "connected" | "error";

export function useHealth() {
  const [state, setState] = useState<ConnectionState>("checking");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkConnection = useCallback(async () => {
    setState("checking");
    setError(null);

    try {
      const data = await fetchHealth();
      setHealth(data);
      setState(data.status === "ok" || data.status === "degraded" ? "connected" : "error");
    } catch (err) {
      setHealth(null);
      setState("error");
      setError(err instanceof Error ? err.message : "Unknown connection error");
    }
  }, []);

  useEffect(() => {
    void checkConnection();
  }, [checkConnection]);

  return { state, health, error, checkConnection };
}
