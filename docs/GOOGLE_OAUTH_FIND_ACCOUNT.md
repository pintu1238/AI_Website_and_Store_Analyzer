# Which Google account hosts the OAuth client?

Your `backend/.env` Client ID looks like:

```text
531478323381-xxxxxxxx.apps.googleusercontent.com
```

The number before the hyphen is the **GCP project number** (`531478323381`).

SMTP is configured for the **code-crafters** org (`development@code-crafters.solutions`), so the OAuth client was likely created under a Google account in that organization (or another account you used for an earlier HRMS / side project).

---

## Step 1 — Open the credentials page (try each account)

Sign in with each suspect Google account and open:

<https://console.cloud.google.com/apis/credentials?project=531478323381>

| Result | Meaning |
|--------|---------|
| Credentials page loads | Correct account |
| Access denied or wrong project | Sign out and try the next account |

---

## Step 2 — Suggested account order

1. `development@code-crafters.solutions` (same org as SMTP — most likely)
2. Your work Gmail used for company apps / HRMS
3. Personal Gmail if you created Google Cloud projects there before
4. **CODEX ACCESS** or other empty accounts — no project there means **no client** (new project may need billing)

---

## Step 3 — After you find the right account (~2 minutes)

1. **APIs & Services** → **Credentials** → OAuth 2.0 Client IDs → your Web client → **Edit**
2. **Authorized redirect URIs** → add:

   ```text
   http://localhost:8000/auth/google/callback
   ```

3. **Authorized JavaScript origins** → add:

   ```text
   http://localhost:3000
   ```

4. **Save** → restart the backend → test **Continue with Google** on `/login`

Do **not** change `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in `.env` unless you create a new client.

Production: add your live API callback and frontend origin, then update `GOOGLE_REDIRECT_URI`, `FRONTEND_ORIGIN`, and `SMTP_FROM`.

---

## If no account can open the project

- Ask your org admin for **Editor** access to GCP project number **531478323381**
- Or create a **new** OAuth client (new GCP project) and update `.env` — see [`AUTH_RUNBOOK.md`](AUTH_RUNBOOK.md)

**Google sign-in is free** for development; you only need the redirect URI in Cloud Console.