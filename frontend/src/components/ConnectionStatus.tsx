"use client";

import { getApiBaseUrl } from "@/api/client";
import { useHealth } from "@/hooks/useHealth";

export function ConnectionStatus() {
  const { state, health, error, checkConnection } = useHealth();

  return (
    <div className="rounded-xl border border-[#e5e7eb] bg-[#f4f5f3] p-5">
      {state === "checking" && (
        <p className="text-base font-medium text-[#9a3412]">
          Checking backend connection...
        </p>
      )}

      {state === "connected" && health && (
        <div className="space-y-3">
          <p className="text-lg font-semibold text-[#111111]">{health.message}</p>
          <dl className="grid gap-2 text-sm text-[#111111]">
            <div className="flex justify-between gap-4">
              <dt className="text-[#6b7280]">Status</dt>
              <dd className="font-medium">{health.status}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6b7280]">Service</dt>
              <dd className="font-medium">{health.app_name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6b7280]">Database</dt>
              <dd className="font-medium">{health.database?.status ?? "unknown"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6b7280]">API</dt>
              <dd className="truncate font-mono text-xs">
                {getApiBaseUrl()}/health
              </dd>
            </div>
          </dl>
        </div>
      )}

      {state === "error" && (
        <div className="space-y-2">
          <p className="text-lg font-semibold text-[#b91c1c]">Backend not reachable</p>
          <p className="text-sm text-[#6b7280]">
            Start FastAPI, then retry:{" "}
            <span className="font-mono text-xs">{getApiBaseUrl()}/health</span>
          </p>
          {error && <p className="text-sm text-[#dc2626]">{error}</p>}
        </div>
      )}

      <button
        type="button"
        onClick={() => void checkConnection()}
        className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#111111] px-5 text-sm font-medium text-white transition hover:bg-[#1a1a1a]"
      >
        Recheck connection
      </button>
    </div>
  );
}