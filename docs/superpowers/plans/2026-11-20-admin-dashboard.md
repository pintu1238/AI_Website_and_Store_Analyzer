# Admin Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a separate **platform Admin dashboard** (`/admin`) for Analyzer ops — not the customer SaaS dashboard — so staff can manage users, audits, usage, and system health.

**Architecture:** Keep customer app under `(app)/…`. Add a new route group `(admin)/admin/…` with its own shell, JWT role gate (`user.role === "admin"`), and admin-only API prefix `/admin/*`. Reuse existing User/Audit/Website models; add `role` + admin audit log. No Retool; first-party Next.js UI matching current Analyzer design tokens.

**Tech Stack:** Next.js (frontend), FastAPI (backend), existing Postgres/Supabase, JWT auth, current AppShell patterns adapted for AdminShell.

**Spec:** Research synthesis below (Semrush / SE Ranking / SerpScale / Sitebulb / Lucky Orange–style ops + generic SaaS operator console).

## Research: what similar products put in “admin / ops”

| Product type | Examples studied | Common admin/ops patterns |
|---|---|---|
| SEO / audit SaaS | Semrush, SE Ranking, SerpScale, AlmaSEO | Platform overview KPIs, multi-account/projects, crawl/audit health, usage limits, team roles |
| Site crawlers | Sitebulb Cloud, Screaming Frog (enterprise) | Crawl queue/status, project portfolio, scheduled jobs, export/monitoring |
| CRO / behavior | Lucky Orange, Shopify app analytics guidelines | KPI cards, funnel/drop-off, recent activity, alerts |
| Generic SaaS ops | Industry admin-panel guidance | User lookup, subscription/usage, impersonation (read-only), feature flags, **immutable audit log** |

**Takeaway for Analyzer:** Admin is **not** a second customer CRO dashboard. It is an **operator console**: users + their stores/scans + platform health + safe support actions.

## Global Constraints

- Customer dashboard (`/dashboard`, scanner, history) stays unchanged in behavior.
- Admin routes never share customer nav; separate `AdminShell`.
- Only `role=admin` users can hit `/admin` UI and `/admin/*` APIs.
- Destructive actions need confirm + audit log entry.
- Phase 1 has **no** Stripe billing UI (hooks only / placeholders) unless billing already exists.
- Match existing frontend visual language (no purple-default AI theme; use current lime/black tokens).

## File map (Phase 1)

| Area | Files |
|---|---|
| Auth model | `backend/src/modules/auth/models.py` — add `role` |
| Admin API | `backend/src/modules/admin/` — router, schemas, service |
| Frontend routes | `frontend/src/app/(admin)/admin/...` |
| Shell | `frontend/src/components/admin/AdminShell.tsx` |
| Gate | admin layout + `requireAdmin` dependency |

---

### Task 1: Auth role + admin gate

**Files:**
- Modify: `backend/src/modules/auth/models.py`
- Modify: `backend/src/modules/auth/dependencies.py`
- Add migration / SQL note for `users.role` default `'user'`
- Modify: seed or `.env` note for promoting first admin email

- [ ] Add `role: Mapped[str]` on User (`user` | `admin`), default `user`
- [ ] Add `require_admin` Depends that 403s non-admins
- [ ] Document how to set first admin (`UPDATE users SET role='admin' WHERE email=...`)
- [ ] Verify: non-admin token → `/admin/health` style endpoint returns 403

### Task 2: Admin API — overview + users + audits

**Files:**
- Create: `backend/src/modules/admin/router.py`, `service.py`, `schemas.py`
- Modify: `backend/src/main.py` — include admin router

- [ ] `GET /admin/overview` → totals: users, websites, audits (today/7d), failed audits, avg score
- [ ] `GET /admin/users` → search/paginate (email, created_at, audit_count)
- [ ] `GET /admin/users/{id}` → profile + websites + recent audits
- [ ] `GET /admin/audits` → filter status/date, join domain
- [ ] `POST /admin/users/{id}/disable` (or `is_active=false`) + audit log
- [ ] Verify with curl + admin JWT

### Task 3: Admin audit log table

**Files:**
- Create: `backend/src/modules/admin/models.py` (`AdminActionLog`)
- Migration SQL for `admin_action_logs`

- [ ] Log: actor_id, action, target_type, target_id, meta JSON, created_at
- [ ] Write log on disable/enable user and any future plan override
- [ ] `GET /admin/logs` paginated
- [ ] Verify log row after a disable action

### Task 4: Admin frontend shell + overview

**Files:**
- Create: `frontend/src/app/(admin)/layout.tsx` (`instant = false`)
- Create: `frontend/src/app/(admin)/admin/page.tsx`
- Create: `frontend/src/components/admin/AdminShell.tsx`
- Create: `frontend/src/api/admin.ts`

- [ ] AdminShell nav: Overview, Users, Audits, System, Logs
- [ ] Overview page: 4–6 KPI cards + recent failed audits list
- [ ] Redirect non-admin to `/dashboard`
- [ ] Verify page loads for admin only

### Task 5: Users + Audits admin pages

**Files:**
- Create: `frontend/src/app/(admin)/admin/users/page.tsx`
- Create: `frontend/src/app/(admin)/admin/users/[id]/page.tsx`
- Create: `frontend/src/app/(admin)/admin/audits/page.tsx`

- [ ] Users table: search, status, audits count, open detail
- [ ] User detail: websites, last login/created, recent scans, Disable button + confirm
- [ ] Audits table: status chips, domain, score, opened link to existing report (read-only)
- [ ] Verify end-to-end with seeded admin

### Task 6: System health page (read-only)

**Files:**
- Create: `frontend/src/app/(admin)/admin/system/page.tsx`
- Extend: `GET /admin/system` → redis, db, ollama, crawl settings snapshot

- [ ] Show DB ok, Redis ok, Ollama enabled/skipped, crawl limits from settings
- [ ] No secret values (mask DATABASE_URL / JWT)
- [ ] Verify page renders without leaking secrets

---

## Phase 1 out of scope (later)

- Stripe billing / MRR charts
- Impersonate user (read-only banner) — Phase 2
- Feature flags UI
- Support tickets
- White-label / agency multi-tenant admin
- Bulk email campaigns

## Phase 1 screen list (final)

1. **Overview** — KPIs + alerts  
2. **Users** — list + detail + disable  
3. **Audits** — all platform scans  
4. **System** — health/config  
5. **Logs** — admin actions  

## Success criteria

- Customer dashboard untouched for normal users  
- Admin cannot be reached without `role=admin`  
- One admin can find a user by email and see their stores/scans in &lt;10s  
- Every disable action appears in Logs  
