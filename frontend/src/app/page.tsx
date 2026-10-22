"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchHealth, getApiBaseUrl, type HealthResponse } from "@/lib/api";

type ConnectionState = "checking" | "connected" | "error";

export default function Home() {
  const [state, setState] = useState<ConnectionState>("checking");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkConnection = useCallback(async () => {
    setState("checking");
    setError(null);

    try {
      const data = await fetchHealth();
      setHealth(data);
      setState("connected");
    } catch (err) {
      setHealth(null);
      setState("error");
      setError(err instanceof Error ? err.message : "Unknown connection error");
    }
  }, []);

  useEffect(() => {
    void checkConnection();
  }, [checkConnection]);

  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-zinc-100 px-4 py-16">
      <main className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase">
          AI Website Analyzer
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900">
          Project Setup
        </h1>
        <p className="mt-2 text-zinc-600">
          Frontend (Next.js) calling Backend (FastAPI) health endpoint.
        </p>

        <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
          {state === "checking" && (
            <p className="text-base font-medium text-amber-700">
              Checking backend connection...
            </p>
          )}

          {state === "connected" && health && (
            <div className="space-y-3">
              <p className="text-lg font-semibold text-emerald-700">
                Frontend and backend are connected successfully
              </p>
              <dl className="grid gap-2 text-sm text-zinc-700">
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Status</dt>
                  <dd className="font-medium">{health.status}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Service</dt>
                  <dd className="font-medium">{health.app_name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Environment</dt>
                  <dd className="font-medium">{health.environment}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">API</dt>
                  <dd className="truncate font-mono text-xs">
                    {getApiBaseUrl()}/health
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Timestamp</dt>
                  <dd className="font-mono text-xs">{health.timestamp}</dd>
                </div>
              </dl>
            </div>
          )}

          {state === "error" && (
            <div className="space-y-2">
              <p className="text-lg font-semibold text-red-700">
                Backend not reachable
              </p>
              <p className="text-sm text-zinc-600">
                Start the FastAPI server, then retry. Endpoint:{" "}
                <span className="font-mono text-xs">{getApiBaseUrl()}/health</span>
              </p>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => void checkConnection()}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition hover:bg-zinc-800"
        >
          Recheck connection
        </button>
      </main>
    </div>
  );
}
