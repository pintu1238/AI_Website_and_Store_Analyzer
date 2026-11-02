"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Layers,
  MapPin,
  MonitorPlay,
  ScanLine,
  Sparkles,
  Store,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { ChecklistGroupBadge } from "@/components/audit/FindingMetaBadges";
import { GROUP_LABELS } from "@/constants/checklistDisplay";
import { CHECKLIST_POINTS } from "@/constants/shopifyChecklist";
import {
  embedSrcForLink,
  getViewStoreEntry,
  isViewStoreId,
  LIVE_STORES,
  viewStoreHref,
  type ViewStoreEntry,
  type ViewStoreId,
  type ViewStoreLink,
} from "@/data/viewStores";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type ViewStoreClientProps = {
  code: string;
  initialStore?: string;
};

function checklistMeta(code: string) {
  return CHECKLIST_POINTS.find((p) => p.code === code);
}

type PreviewChromeProps = {
  entry: ViewStoreEntry;
  active: ViewStoreLink;
  groupLabel?: string;
  links: ViewStoreLink[];
  onSelectStore: (id: ViewStoreId) => void;
};

function PreviewChrome({ entry, active, groupLabel, links, onSelectStore }: PreviewChromeProps) {
  return (
    <div className="border-b border-[#111111]/10 bg-[#111111] text-white dark:border-[#333338]">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 sm:px-4">
        <div className="flex items-center gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>

        {links.length > 1 ? (
          <div
            role="tablist"
            className="flex min-w-0 flex-1 flex-wrap items-center gap-1 sm:gap-1.5"
            aria-label="Switch demo store"
          >
            {links.map((link) => {
              const selected = link.storeId === active.storeId;
              return (
                <button
                  key={link.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectStore(link.storeId)}
                  className={cn(
                    "inline-flex max-w-full items-center gap-1.5 truncate rounded-lg px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide transition",
                    selected
                      ? "bg-white/12 text-white ring-1 ring-white/20 dark:bg-[#c4f542] dark:text-[#0a0a0a] dark:ring-[#c4f542]/40"
                      : "text-white/55 hover:bg-white/8 hover:text-white/90 dark:text-[#a1a1aa] dark:hover:bg-white/10 dark:hover:text-[#fafafa]",
                  )}
                >
                  <Store className="h-3 w-3 shrink-0 opacity-80" {...lucideDefaults} />
                  <span className="truncate">{link.storeName}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <span className="text-[11px] font-semibold uppercase tracking-wide text-white/80">
            {active.storeName}
          </span>
        )}

        <span className="ml-auto hidden items-center gap-1 rounded-md bg-[#c4f542]/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#d9f99d] sm:inline-flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#86efac]" aria-hidden />
          Live embed
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-white/8 bg-[#1a1a1a] px-3 py-2.5 dark:bg-[#0a0a0a] sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-[#252525] px-3 py-1.5 text-[11px] text-white/70 shadow-inner dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:text-[#d4d4d8]">
          <MonitorPlay className="h-3.5 w-3.5 shrink-0 text-[#c4f542]" {...lucideDefaults} />
          <span className="min-w-0 truncate">
            {groupLabel ? (
              <>
                <span className="text-white/45 dark:text-[#a1a1aa]">{groupLabel}</span>
                <ChevronRight className="mx-0.5 inline h-3 w-3 opacity-50" {...lucideDefaults} />
              </>
            ) : null}
            <span className="font-medium text-white dark:text-[#fafafa]">
              {toHeadingCase(entry.label)}
            </span>
            <span className="text-white/40 dark:text-[#71717a]"> · {active.storeName}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export function ViewStoreClient({ code, initialStore }: ViewStoreClientProps) {
  const router = useRouter();
  const entry = getViewStoreEntry(code);
  const point = checklistMeta(code);

  const initialId: ViewStoreId = useMemo(() => {
    if (initialStore && isViewStoreId(initialStore)) {
      const hit = entry?.links.find((l) => l.storeId === initialStore);
      if (hit) return initialStore;
    }
    return entry?.links[0]?.storeId ?? "corepulse";
  }, [entry, initialStore]);

  const [activeStore, setActiveStore] = useState<ViewStoreId>(initialId);

  const outer = cn(
    "app-view-store-card overflow-hidden rounded-[10px] border border-[#dfe3d6] bg-white",
    "dark:border-[#333338] dark:bg-[#18181b]",
  );

  const selectStore = (storeId: ViewStoreId) => {
    if (!entry) return;
    setActiveStore(storeId);
    router.replace(viewStoreHref(entry.code, storeId), { scroll: false });
  };

  if (!entry) {
    return (
      <AppShell title="View store" description="">
        <div className={cn("app-view-store-shell", outer, "p-6 sm:p-10")}>
          <p className="max-w-lg text-sm leading-7 text-[#6b7280] dark:text-[#d4d4d8]">
            Neither COREPULSE (creatine) nor AURAFLOW (earbuds) ships{" "}
            <span className="font-mono text-[#111111] dark:text-[#fafafa]">{code}</span> in the
            live demo themes.
          </p>
          <button
            type="button"
            onClick={() => router.back()}
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#e5e7eb] bg-white px-4 py-2 text-sm font-semibold text-[#111111] shadow-sm transition hover:border-[#111111] dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:text-[#fafafa] dark:hover:border-[#c4f542]/40"
          >
            <ArrowLeft className="h-4 w-4" {...lucideDefaults} />
            {toHeadingCase("Go back")}
          </button>
        </div>
      </AppShell>
    );
  }

  const active =
    entry.links.find((l) => l.storeId === activeStore) ?? entry.links[0];
  const iframeSrc = active ? embedSrcForLink(active) : "";
  const storeMeta = LIVE_STORES[active.storeId];
  const groupLabel = point ? (GROUP_LABELS[point.group] ?? point.group) : undefined;

  return (
    <AppShell title="View store" description="">
      <div className="app-view-store-shell pb-6">
        <div className={outer}>
          <div
            className="h-1.5 w-full bg-gradient-to-r from-[#c4f542] via-[#d9f99d] to-[#111111]/5 dark:via-[#c4f542]/40 dark:to-transparent"
            aria-hidden
          />

          <div className="grid lg:grid-cols-[minmax(18rem,23rem)_1fr] lg:items-stretch">
            <aside className="relative border-b border-[#e5e7eb] bg-gradient-to-b from-[#fafaf9] to-[#f3f4f1] p-5 dark:border-[#333338] dark:bg-[#141416] dark:bg-none sm:p-6 lg:border-b-0 lg:border-r lg:py-7">
              <div
                className="pointer-events-none absolute inset-y-4 left-0 w-1 rounded-r-full bg-gradient-to-b from-[#c4f542] to-[#111111]/10 dark:to-[#c4f542]/20 lg:inset-y-6"
                aria-hidden
              />

              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex items-center gap-2 rounded-full border border-transparent px-1 py-0.5 text-[12px] font-semibold text-[#6b7280] transition hover:border-[#e5e7eb] hover:bg-white hover:text-[#111111] dark:text-[#d4d4d8] dark:hover:border-[#3f3f46] dark:hover:bg-[#1c1c1f] dark:hover:text-[#fafafa]"
              >
                <ArrowLeft className="h-3.5 w-3.5" {...lucideDefaults} />
                {toHeadingCase("Back")}
              </button>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dfe3d6] bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#505b3b] shadow-sm dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.1)] dark:text-[#d9f99d] dark:shadow-none">
                  <Sparkles className="h-3.5 w-3.5 text-[#637a1c] dark:text-[#c4f542]" {...lucideDefaults} />
                  Live reference
                </span>
                {point ? <ChecklistGroupBadge groupKey={point.group} /> : null}
              </div>

              <h1 className="mt-4 text-[1.35rem] font-semibold leading-snug tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-[1.65rem]">
                {toHeadingCase(entry.label)}
              </h1>
              {point ? (
                <p className="mt-2.5 text-[13px] leading-[1.65] text-[#6b7280] dark:text-[#d4d4d8]">
                  {point.description}
                </p>
              ) : null}

              <div className="mt-6 rounded-[10px] border border-[#e5e7eb] bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.04)] dark:border-[#333338] dark:bg-[#1c1c1f] dark:shadow-none">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b7280] dark:text-[#d4d4d8]">
                  <MapPin className="h-3.5 w-3.5 text-[#637a1c] dark:text-[#c4f542]" {...lucideDefaults} />
                  {toHeadingCase("On this store")}
                </p>
                <p className="mt-2.5 text-[13px] font-medium leading-relaxed text-[#111111] dark:text-[#fafafa]">
                  {active.where}
                </p>
                <p className="mt-2 rounded-lg bg-[#f4f5f3] px-2.5 py-2 font-mono text-[10px] leading-relaxed text-[#6b7280] dark:bg-[#141416] dark:text-[#a1a1aa]">
                  {active.path}
                  {active.hash ?? ""}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-[#dfe3d6] bg-white/60 px-3 py-2 text-[11px] text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#1c1c1f]/80 dark:text-[#a1a1aa]">
                <Layers className="h-3.5 w-3.5 shrink-0 text-[#9ca3af] dark:text-[#c4f542]" {...lucideDefaults} />
                <span className="font-mono text-[#111111]/80 dark:text-[#e4e4e7]">{entry.code}</span>
              </div>

              {entry.links.length > 1 ? (
                <div className="mt-6 lg:hidden">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b7280] dark:text-[#d4d4d8]">
                    {toHeadingCase("Demo store")}
                  </p>
                  <div className="mt-2 flex flex-col gap-2" role="presentation">
                    {entry.links.map((link) => {
                      const selected = link.storeId === active.storeId;
                      return (
                        <button
                          key={link.id}
                          type="button"
                          onClick={() => selectStore(link.storeId)}
                          className={cn(
                            "flex w-full items-center gap-2.5 rounded-[10px] border px-3 py-2.5 text-left text-sm font-semibold transition",
                            selected
                              ? "border-[#111111] bg-white text-[#111111] shadow-[0_8px_24px_rgba(17,17,17,0.06)] dark:border-[#c4f542] dark:bg-[#c4f542] dark:text-[#0a0a0a] dark:shadow-none"
                              : "border-[#e5e7eb] bg-white/70 text-[#6b7280] hover:border-[#c4f542]/60 hover:text-[#111111] dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:text-[#d4d4d8] dark:hover:border-[#c4f542]/40 dark:hover:text-[#fafafa]",
                          )}
                        >
                          <Store className="h-4 w-4 shrink-0" {...lucideDefaults} />
                          {link.storeName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                <Link
                  href={ROUTES.scanner}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-[#111111] px-4 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#252525] dark:bg-[#c4f542] dark:text-[#0a0a0a] dark:hover:bg-[#b8eb38]"
                >
                  <ScanLine className="h-4 w-4 text-[#c4f542] dark:text-[#0a0a0a]" {...lucideDefaults} />
                  {toHeadingCase("Scan your store")}
                </Link>
                <Link
                  href={ROUTES.history}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-[13px] font-semibold text-[#111111] shadow-sm transition hover:border-[#111111] dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:text-[#fafafa] dark:hover:border-[#c4f542]/40"
                >
                  {toHeadingCase("View history")}
                </Link>
              </div>

              <p className="mt-5 text-[11px] leading-relaxed text-[#9ca3af] dark:text-[#a1a1aa]">
                Preview scrolls to the checklist section automatically. Demos are read-only embeds
                — not your scanned store.
              </p>
            </aside>

            <div className="flex min-h-0 min-w-0 flex-col bg-white dark:bg-[#18181b]">
              <PreviewChrome
                entry={entry}
                active={active}
                groupLabel={groupLabel}
                links={entry.links}
                onSelectStore={selectStore}
              />

              <div className="app-view-store-stage relative flex min-h-0 flex-1 flex-col p-3 dark:bg-[#141416] sm:p-4">
                <div className="app-view-store-frame overflow-hidden rounded-[10px] border border-white/80 bg-white dark:border-[#333338] dark:bg-[#0a0a0a]">
                  {iframeSrc ? (
                    <iframe
                      key={iframeSrc}
                      title={`${active.storeName} — ${entry.label}`}
                      src={iframeSrc}
                      className="min-h-[min(68vh,800px)] w-full bg-white sm:min-h-[min(72vh,860px)]"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e7eb] bg-[#fafaf9] px-4 py-3.5 dark:border-[#333338] dark:bg-[#141416] sm:px-5">
                <p className="text-[11px] font-medium text-[#6b7280] dark:text-[#d4d4d8]">
                  <span className="text-[#111111] dark:text-[#fafafa]">{storeMeta.name}</span>
                  {groupLabel ? ` · ${groupLabel}` : ""}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[#9ca3af] dark:text-[#a1a1aa]">
                  SignalCart reference theme
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
