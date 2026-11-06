"""Day 9 auth edge cases. Run from backend/ with PYTHONPATH=src."""

from __future__ import annotations

import re
import unittest
from unittest.mock import patch
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy import delete, func, select

from config.settings import get_settings
from db.session import get_session_factory
from main import app
from middlewares.cors import _cors_origins
from modules.auth.forgot_rate_limit import clear_forgot_password_attempts
from modules.auth.models import PasswordResetToken, User, UserSession
from modules.auth.schemas import RegisterRequest
from modules.auth.service import register_user

PASSWORD = "RegisterPass1"
NEW_PASSWORD = "Newpass99"


def _purge(email: str) -> None:
    factory = get_session_factory()
    db = factory()
    try:
        users = list(db.scalars(select(User).where(User.email == email.lower())).all())
        for user in users:
            db.execute(delete(UserSession).where(UserSession.user_id == user.id))
            db.execute(
                delete(PasswordResetToken).where(PasswordResetToken.user_id == user.id)
            )
            db.execute(delete(User).where(User.id == user.id))
        db.commit()
    finally:
        db.close()


def _load(email: str) -> User | None:
    factory = get_session_factory()
    db = factory()
    try:
        return db.scalar(select(User).where(User.email == email.lower()))
    finally:
        db.close()


def _set_active(email: str, active: bool) -> None:
    factory = get_session_factory()
    db = factory()
    try:
        user = db.scalar(select(User).where(User.email == email.lower()))
        if user is None:
            raise AssertionError(f"missing user {email}")
        user.is_active = active
        db.commit()
    finally:
        db.close()


def _reset_token_count(email: str) -> int:
    factory = get_session_factory()
    db = factory()
    try:
        user = db.scalar(select(User).where(User.email == email.lower()))
        if user is None:
            return 0
        count = db.scalar(
            select(func.count())
            .select_from(PasswordResetToken)
            .where(PasswordResetToken.user_id == user.id)
        )
        return int(count or 0)
    finally:
        db.close()


def _active_session_count(email: str) -> int:
    factory = get_session_factory()
    db = factory()
    try:
        user = db.scalar(select(User).where(User.email == email.lower()))
        if user is None:
            return 0
        count = db.scalar(
            select(func.count())
            .select_from(UserSession)
            .where(
                UserSession.user_id == user.id,
                UserSession.revoked_at.is_(None),
            )
        )
        return int(count or 0)
    finally:
        db.close()


class AuthEdgeCaseTests(unittest.TestCase):
    def setUp(self) -> None:
        clear_forgot_password_attempts()
        self.client = TestClient(app)
        self.email = f"day9-edge-{uuid4().hex}@example.com"
        self.other_email = f"day9-other-{uuid4().hex}@example.com"
        _purge(self.email)
        _purge(self.other_email)

    def tearDown(self) -> None:
        clear_forgot_password_attempts()
        _purge(self.email)
        _purge(self.other_email)

    def _register(self, email: str | None = None) -> None:
        factory = get_session_factory()
        db = factory()
        try:
            register_user(
                db,
                RegisterRequest(
                    full_name="Day Nine",
                    email=email or self.email,
                    password=PASSWORD,
                ),
            )
        finally:
            db.close()

    def _login(self, email: str | None = None) -> dict:
        response = self.client.post(
            "/auth/login",
            json={"email": email or self.email, "password": PASSWORD},
        )
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def test_cors_allows_frontend_origin(self) -> None:
        settings = get_settings()
        origins = _cors_origins(settings)
        self.assertIn(settings.frontend_origin.rstrip("/"), origins)
        self.assertIn("http://localhost:3000", origins)

    def test_change_password_revokes_other_refresh_sessions(self) -> None:
        self._register()
        first = self._login()
        second = self._login()
        self.assertEqual(_active_session_count(self.email), 2)

        changed = self.client.post(
            "/auth/change-password",
            headers={"Authorization": f"Bearer {first['access_token']}"},
            json={
                "current_password": PASSWORD,
                "new_password": NEW_PASSWORD,
                "refresh_token": first["refresh_token"],
            },
        )
        self.assertEqual(changed.status_code, 200, changed.text)
        self.assertIn("Other signed-in devices", changed.json()["message"])
        self.assertEqual(_active_session_count(self.email), 1)

        stale = self.client.post(
            "/auth/refresh",
            json={"refresh_token": second["refresh_token"]},
        )
        self.assertEqual(stale.status_code, 401)

        kept = self.client.post(
            "/auth/refresh",
            json={"refresh_token": first["refresh_token"]},
        )
        self.assertEqual(kept.status_code, 200, kept.text)

        old_login = self.client.post(
            "/auth/login",
            json={"email": self.email, "password": PASSWORD},
        )
        self.assertEqual(old_login.status_code, 401)
        new_login = self.client.post(
            "/auth/login",
            json={"email": self.email, "password": NEW_PASSWORD},
        )
        self.assertEqual(new_login.status_code, 200, new_login.text)

    def test_wrong_current_password_does_not_revoke_sessions(self) -> None:
        self._register()
        first = self._login()
        second = self._login()
        rejected = self.client.post(
            "/auth/change-password",
            headers={"Authorization": f"Bearer {first['access_token']}"},
            json={
                "current_password": "Wrongpass1",
                "new_password": NEW_PASSWORD,
                "refresh_token": first["refresh_token"],
            },
        )
        self.assertEqual(rejected.status_code, 400)
        self.assertEqual(_active_session_count(self.email), 2)
        still = self.client.post(
            "/auth/refresh",
            json={"refresh_token": second["refresh_token"]},
        )
        self.assertEqual(still.status_code, 200, still.text)

    def test_foreign_refresh_token_does_not_keep_that_session(self) -> None:
        self._register()
        self._register(self.other_email)
        owner = self._login()
        other = self._login(self.other_email)
        changed = self.client.post(
            "/auth/change-password",
            headers={"Authorization": f"Bearer {owner['access_token']}"},
            json={
                "current_password": PASSWORD,
                "new_password": NEW_PASSWORD,
                "refresh_token": other["refresh_token"],
            },
        )
        self.assertEqual(changed.status_code, 200, changed.text)
        self.assertEqual(_active_session_count(self.email), 0)
        self.assertEqual(_active_session_count(self.other_email), 1)
        owner_refresh = self.client.post(
            "/auth/refresh",
            json={"refresh_token": owner["refresh_token"]},
        )
        self.assertEqual(owner_refresh.status_code, 401)
        other_refresh = self.client.post(
            "/auth/refresh",
            json={"refresh_token": other["refresh_token"]},
        )
        self.assertEqual(other_refresh.status_code, 200, other_refresh.text)

    def test_inactive_user_gets_no_reset_email_or_token(self) -> None:
        self._register()
        sent: list[str] = []

        def capture_send(to: str, subject: str, html_body: str, text_body: str | None = None) -> None:
            sent.append(html_body)

        with patch("modules.auth.service.send_email", capture_send):
            first = self.client.post("/auth/forgot-password", json={"email": self.email})
        self.assertEqual(first.status_code, 200, first.text)
        self.assertIn("If an account exists", first.json()["message"])
        self.assertEqual(len(sent), 1)
        self.assertEqual(_reset_token_count(self.email), 1)
        match = re.search(r"token=([^\"&\s]+)", sent[0])
        self.assertIsNotNone(match)
        assert match is not None
        raw_token = match.group(1)

        before = _load(self.email)
        assert before is not None
        password_hash = before.password_hash
        _set_active(self.email, False)

        login = self.client.post(
            "/auth/login",
            json={"email": self.email, "password": PASSWORD},
        )
        self.assertEqual(login.status_code, 403)

        sent.clear()
        with patch("modules.auth.service.send_email", capture_send):
            forgotten = self.client.post(
                "/auth/forgot-password",
                json={"email": self.email},
            )
        self.assertEqual(forgotten.status_code, 200, forgotten.text)
        self.assertIn("If an account exists", forgotten.json()["message"])
        self.assertEqual(sent, [])
        self.assertEqual(_reset_token_count(self.email), 1)

        blocked = self.client.post(
            "/auth/reset-password",
            json={"token": raw_token, "new_password": NEW_PASSWORD},
        )
        self.assertEqual(blocked.status_code, 400)
        after = _load(self.email)
        assert after is not None
        self.assertEqual(after.password_hash, password_hash)
        self.assertFalse(after.is_active)

    def test_reset_password_revokes_refresh_sessions(self) -> None:
        self._register()
        session = self._login()
        sent: list[str] = []

        def capture_send(to: str, subject: str, html_body: str, text_body: str | None = None) -> None:
            sent.append(html_body)

        with patch("modules.auth.service.send_email", capture_send):
            forgotten = self.client.post(
                "/auth/forgot-password",
                json={"email": self.email},
            )
        self.assertEqual(forgotten.status_code, 200, forgotten.text)
        match = re.search(r"token=([^\"&\s]+)", sent[0])
        self.assertIsNotNone(match)
        assert match is not None

        reset = self.client.post(
            "/auth/reset-password",
            json={"token": match.group(1), "new_password": NEW_PASSWORD},
        )
        self.assertEqual(reset.status_code, 200, reset.text)
        self.assertEqual(_active_session_count(self.email), 0)
        stale = self.client.post(
            "/auth/refresh",
            json={"refresh_token": session["refresh_token"]},
        )
        self.assertEqual(stale.status_code, 401)
        signed_in = self.client.post(
            "/auth/login",
            json={"email": self.email, "password": NEW_PASSWORD},
        )
        self.assertEqual(signed_in.status_code, 200, signed_in.text)
