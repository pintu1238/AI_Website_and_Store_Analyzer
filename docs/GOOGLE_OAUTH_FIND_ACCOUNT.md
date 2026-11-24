# Kaunse Google account se OAuth client open karein?

Tumhari `.env` me Client ID:

```text
531478323381-b3rjreiaqto897gadhhd9ir9f9mjk065.apps.googleusercontent.com
```

**Project number = `531478323381`** (client ID ke pehle wala hissa).

SMTP bhi **code-crafters** org ka hai: `development@code-crafters.solutions` — isliye OAuth client **zyada tar isi org ke kisi Google account** pe banaya hoga (HRMS / purane project se).

---

## Step 1 — Ye link kholo (har account try karo)

Har suspect Gmail se login karke ye URL ek baar open karo:

<https://console.cloud.google.com/apis/credentials?project=531478323381>

| Result | Matlab |
|--------|--------|
| **Credentials page dikhe** | Sahi account mil gaya |
| Sign-in / access denied | Galat account — logout karke agla try karo |

---

## Step 2 — Kis order me accounts try karein

1. `development@code-crafters.solutions` (SMTP / dev mail — sabse likely)
2. Apna work Gmail jisse HRMS / company apps chalate ho
3. `pintu@...` / personal jahan pehle Google Cloud use kiya ho
4. **CODEX ACCESS** wala account — ispe abhi **koi project nahi**, isliye yahan client **nahi** milega (naya project = billing/card)

---

## Step 3 — Sahi account milne ke baad (2 min, free)

1. **OAuth 2.0 Client IDs** → Web client (`531478323381-...`) → Edit
2. **Authorized redirect URIs** → add:

   ```text
   http://localhost:8000/auth/google/callback
   ```

3. **Authorized JavaScript origins** → add:

   ```text
   http://localhost:3000
   ```

4. **Save** → backend restart → `/login` → **Continue with Google**

`.env` me Client ID/Secret **change mat karo** jab tak naya client na banao.

---

## Agar kisi bhi account se project nahi khulta

- Org admin se poocho: “GCP project number **531478323381** ka OAuth editor access”
- Ya naya OAuth (CODEX account + card) — see `docs/AUTH_RUNBOOK.md`

**Sign in with Google = free**; sirf Console me redirect URI add karna zaroori hai.