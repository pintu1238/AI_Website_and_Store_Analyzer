"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { fetchAdminSystem, type AdminSystem } from "@/api/admin";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

import "../admin-system-responsive.css";

function healthTone(status: string) {
  const s = status.toLowerCase();
  if (s === "ok" || s === "inline" || s === "enabled") {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
  }
  if (s === "error" || s === "offline") {
    return "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300";
  }
  if (s === "disabled") {
    return "bg-[#f3f4f6] text-[#6b7280] dark:bg-[#27272a] dark:text-[#a1a1aa]";
  }
  return "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300";
}

function formatUptime(seconds: number | undefined) {
  if (seconds == null || Number.isNaN(seconds)) return "—";
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function StatusBadge({ ok, label }: { ok: boolean; label?: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
        ok
          ? "bg-[#c4f542] text-black"
          : "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
      )}
    >
      {toHeadingCase(label ?? (ok ? "Ok" : "Check"))}
    </span>
  );
}

function Card({
  title,
  ok,
  badge,
  children,
}: {
  title: string;
  ok: boolean;
  badge?: string;
  children: ReactNode;
}) {
  return (
    <div className="as-card">
      <div className="flex items-start justify-between gap-2">
        <h2 className="as-card-title">{toHeadingCase(title)}</h2>
        <StatusBadge ok={ok} label={badge} />
      </div>
      <div className="as-card-body">{children}</div>
    </div>
  );
}

function Kv({ label, value }: { label: string; value: string }) {
  return (
    <div className="as-kv">
      <span className="as-kv-label">{label}</span>
      <span className="as-kv-value">{value}</span>
    </div>
  );
}

export default function AdminSystemPageClient() {
  const [data, setData] = useState<AdminSystem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminSystem();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load system");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const diagnosticsText = useMemo(() => {
    if (!data) return "";
    return JSON.stringify(
      {
        checked_at: data.checked_at,
        app_env: data.app_env,
        app_version: data.app_version,
        api_uptime_seconds: data.api_uptime_seconds,
        health: data.health,
        database: data.database,
        redis: {
          status: data.redis.status,
          url: data.redis.url,
          queue_depth: data.redis.queue_depth,
          error: data.redis.error,
        },
        worker: data.worker,
        ollama: data.ollama,
        crawl: data.crawl,
        recent_errors: data.recent_errors,
      },
      null,
      2,
    );
  }, [data]);

  async function copyDiagnostics() {
    if (!diagnosticsText) return;
    try {
      await navigator.clipboard.writeText(diagnosticsText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Could not copy diagnostics to clipboard");
    }
  }

  const pills =
    data?.health?.length
      ? data.health
      : [
          { name: "DB", status: "…" },
          { name: "Redis", status: "…" },
          { name: "Worker", status: "…" },
          { name: "Ollama", status: "…" },
        ];

  return (
    <AdminShell
      title="System"
      description="Read-only health — secrets are never shown here."
    >
      <div className="admin-system">
      <div className="as-toolbar">
        <div className="as-pills">
          {pills.map((pill) => (
            <span
              key={pill.name}
              className={cn(
                "rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide sm:px-3 sm:py-1.5 sm:text-[11px]",
                healthTone(pill.status),
              )}
            >
              {toHeadingCase(pill.name)} · {toHeadingCase(pill.status)}
            </span>
          ))}
        </div>
        <div className="as-actions">
          <p className="text-[11px] leading-snug text-[#6b7280] sm:text-xs dark:text-[#a1a1aa]">
            {data?.checked_at
              ? `Checked ${new Date(data.checked_at).toLocaleString()}`
              : "—"}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-bold text-[#111111] disabled:opacity-50 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#fafafa]"
            >
              {loading ? "Refreshing…" : "Refresh"}
            </button>
            <button
              type="button"
              onClick={() => void copyDiagnostics()}
              disabled={!data}
              className="rounded-xl bg-[#c4f542] px-3 py-2 text-xs font-bold text-black disabled:opacity-50"
            >
              {copied ? "Copied" : "Copy Diagnostics"}
            </button>
          </div>
        </div>
      </div>

      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

      {!data && loading ? (
        <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
          Loading…
        </p>
      ) : data ? (
        <>
          <div className="as-grid">
            <Card title="Environment" ok>
              <Kv label="app_env" value={data.app_env} />
              <Kv label="version" value={data.app_version ?? "0.1.0"} />
              <Kv
                label="api uptime"
                value={formatUptime(data.api_uptime_seconds)}
              />
            </Card>

            <Card
              title="Database"
              ok={data.database.status === "ok"}
              badge={data.database.status === "ok" ? "ok" : "error"}
            >
              <Kv
                label="status"
                value={
                  data.database.error
                    ? String(data.database.error)
                    : "Connected"
                }
              />
            </Card>

            <Card
              title="Redis"
              ok={data.redis.status === "ok"}
              badge={data.redis.status === "ok" ? "ok" : "error"}
            >
              <Kv label="status" value={data.redis.status} />
              <Kv label="url" value={data.redis.url ?? "—"} />
              <Kv
                label="queue depth"
                value={
                  data.redis.queue_depth != null
                    ? String(data.redis.queue_depth)
                    : "—"
                }
              />
              {data.redis.error ? (
                <Kv label="error" value={String(data.redis.error)} />
              ) : null}
            </Card>

            <Card
              title="Worker"
              ok={
                data.worker?.status === "ok" ||
                data.worker?.status === "inline"
              }
              badge={data.worker?.status ?? "check"}
            >
              <Kv label="mode" value={String(data.worker?.mode ?? "—")} />
              <Kv label="status" value={String(data.worker?.status ?? "—")} />
              <Kv
                label="workers online"
                value={
                  data.worker?.workers_online != null
                    ? String(data.worker.workers_online)
                    : data.worker?.mode === "inline"
                      ? "n/a"
                      : "—"
                }
              />
              <Kv
                label="queue depth"
                value={
                  data.worker?.queue_depth != null
                    ? String(data.worker.queue_depth)
                    : "—"
                }
              />
            </Card>

            <Card
              title="Ollama"
              ok={
                data.ollama.enabled
                  ? data.ollama.reachable === true
                  : true
              }
              badge={
                !data.ollama.enabled
                  ? "disabled"
                  : data.ollama.reachable
                    ? "reachable"
                    : "unreachable"
              }
            >
              <Kv
                label="enabled"
                value={data.ollama.enabled ? "true" : "false"}
              />
              <Kv label="model" value={String(data.ollama.model ?? "—")} />
              <Kv label="base_url" value={String(data.ollama.base_url ?? "—")} />
              <Kv
                label="reachable"
                value={
                  data.ollama.reachable == null
                    ? "—"
                    : data.ollama.reachable
                      ? "yes"
                      : "no"
                }
              />
              {data.ollama.error ? (
                <Kv label="error" value={String(data.ollama.error)} />
              ) : null}
            </Card>

            <Card title="Crawl Limits" ok>
              {Object.entries(data.crawl).map(([k, v]) => (
                <Kv key={k} label={k} value={String(v)} />
              ))}
            </Card>
          </div>

          <section className="as-errors">
            <h2 className="as-errors-title">Recent System Errors</h2>
            <p className="as-errors-sub">
              DB / Redis / Worker / Ollama issues and recent failed scans
            </p>
            {(data.recent_errors?.length ?? 0) === 0 ? (
              <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
                No recent errors.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#f3f4f6] dark:divide-[#27272a]">
                {data.recent_errors!.map((err, i) => (
                  <li key={`${err.source}-${i}`} className="py-3">
                    <div className="flex flex-col gap-1.5 min-[375px]:flex-row min-[375px]:flex-wrap min-[375px]:items-center min-[375px]:justify-between min-[375px]:gap-2">
                      <span className="w-fit rounded-full bg-[#c4f542] px-2 py-0.5 text-[10px] font-bold text-black">
                        {toHeadingCase(err.source)}
                      </span>
                      <span className="text-[10px] text-[#9ca3af] dark:text-[#71717a]">
                        {err.at ? new Date(err.at).toLocaleString() : "—"}
                      </span>
                    </div>
                    <p className="mt-2 break-words text-xs leading-snug text-[#111111] sm:text-sm dark:text-[#e4e4e7]">
                      {err.message}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
      </div>
    </AdminShell>
  );
}
