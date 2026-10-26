"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";

import { auditProgressPath, startWebsiteAudit } from "@/api/audits";
import {
  archiveWebsite,
  fetchWebsiteById,
  updateWebsite,
  type Website,
} from "@/api/websites";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes";

export default function WebsiteDetailClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const websiteId = params.id;

  const [website, setWebsite] = useState<Website | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWebsiteById(websiteId);
      setWebsite(data);
      setDisplayName(data.display_name ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Website not found");
    } finally {
      setLoading(false);
    }
  }, [websiteId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!website) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateWebsite(website.id, {
        display_name: displayName.trim() || null,
      });
      setWebsite(updated);
      setSuccess("Display name updated");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function onStartScan() {
    if (!website) return;
    setScanning(true);
    setError(null);
    try {
      const audit = await startWebsiteAudit(website.id);
      router.push(auditProgressPath(audit.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start scan");
      setScanning(false);
    }
  }

  async function onArchive() {
    if (!website) return;
    const confirmed = window.confirm(
      `Archive "${website.display_name ?? website.domain}"? It will disappear from your active list.`,
    );
    if (!confirmed) return;

    setRemoving(true);
    setError(null);
    try {
      await archiveWebsite(website.id);
      router.push(ROUTES.websites);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Archive failed");
      setRemoving(false);
    }
  }

  if (loading) {
    return (
      <AppShell title="Website" description="Loading website details">
        <p className="text-sm text-[var(--muted)]">Loading...</p>
      </AppShell>
    );
  }

  if (!website) {
    return (
      <AppShell title="Website" description="Website details">
        <p className="text-sm text-red-600">{error ?? "Website not found"}</p>
        <Button href={ROUTES.websites} variant="secondary" className="mt-4">
          Back to websites
        </Button>
      </AppShell>
    );
  }

  return (
    <AppShell title="Website details" description={website.domain}>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--muted)]">URL</dt>
              <dd>
                <a
                  href={website.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[var(--primary)] hover:underline"
                >
                  {website.url}
                </a>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--muted)]">Domain</dt>
              <dd className="font-medium">{website.domain}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--muted)]">Added</dt>
              <dd>{new Date(website.created_at).toLocaleString()}</dd>
            </div>
          </dl>

          <form onSubmit={onSave} className="mt-6 space-y-4 border-t border-[var(--border)] pt-6">
            <Input
              label="Display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={website.domain}
            />
            {success && <p className="text-sm font-medium text-[#111111]">{success}</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">Actions</h2>
            <div className="mt-4 flex flex-col gap-3">
              <Button
                type="button"
                disabled={scanning}
                onClick={() => void onStartScan()}
              >
                {scanning ? "Starting..." : "Start scan"}
              </Button>
              <Link
                href={`${ROUTES.scanner}?url=${encodeURIComponent(website.url)}`}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-medium hover:bg-[var(--surface)]"
              >
                Open in scanner
              </Link>
              <Button href={ROUTES.websites} variant="secondary">
                Back to list
              </Button>
            </div>
          </section>

          <section className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h2 className="text-sm font-semibold text-red-800">Danger zone</h2>
            <p className="mt-2 text-sm text-red-700">
              Archive removes this website from your active list (soft delete).
            </p>
            <button
              type="button"
              disabled={removing}
              onClick={() => void onArchive()}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-xl border border-red-300 bg-white px-4 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-60"
            >
              {removing ? "Archiving..." : "Archive website"}
            </button>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}