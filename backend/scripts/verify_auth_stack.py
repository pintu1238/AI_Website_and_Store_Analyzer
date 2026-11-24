"""One-shot auth verification checklist for local dev. Run from backend/ with PYTHONPATH=src."""
from __future__ import annotations

import hashlib
import secrets
import sys
import uuid
from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from config.settings import get_settings
from db.session import session_scope
from main import app
from modules.auth.models import PasswordResetToken, User

client = TestClient(app)
settings = get_settings()
results: list[tuple[str, bool, str]] = []


def record(name: str, ok: bool, detail: str = "") -> None:
    results.append((name, ok, detail))


def check_settings() -> None:
    ok = all(
        [
            bool(settings.google_client_id),
            bool(settings.google_client_secret),
            bool(settings.google_redirect_uri),
            bool(settings.smtp_host),
            bool(settings.smtp_user),
            bool(settings.smtp_from),
            settings.frontend_origin == "http://localhost:3000",
        ]
    )
    record("1. Env: Google + SMTP + FRONTEND_ORIGIN", ok, f"origin={settings.frontend_origin}")


def check_register_login() -> None:
    email = f"verify+{uuid.uuid4().hex[:10]}@example.com"
    password = "VerifyPass99"
    r = client.post(
        "/auth/register",
        json={"full_name": "Verify User", "email": email, "password": password},
    )
    record("2. Email sign-up (register)", r.status_code == 201, f"HTTP {r.status_code}")
    if r.status_code != 201:
        return None
    data = r.json()
    access = data["access_token"]
    refresh = data["refresh_token"]
    me = client.get("/auth/me", headers={"Authorization": f"Bearer {access}"})
    record("3. Session /auth/me after register", me.status_code == 200 and me.json()["email"] == email, me.text[:80])
    client.post("/auth/logout", json={"refresh_token": refresh})
    login = client.post("/auth/login", json={"email": email, "password": password})
    record("4. Email sign-in (login)", login.status_code == 200, f"HTTP {login.status_code}")
    return email, password, login.json() if login.status_code == 200 else None


def check_forgot_reset(email: str, password: str) -> None:
    fg = client.post("/auth/forgot-password", json={"email": email})
    record("5. Forgot password (API generic 200)", fg.status_code == 200, fg.json().get("message", fg.text)[:60])
    raw = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw.encode()).hexdigest()
    user_id = None
    with session_scope() as db:
        user = db.query(User).filter(User.email == email.lower()).one()
        user_id = user.id
        db.add(
            PasswordResetToken(
                user_id=user.id,
                token_hash=token_hash,
                expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
            )
        )
    rs = client.post("/auth/reset-password", json={"token": raw, "new_password": "ResetPass88"})
    record("6. Reset password with valid token", rs.status_code == 200, rs.text[:80])
    bad = client.post("/auth/reset-password", json={"token": "bad-token", "new_password": "ResetPass88"})
    record("7. Reset rejects invalid token", bad.status_code == 400, f"HTTP {bad.status_code}")
    login = client.post("/auth/login", json={"email": email, "password": "ResetPass88"})
    record("8. Login with new password after reset", login.status_code == 200, f"HTTP {login.status_code}")
    if login.status_code == 200:
        session = login.json()
        ch = client.post(
            "/auth/change-password",
            headers={"Authorization": f"Bearer {session['access_token']}"},
            json={
                "current_password": "ResetPass88",
                "new_password": "ChangePass77",
                "refresh_token": session["refresh_token"],
            },
        )
        record("9. Change password (profile API)", ch.status_code == 200, ch.text[:80])
        login2 = client.post("/auth/login", json={"email": email, "password": "ChangePass77"})
        record("10. Login after change password", login2.status_code == 200, f"HTTP {login2.status_code}")
    with session_scope() as db:
        user = db.query(User).filter(User.id == user_id).one_or_none()
        if user:
            db.query(PasswordResetToken).filter(PasswordResetToken.user_id == user.id).delete()
            db.delete(user)


def check_google_start() -> None:
    r = client.get("/auth/google", follow_redirects=False)
    loc = r.headers.get("location", "")
    ok = (
        r.status_code == 302
        and "accounts.google.com" in loc
        and "client_id=" in loc
        and "openid" in loc
    )
    record("11. Continue with Google (GET /auth/google → Google)", ok, f"HTTP {r.status_code} loc={loc[:70]}...")
    r2 = client.get("/auth/google/callback?code=x&state=wrong", follow_redirects=False)
    record("12. Google callback bad state → 400", r2.status_code == 400, f"HTTP {r2.status_code}")


def check_google_only_login() -> None:
    email = f"googleonly+{uuid.uuid4().hex[:8]}@example.com"
    with session_scope() as db:
        user = User(
            email=email,
            full_name="G Only",
            password_hash=None,
            auth_provider="google",
            google_id=f"g-{uuid.uuid4().hex}",
            is_active=True,
            is_verified=True,
        )
        db.add(user)
        db.flush()
        lg = client.post("/auth/login", json={"email": email, "password": "anything123"})
        record("13. Google-only user email login blocked (401)", lg.status_code == 401, lg.text[:60])
        db.delete(user)


def check_cors() -> None:
    r = client.options(
        "/auth/login",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
        },
    )
    acao = r.headers.get("access-control-allow-origin", "")
    record("14. CORS allows localhost:3000", acao == "http://localhost:3000" or r.status_code in (200, 204), acao or str(r.status_code))


def main() -> int:
    check_settings()
    reg = check_register_login()
    if reg and reg[2] is not None:
        check_forgot_reset(reg[0], reg[1])
    check_google_start()
    check_google_only_login()
    check_cors()
    print("\n=== AUTH VERIFICATION (API) ===\n")
    passed = 0
    for name, ok, detail in results:
        mark = "PASS" if ok else "FAIL"
        if ok:
            passed += 1
        line = f"[{mark}] {name}"
        if detail:
            line += f" — {detail}"
        print(line)
    print(f"\n{passed}/{len(results)} passed")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())