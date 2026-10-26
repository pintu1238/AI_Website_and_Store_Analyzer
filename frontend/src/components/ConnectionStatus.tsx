"use client";

import { getApiBaseUrl } from "@/api/client";
import { useHealth } from "@/hooks/useHealth";

export function ConnectionStatus() {
  const { state, health, error, checkConnection } = useHealth();

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
      {state === "checking" && (
        <p className="text-base font-medium text-amber-700">
          Checking backend connection...
        </p>
      )}

      {state === "connected" && health && (
        <div className="space-y-3">
          <p className="text-lg font-semibold text-emerald-700">
            {health.message}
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
              <dt className="text-zinc-500">Database</dt>
              <dd className="font-medium">{health.database?.status ?? "unknown"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">API</dt>
              <dd className="truncate font-mono text-xs">
                {getApiBaseUrl()}/health
              </dd>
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
            Start FastAPI, then retry:{" "}
            <span className="font-mono text-xs">{getApiBaseUrl()}/health</span>
          </p>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      )}

      <button
        type="button"
        onClick={() => void checkConnection()}
        className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition hover:bg-zinc-800"
      >
        Recheck connection
      </button>
    </div>
  );
}
