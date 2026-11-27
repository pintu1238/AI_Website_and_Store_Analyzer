# Frontend — SignalCart / Shopify Store Analyzer

**Next.js 16** App Router UI for marketing, authentication, the signed-in product (`/dashboard`, audits, scanner), view-store demos, and the admin console.

**Full stack setup (Redis, API, worker, env):** start with the [root `README.md`](../README.md).

---

## Stack

| Piece | Package / path |
|-------|----------------|
| Framework | Next.js 16, React 19 |
| Styling | Tailwind CSS 4 — `src/app/globals.css` |
| Icons | `lucide-react` |
| API client | `src/api/*` → `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`) |
| Routes | `src/app/(marketing)`, `(app)`, `(admin)`, auth pages |

---

## Install (first time)

From repo root:

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\frontend
npm install
```

Optional `frontend/.env.local`:

```text
NEXT_PUBLIC_API_URL=http://localhost:8000
```

The backend must be running (`backend/run.py`) for login, audits, and dashboard data.

---

## Run (development)

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\frontend
npm run dev
```

- **URL:** http://localhost:3000  
- Script uses **`next dev --webpack`** (see `package.json`) for stable Tailwind/global CSS in dev.

**Requires:** Redis + FastAPI + **Celery worker** for audits to finish (see root README).

If you see “Another next dev server is already running”, use the existing tab or stop the old PID and restart.

---

## Other npm scripts

```powershell
npm run build    # production build
npm run start    # serve production build
npm run lint     # ESLint
npm run assert:view-store   # view-store template coverage check
```

---

## Route map (main URLs)

| Area | Routes |
|------|--------|
| Marketing | `/`, `/tools`, `/tools/search-visibility`, `/compare`, `/about`, `/contact` |
| Auth | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback` |
| App | `/dashboard`, `/scanner`, `/websites`, `/history`, `/profile` |
| Audits | `/audits/{id}`, `.../categories/{group}`, `.../progress`, `.../pages` |
| View store | `/view-store/{code}` |
| Admin | `/admin`, `/admin/users`, `/admin/audits`, … |
| Dev / preview | `/dev/templates`, `/dev-preview/all-templates` |

Protected routes: `src/constants/routes.ts` → `PROTECTED_ROUTE_PREFIXES`.

---

## How the frontend talks to the backend

1. User logs in → JWT access + refresh tokens stored client-side (`AuthContext`).
2. `src/api/client.ts` attaches the bearer token to API calls.
3. Starting an audit calls `POST /websites/{id}/audits` (or scanner flow) → worker runs on backend.
4. Progress UI polls audit status → `/audits/{id}` and progress routes.
5. Category pages load `GET /audits/{id}/categories/{category}` for checklist + findings.

Marketing **tool landing pages** (`/tools/*`) are static/educational; they do not run Celery jobs.

---

## Audit UI (key files)

| Feature | Path |
|---------|------|
| 9-group overview | `src/app/(app)/audits/[id]/AuditOverviewClient.tsx` |
| Category report | `.../categories/[category]/CategoryReportClient.tsx` |
| Live progress | `.../progress/AuditProgressClient.tsx` |
| Checklist | `src/components/audit/ChecklistPanel.tsx` |
| Example mocks | `src/data/exampleTemplates/`, `ExampleButton` |

Checklist data mirrors backend: `src/constants/shopifyChecklist.ts`.

---

## Tests

```powershell
node --test scripts/google-continue.test.mjs
```

Auth backend tests: see [`../docs/AUTH_RUNBOOK.md`](../docs/AUTH_RUNBOOK.md).

---

## Agent file

`AGENTS.md` contains Next.js agent-tooling rules (do not strip the fenced block if `next dev` recreates it).

---

## Related docs

- [`../docs/SHOPIFY_STORE_ANALYZER.md`](../docs/SHOPIFY_STORE_ANALYZER.md) — API and scoring  
- [`../docs/README.md`](../docs/README.md) — documentation index