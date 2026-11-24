# Auth: Google + Password Reset Implementation Plan (10 Days)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship **Continue with Google** on Login + Signup, plus **Forgot → Reset password** (email) and **Change password** on Profile — using existing JWT session model and the user’s Google OAuth + Gmail SMTP credentials.

**Architecture:** Keep custom FastAPI JWT auth (no NextAuth / no Supabase Auth). Google uses Authorization Code flow: frontend hits backend `/auth/google` → Google → `/auth/google/callback` → issue same access/refresh tokens → redirect frontend with tokens (or set cookies if already used). Password reset uses SMTP + one-time DB tokens. Change password requires current password when `auth_provider` includes password.

**Tech Stack:** FastAPI, SQLAlchemy/Alembic, Postgres (Supabase), Next.js App Router, existing `AuthContext` / JWT storage, Gmail SMTP (`smtp.gmail.com:465`), Google OAuth Web Client.

**Spec:** UI layout locked below (Login / Signup / Forgot / Reset / Profile).

## UI layout (where each control lives)

| Feature | Route | UI |
|---|---|---|
| Continue with Google (sign-in) | `/login` | Button above or below email form, with `or` divider |
| Continue with Google (sign-up) | `/signup` | Same button + same backend start URL |
| Forgot password link | `/login` | Existing “Forgot password?” → `/forgot-password` |
| Request reset email | `/forgot-password` | Email form → `POST /auth/forgot-password` (replace stub) |
| Set new password from email | `/reset-password?token=...` | **New page** — new + confirm password |
| Change password (logged in) | `/profile` | Security section — old + new password form |
| Google-only note | `/profile` | If no password: show “Signed in with Google” + optional Set password |

**Button copy rule:** Use one label everywhere — **Continue with Google**. Do not ship three separate Google buttons with different backends.

## Global Constraints

- Do not replace existing email/password register + login.
- Reuse `create_user_session` / `applyAuthResponse` patterns — Google users get the same JWT shape.
- `password_hash` must become nullable for Google-only users.
- Same email already registered with password: **link Google** (`google_id` set) on successful Google login (do not create duplicate user).
- Google-only user calling forgot-password: return generic success message publicly; do not send a useless reset (or send email saying “use Google”). Prefer: store no reset token; UI after “sent” stays generic.
- Never commit real secrets. Put values only in `backend/.env` (already gitignored).
- Match existing lime/black auth UI; no purple OAuth kit theme.
- Rate-limit forgot-password and Google start endpoints.
- Frontend origin for redirects: `FRONTEND_ORIGIN` (`http://localhost:3000` local).

## Credentials (already available — wire into `.env`)

```text
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:8000/auth/google/callback

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM=AI Website Analyzer <development@code-crafters.solutions>
```

Google Cloud Console must include:
- Origin: `http://localhost:3000`
- Redirect: `http://localhost:8000/auth/google/callback`

## File map

| Area | Files |
|---|---|
| Settings / env | `backend/.env`, `backend/.env.example`, `backend/src/config/settings.py` |
| User model | `backend/src/modules/auth/models.py` + Alembic migration |
| Reset tokens | `backend/src/modules/auth/models.py` (`PasswordResetToken`) |
| Email | `backend/src/utils/email.py` (new) |
| Auth API | `backend/src/modules/auth/router.py`, `service.py`, `schemas.py` |
| Google OAuth helper | `backend/src/modules/auth/google_oauth.py` (new) |
| Frontend API | `frontend/src/api/auth.ts` |
| Auth context | `frontend/src/context/AuthContext.tsx` |
| Routes | `frontend/src/constants/routes.ts` — add `resetPassword` |
| Login UI | `frontend/src/app/login/LoginPageClient.tsx` |
| Signup UI | `frontend/src/app/signup/SignupPageClient.tsx` |
| Forgot UI | `frontend/src/app/forgot-password/page.tsx` |
| Reset UI | `frontend/src/app/reset-password/page.tsx` (new) |
| Profile security | `frontend/src/app/(app)/profile/ProfilePageClient.tsx` |
| Shared Google button | `frontend/src/components/auth/ContinueWithGoogleButton.tsx` (new) |

---

## Day 1 — Config + product rules

**Deliverable:** Env + settings accept Google/SMTP; decisions documented in this plan (no feature UI yet).

**Files:**
- Modify: `backend/.env`, `backend/.env.example`, `backend/src/config/settings.py`

- [ ] Add settings fields: `google_client_id`, `google_client_secret`, `google_redirect_uri`, `smtp_host`, `smtp_port`, `smtp_secure`, `smtp_user`, `smtp_pass`, `smtp_from` (optional strings so app still boots without them in CI)
- [ ] Paste credentials into local `.env` only (no space after `=`)
- [ ] Confirm Google Console redirect URI matches `GOOGLE_REDIRECT_URI`
- [ ] Confirm `FRONTEND_ORIGIN=http://localhost:3000`
- [ ] Verify: `get_settings()` loads new keys without breaking API boot

**Done when:** API starts; settings expose Google + SMTP values.

---

## Day 2 — DB schema for Google + reset tokens

**Deliverable:** Migration applied; models ready.

**Files:**
- Modify: `backend/src/modules/auth/models.py`
- Create: Alembic revision under `backend/migrations/versions/`

**User columns:**
- `google_id: str | None` — unique, nullable
- `auth_provider: str` — `password` | `google` | `both` (default `password`)
- `password_hash` — change to **nullable**
- optional: `avatar_url: str | None`

**New table `password_reset_tokens`:**
- `id`, `user_id` FK, `token_hash` (unique), `expires_at`, `used_at` nullable, `created_at`

- [ ] Write + run Alembic migration
- [ ] Update User model mappings
- [ ] Add `PasswordResetToken` model
- [ ] Verify: existing email/password login still works after migration

**Done when:** Migration on Supabase succeeds; login regression OK.

---

## Day 3 — SMTP email utility

**Deliverable:** Backend can send a real email via Gmail SMTP.

**Files:**
- Create: `backend/src/utils/email.py`
- Optional script: `backend/scripts/send_test_email.py`

- [ ] Implement `send_email(to, subject, html_body, text_body)` using `smtplib` + SSL on port 465
- [ ] Read host/port/user/pass/from from settings
- [ ] Raise clear error if SMTP not configured
- [ ] Send one test email to your inbox
- [ ] Draft HTML templates as plain functions: `password_reset_email(reset_url)`, `password_changed_notice()`

**Done when:** Real inbox receives test message from `SMTP_FROM`.

---

## Day 4 — Forgot + Reset password APIs

**Deliverable:** Backend password-reset flow complete.

**Files:**
- Modify: `backend/src/modules/auth/schemas.py`, `service.py`, `router.py`

**Endpoints:**
- `POST /auth/forgot-password` body `{ email }` → always `200` generic message; if password-capable user exists, create token (raw token only in email), store hash, send link `{FRONTEND_ORIGIN}/reset-password?token=...` (expiry 1 hour)
- `POST /auth/reset-password` body `{ token, new_password }` → validate strength, set `password_hash`, mark token used, optionally set `auth_provider` to `both` if was `google`

- [ ] Token: `secrets.token_urlsafe(32)`; store SHA-256 hash only
- [ ] Invalidate previous unused tokens for that user on new request
- [ ] Rate limit by IP/email (reuse existing rate-limit middleware pattern if present)
- [ ] Google-only (`auth_provider=google` and no password): do not create token; still return generic 200
- [ ] Verify with curl + real email link token

**Done when:** Email link token resets password; old password fails login; new works.

---

## Day 5 — Forgot + Reset frontend

**Deliverable:** UI layout pages 3–4 live.

**Files:**
- Modify: `frontend/src/constants/routes.ts` — `resetPassword: "/reset-password"`
- Modify: `frontend/src/api/auth.ts` — `forgotPassword`, `resetPassword`
- Modify: `frontend/src/app/forgot-password/page.tsx` — call API (remove stub timeout)
- Create: `frontend/src/app/reset-password/page.tsx` (+ client component if needed)

- [ ] Forgot page: loading / success / network error; keep generic success copy
- [ ] Reset page: read `token` from query; new + confirm password; validate match client-side
- [ ] On success → redirect `/login` with toast/message “Password updated”
- [ ] Invalid/expired token → clear error + link back to forgot
- [ ] Manual QA: login → forgot link → email → reset → login

**Done when:** Full email reset path works in browser end-to-end.

---

## Day 6 — Change password (Profile)

**Deliverable:** Layout page 5 — logged-in change password.

**Files:**
- Modify: `backend/.../schemas.py`, `service.py`, `router.py`
- Modify: `frontend/src/api/auth.ts`
- Modify: `frontend/src/app/(app)/profile/ProfilePageClient.tsx` (Security & session section)

**Endpoint:**
- `POST /auth/change-password` (auth required) `{ current_password, new_password }`
  - If user has `password_hash`: verify current, set new
  - If Google-only with no password: allow **set password** with `current_password` omitted/empty only via separate `POST /auth/set-password` `{ new_password }` OR same endpoint with nullable current — pick one and document in schemas

- [ ] Profile Security section: replace “only Reset password link” with inline Change password form + keep Forgot link as secondary
- [ ] Google-only: show “Signed in with Google” + Set password form
- [ ] On success: success message; optional force re-login
- [ ] Verify: wrong current password → 400; correct → login with new password works

**Done when:** Profile can change/set password without email.

---

## Day 7 — Google OAuth backend

**Deliverable:** Server-side Google start + callback issues JWT.

**Files:**
- Create: `backend/src/modules/auth/google_oauth.py`
- Modify: `router.py`, `service.py`, `schemas.py`

**Endpoints:**
- `GET /auth/google` → redirect to Google authorize URL (`client_id`, `redirect_uri`, `scope=openid email profile`, `state` CSRF stored in signed cookie or Redis/memory with short TTL)
- `GET /auth/google/callback?code&state` →
  1. Validate state
  2. Exchange code for tokens
  3. Fetch userinfo (email, sub, name, picture)
  4. Find by `google_id` or by email
  5. Create user if new (`auth_provider=google`, `password_hash=null`)
  6. If email exists with password → set `google_id`, `auth_provider=both`
  7. `create_user_session` → redirect to `{FRONTEND_ORIGIN}/auth/google/callback#...` or query with tokens (prefer same pattern as any existing magic redirect; if none, use `/login?google=1` + short-lived exchange code)

**Recommended frontend handoff (simple for this codebase):**
- Redirect to `FRONTEND_ORIGIN/auth/callback?access_token=...&refresh_token=...` then client stores via `applyAuthResponse` and clears query.

- [ ] Implement token exchange with `httpx`
- [ ] Do not log client secret or tokens
- [ ] Verify: hit `/auth/google` in browser → Google consent → lands with valid tokens; `/auth/me` works

**Done when:** New Google user row created; JWT session valid.

---

## Day 8 — Google OAuth frontend (Login + Signup layout)

**Deliverable:** **Continue with Google** on `/login` and `/signup`.

**Files:**
- Create: `frontend/src/components/auth/ContinueWithGoogleButton.tsx`
- Create: `frontend/src/app/auth/callback/page.tsx` (token handoff)
- Modify: `LoginPageClient.tsx`, `SignupPageClient.tsx`
- Modify: `AuthContext` / `auth.ts` if needed for `loginWithTokens`

- [ ] Button: full-width, Google “G” mark, label **Continue with Google**, `href` or click → `{API_URL}/auth/google`
- [ ] Place button **above** email form with divider text `or continue with email` (or below form with `or` — pick one and use on both pages)
- [ ] Callback page: read tokens → save session → redirect `next` query or `/dashboard`
- [ ] Preserve `?next=` from signup/login into Google `state` if feasible; else redirect dashboard
- [ ] QA matrix:
  - New Google user from Signup page
  - Returning Google user from Login page
  - Existing password user then Continue with Google → linked (`both`)
  - Email/password still works

**Done when:** Both auth pages show Google CTA; flows pass QA matrix.

---

## Day 9 — Edge cases + security hardening

**Deliverable:** Safe defaults for production-ish local use.

- [ ] Forgot-password rate limit (e.g. 5 / hour / email)
- [ ] Google state mismatch → 400
- [ ] Reset token reuse → reject
- [ ] Expired token → reject
- [ ] SMTP failure on forgot → log error; still return generic 200 to client
- [ ] Disable password login only if `password_hash` is null (clear 401 message)
- [ ] Profile hides Change password current-field for Google-only until set
- [ ] Add minimal API tests or scripted checklist in `docs/` / `backend/scripts/`
- [ ] Confirm CORS allows frontend origin for auth routes

**Done when:** Abuse/edge checklist checked off manually.

---

## Day 10 — Polish + handoff

**Deliverable:** Ship-ready auth UX + runbook.

- [ ] Loading / disabled states on Google button (prevent double click)
- [ ] Consistent error copy on Login / Signup / Forgot / Reset / Profile
- [ ] Update `project_run_command.txt` with Google Console URI notes + SMTP env keys
- [ ] Production checklist note: add prod origins/redirects; update `GOOGLE_REDIRECT_URI` + `FRONTEND_ORIGIN` + `SMTP_FROM`
- [ ] Smoke test script (human):
  1. Signup email/password
  2. Forgot → reset → login
  3. Profile change password
  4. Continue with Google (new)
  5. Continue with Google (existing)
  6. Logout / refresh token still OK
- [ ] Fix leftover bugs from smoke test

**Done when:** Smoke test passes; plan checkboxes for Days 1–10 complete.

---

## Out of scope (do not do in these 10 days)

- Email verification on register
- Magic link login
- Apple / GitHub OAuth
- 2FA / TOTP
- NextAuth migration
- Supabase Auth migration

---

## Suggested daily commit themes

1. `chore(auth): add google and smtp settings`
2. `feat(auth): nullable password, google_id, reset tokens`
3. `feat(auth): smtp email helper`
4. `feat(auth): forgot and reset password APIs`
5. `feat(auth): forgot and reset password UI`
6. `feat(auth): change password on profile`
7. `feat(auth): google oauth backend`
8. `feat(auth): continue with google on login and signup`
9. `fix(auth): rate limits and edge cases`
10. `docs(auth): runbook and polish`

---

## Execution order reminder

Days are sequential for a reason: **SMTP before forgot UI**, **DB before Google**, **Google backend before Continue with Google buttons**. Do not start Day 8 before Day 7 callback works in the browser.
