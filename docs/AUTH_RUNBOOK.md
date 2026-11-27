# Auth runbook (email + Google)

**Branch:** `master` (auth ships on the main line)  
**Local API:** `http://localhost:8000` · **Local app:** `http://localhost:3000`

## Google Cloud Console (required for Google sign-in)

OAuth 2.0 Web client → **Authorized redirect URIs**:

- `http://localhost:8000/auth/google/callback`

**Authorized JavaScript origins:**

- `http://localhost:3000`

Production: add your live API callback and frontend origin, then set `GOOGLE_REDIRECT_URI`, `FRONTEND_ORIGIN`, and `SMTP_FROM` in `backend/.env`.

## Backend env (`backend/.env`)

```text
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:8000/auth/google/callback
FRONTEND_ORIGIN=http://localhost:3000

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_PASS=
SMTP_FROM=AI Website Analyzer <your-sender@domain>
```

Never commit real secrets. Use `.env.example` placeholders for teammates.

## Pages

| Flow | URL |
|---|---|
| Continue with Google | `/login`, `/signup` |
| Email sign-in / sign-up | same |
| Forgot password | `/forgot-password` |
| Reset from email link | `/reset-password?token=...` |
| Change / set password (signed in) | `/profile` → Security & session |
| Google token handoff | `/auth/callback` (redirect from API) |

## Automated checks

From repo root:

```powershell
cd backend
$env:PYTHONPATH = "src"
..\.venv\Scripts\python.exe -m unittest tests.test_auth_edge_cases tests.test_google_oauth -v

cd ..\frontend
node --test scripts/google-continue.test.mjs
```

Expected: **21** backend tests OK, **11** frontend tests OK.

## Manual smoke checklist

Run with API + frontend dev servers (see `project_run_command.txt`).

1. **Sign up (email)** — `/signup` → dashboard; logout.
2. **Forgot → reset** — forgot email → inbox link → new password → login works.
3. **Change password** — `/profile` → Security; change password; old password fails, new works.
4. **Continue with Google (new)** — signup/login Google button → consent → lands on dashboard (requires Console redirect URI).
5. **Continue with Google (existing)** — second login via Google.
6. **Link account** — existing email/password user → Continue with Google with same email → `auth_provider` becomes `both`.
7. **Logout / refresh** — logout; login again; hard refresh on dashboard still authenticated until refresh expires.

## Known limits (MVP)

- OAuth `state` is in-memory per API process (multi-worker / restart drops in-flight Google logins).
- Tokens arrive in query string on `/auth/callback` briefly (stripped client-side after save).
- Forgot-password rate limit is in-memory per process.
- Password reset email may be accepted by SMTP before inbox delivery; check spam.
- Access tokens stay valid until expiry after password change; other **refresh** sessions are revoked.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `redirect_uri_mismatch` on Google | Add `http://localhost:8000/auth/google/callback` in Console |
| Forgot email not received | Check `SMTP_*` in `.env`; run `backend/scripts/send_test_email.py` |
| Google-only user cannot use email login | Expected — use Continue with Google or set password on Profile |
| 429 on forgot password | Wait for rate-limit window or restart API (dev) |