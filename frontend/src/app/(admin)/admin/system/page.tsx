"use client";

import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { fetchAdminSystem, type AdminSystem } from "@/api/admin";

export const instant = false;

export default function AdminSystemPage() {
  const [data, setData] = useState<AdminSystem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetchAdminSystem();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load system");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AdminShell
      title="System"
      description="Read-only health — secrets are never shown here."
    >
      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
      {!data ? (
        <p className="text-sm text-[#6b7280]">Loading…</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card title="Environment" body={`app_env: ${data.app_env}`} ok />
          <Card
            title="Database"
            body={data.database.error ? String(data.database.error) : "Connected"}
            ok={data.database.status === "ok"}
          />
          <Card
            title="Redis"
            body={`${data.redis.status}${data.redis.url ? ` · ${data.redis.url}` : ""}${data.redis.error ? ` · ${data.redis.error}` : ""}`}
            ok={data.redis.status === "ok"}
          />
          <Card
            title="Ollama"
            body={JSON.stringify(data.ollama, null, 0)}
            ok={Boolean(data.ollama.enabled)}
          />
          <Card
            title="Crawl limits"
            body={Object.entries(data.crawl)
              .map(([k, v]) => `${k}: ${String(v)}`)
              .join(" · ")}
            ok
          />
        </div>
      )}
    </AdminShell>
  );
}

function Card({
  title,
  body,
  ok,
}: {
  title: string;
  body: string;
  ok: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#111111]">{title}</h2>
        <span
          className={
            ok
              ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700"
              : "rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800"
          }
        >
          {ok ? "ok" : "check"}
        </span>
      </div>
      <p className="mt-3 break-words text-xs leading-relaxed text-[#6b7280]">{body}</p>
    </div>
  );
}
