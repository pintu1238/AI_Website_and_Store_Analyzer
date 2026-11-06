"""Google OAuth checks. Run from backend/ with PYTHONPATH=src."""

from __future__ import annotations

import unittest
from types import SimpleNamespace
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy import delete, or_, select

from config.settings import get_settings
from db.session import get_session_factory
from main import app
from modules.auth import google_oauth
from modules.auth.models import PasswordResetToken, User, UserSession
from modules.auth.schemas import RegisterRequest
from modules.auth.service import register_user


def _purge(email: str, google_id: str | None = None) -> None:
    factory = get_session_factory()
    db = factory()
    try:
        filters = [User.email == email.lower()]
        if google_id:
            filters.append(User.google_id == google_id)
        users = list(db.scalars(select(User).where(or_(*filters))).all())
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


def _session_count(user_id) -> int:
    factory = get_session_factory()
    db = factory()
    try:
        rows = db.scalars(
            select(UserSession).where(UserSession.user_id == user_id)
        ).all()
        return len(list(rows))
    finally:
        db.close()


class _FakeResponse:
    def __init__(self, status_code: int, payload: dict) -> None:
        self.status_code = status_code
        self._payload = payload

    def json(self) -> dict:
        return self._payload


class _FakeClient:
    def __init__(self, *args, **kwargs) -> None:
        self.calls: list[tuple] = []

    def __enter__(self) -> _FakeClient:
        return self

    def __exit__(self, *args) -> bool:
        return False

    def post(self, url: str, data: dict | None = None, **kwargs) -> _FakeResponse:
        self.calls.append(("POST", url, data))
        _FakeClient.last = self
        if url.endswith("/token"):
            return _FakeResponse(200, {"access_token": "ya29.unit-test-token"})
        return _FakeResponse(404, {})

    def get(self, url: str, headers: dict | None = None, **kwargs) -> _FakeResponse:
        self.calls.append(("GET", url, headers))
        _FakeClient.last = self
        return _FakeResponse(
            200,
            {
                "sub": "google-sub-unit",
                "email": "Unit.User@example.com",
                "email_verified": True,
                "name": "Unit User",
                "picture": "https://example.com/avatar.png",
            },
        )


class GoogleOAuthHttpTests(unittest.TestCase):
    def setUp(self) -> None:
        google_oauth.clear_oauth_states()
        self.client = TestClient(app)
        self.settings = get_settings()

    def tearDown(self) -> None:
        google_oauth.clear_oauth_states()

    def test_missing_config_on_start_returns_503(self) -> None:
        bare = SimpleNamespace(
            google_client_id=None,
            google_client_secret="present",
            google_redirect_uri="http://localhost:8000/auth/google/callback",
            frontend_origin="http://localhost:3000",
        )
        with patch.object(google_oauth, "get_settings", return_value=bare):
            response = self.client.get("/auth/google", follow_redirects=False)
        self.assertEqual(response.status_code, 503)
        self.assertIn("not configured", response.json()["detail"].lower())

    def test_blank_secret_is_not_configured(self) -> None:
        bare = SimpleNamespace(
            google_client_id="client",
            google_client_secret="   ",
            google_redirect_uri="http://localhost:8000/auth/google/callback",
            frontend_origin="http://localhost:3000",
        )
        with patch.object(google_oauth, "get_settings", return_value=bare):
            self.assertFalse(google_oauth.google_oauth_configured())
            response = self.client.get(
                "/auth/google/callback",
                params={"code": "abc", "state": "xyz"},
                follow_redirects=False,
            )
        self.assertEqual(response.status_code, 503)

    def test_start_redirects_to_google_authorize(self) -> None:
        response = self.client.get("/auth/google", follow_redirects=False)
        self.assertEqual(response.status_code, 302)
        location = response.headers["location"]
        parsed = urlparse(location)
        self.assertEqual(parsed.scheme, "https")
        self.assertEqual(parsed.netloc, "accounts.google.com")
        query = parse_qs(parsed.query)
        self.assertEqual(query["client_id"], [self.settings.google_client_id])
        self.assertEqual(query["redirect_uri"], [self.settings.google_redirect_uri])
        self.assertEqual(query["response_type"], ["code"])
        self.assertEqual(query["scope"], ["openid email profile"])
        self.assertEqual(query["access_type"], ["online"])
        self.assertEqual(query["prompt"], ["select_account"])
        self.assertTrue(query["state"][0])
        self.assertNotIn("client_secret=", location)
        secret = self.settings.google_client_secret or ""
        if secret:
            self.assertNotIn(secret, location)

    def test_state_mismatch_returns_400(self) -> None:
        response = self.client.get(
            "/auth/google/callback",
            params={"code": "abc", "state": "not-issued"},
            follow_redirects=False,
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("state", response.json()["detail"].lower())

    def test_expired_state_returns_400(self) -> None:
        with patch.object(google_oauth, "STATE_TTL_SECONDS", -5):
            start = self.client.get("/auth/google", follow_redirects=False)
        state = parse_qs(urlparse(start.headers["location"]).query)["state"][0]
        response = self.client.get(
            "/auth/google/callback",
            params={"code": "abc", "state": state},
            follow_redirects=False,
        )
        self.assertEqual(response.status_code, 400)

    def test_state_is_single_use(self) -> None:
        state = google_oauth.issue_oauth_state()
        self.assertTrue(google_oauth.consume_oauth_state(state))
        self.assertFalse(google_oauth.consume_oauth_state(state))
        self.assertFalse(google_oauth.consume_oauth_state(None))
        self.assertFalse(google_oauth.consume_oauth_state(""))

    def test_callback_url_encodes_tokens(self) -> None:
        url = google_oauth.frontend_callback_url("acc ess", "ref/resh")
        parsed = urlparse(url)
        self.assertEqual(parsed.scheme + "://" + parsed.netloc, "http://localhost:3000")
        self.assertEqual(parsed.path, "/auth/callback")
        query = parse_qs(parsed.query)
        self.assertEqual(query["access_token"], ["acc ess"])
        self.assertEqual(query["refresh_token"], ["ref/resh"])

    def test_exchange_and_userinfo_do_not_put_secret_in_the_url(self) -> None:
        client = _FakeClient()

        def factory(*args, **kwargs):
            return client

        with patch.object(google_oauth.httpx, "Client", factory):
            token = google_oauth.exchange_code_for_tokens("auth-code-1")
            profile = google_oauth.fetch_google_profile(token)

        self.assertEqual(token, "ya29.unit-test-token")
        self.assertEqual(profile.sub, "google-sub-unit")
        self.assertEqual(profile.email, "unit.user@example.com")
        self.assertIs(profile.email_verified, True)
        self.assertEqual(profile.full_name, "Unit User")
        post = client.calls[0]
        self.assertEqual(post[0], "POST")
        self.assertIn("oauth2.googleapis.com", post[1])
        self.assertNotIn("client_secret", post[1])
        self.assertNotIn("ya29.unit-test-token", post[1])
        self.assertEqual(post[2]["code"], "auth-code-1")
        self.assertEqual(post[2]["grant_type"], "authorization_code")
        self.assertEqual(post[2]["client_id"], self.settings.google_client_id)
        self.assertEqual(post[2]["redirect_uri"], self.settings.google_redirect_uri)
        self.assertTrue(post[2]["client_secret"])
        get = client.calls[1]
        self.assertEqual(get[0], "GET")
        self.assertIn("userinfo", get[1])
        self.assertNotIn("ya29.unit-test-token", get[1])
        self.assertEqual(get[2]["Authorization"], "Bearer ya29.unit-test-token")

    def test_token_endpoint_failure_is_generic(self) -> None:
        class Denied(_FakeClient):
            def post(self, url: str, data: dict | None = None, **kwargs) -> _FakeResponse:
                return _FakeResponse(400, {"error": "invalid_grant", "access_token": "hidden"})

        with patch.object(google_oauth.httpx, "Client", Denied):
            with self.assertRaises(Exception) as caught:
                google_oauth.exchange_code_for_tokens("bad-code")
        detail = str(getattr(caught.exception, "detail", caught.exception))
        self.assertNotIn("invalid_grant", detail)
        self.assertNotIn("hidden", detail)
        self.assertNotIn("client_secret", detail.lower())


class GoogleOAuthUserTests(unittest.TestCase):
    def setUp(self) -> None:
        google_oauth.clear_oauth_states()
        self.client = TestClient(app)
        self.email = f"day7-google-{uuid4().hex}@example.com"
        self.sub = f"gsub-{uuid4().hex}"
        self.other_sub = f"gsub-other-{uuid4().hex}"
        _purge(self.email, self.sub)
        _purge(self.email, self.other_sub)

    def tearDown(self) -> None:
        google_oauth.clear_oauth_states()
        _purge(self.email, self.sub)
        _purge(self.email, getattr(self, "other_sub", None))

    def _callback(self, profile: google_oauth.GoogleProfile, *, error: str | None = None):
        start = self.client.get("/auth/google", follow_redirects=False)
        self.assertEqual(start.status_code, 302)
        state = parse_qs(urlparse(start.headers["location"]).query)["state"][0]
        params = {"state": state}
        if error:
            params["error"] = error
        else:
            params["code"] = "unit-code"
        with (
            patch.object(google_oauth, "exchange_code_for_tokens", return_value="ya29.test"),
            patch.object(google_oauth, "fetch_google_profile", return_value=profile),
        ):
            return self.client.get(
                "/auth/google/callback",
                params=params,
                follow_redirects=False,
            )

    def test_new_google_user_gets_session_redirect(self) -> None:
        profile = google_oauth.GoogleProfile(
            sub=self.sub,
            email=self.email.upper(),
            email_verified=True,
            full_name="Day Seven",
            avatar_url="https://example.com/p.png",
        )
        response = self._callback(profile)
        self.assertEqual(response.status_code, 302)
        parsed = urlparse(response.headers["location"])
        self.assertEqual(parsed.path, "/auth/callback")
        query = parse_qs(parsed.query)
        access = query["access_token"][0]
        refresh = query["refresh_token"][0]
        self.assertTrue(access)
        self.assertTrue(refresh)
        me = self.client.get(
            "/auth/me",
            headers={"Authorization": f"Bearer {access}"},
        )
        self.assertEqual(me.status_code, 200)
        body = me.json()
        self.assertEqual(body["email"], self.email.lower())
        self.assertEqual(body["auth_provider"], "google")
        self.assertEqual(body["full_name"], "Day Seven")
        self.assertTrue(body["is_verified"])
        user = _load(self.email)
        self.assertIsNotNone(user)
        assert user is not None
        self.assertEqual(user.google_id, self.sub)
        self.assertIsNone(user.password_hash)
        self.assertEqual(user.avatar_url, "https://example.com/p.png")
        self.assertEqual(_session_count(user.id), 1)

        again = self._callback(profile)
        self.assertEqual(again.status_code, 302)
        self.assertEqual(_session_count(user.id), 2)
        still = _load(self.email)
        assert still is not None
        self.assertEqual(still.google_id, self.sub)

    def test_password_user_links_as_both(self) -> None:
        factory = get_session_factory()
        db = factory()
        try:
            register_user(
                db,
                RegisterRequest(
                    full_name="Password Person",
                    email=self.email,
                    password="RegisterPass1",
                ),
            )
        finally:
            db.close()

        profile = google_oauth.GoogleProfile(
            sub=self.sub,
            email=self.email,
            email_verified=True,
            full_name="Password Person",
            avatar_url=None,
        )
        response = self._callback(profile)
        self.assertEqual(response.status_code, 302)
        user = _load(self.email)
        assert user is not None
        self.assertEqual(user.google_id, self.sub)
        self.assertEqual(user.auth_provider, "both")
        self.assertIsNotNone(user.password_hash)
        login = self.client.post(
            "/auth/login",
            json={"email": self.email, "password": "RegisterPass1"},
        )
        self.assertEqual(login.status_code, 200)

    def test_unverified_email_is_rejected(self) -> None:
        profile = google_oauth.GoogleProfile(
            sub=self.sub,
            email=self.email,
            email_verified=False,
            full_name="Unverified",
            avatar_url=None,
        )
        response = self._callback(profile)
        self.assertEqual(response.status_code, 400)
        self.assertIsNone(_load(self.email))

    def test_google_cancel_consumes_state(self) -> None:
        response = self._callback(
            google_oauth.GoogleProfile(
                sub=self.sub,
                email=self.email,
                email_verified=True,
                full_name="Cancel",
                avatar_url=None,
            ),
            error="access_denied",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIsNone(_load(self.email))

    def test_email_linked_to_other_google_account_conflicts(self) -> None:
        factory = get_session_factory()
        db = factory()
        try:
            db.add(
                User(
                    email=self.email,
                    full_name="Existing Google",
                    password_hash=None,
                    google_id=self.other_sub,
                    auth_provider="google",
                    role="user",
                    is_active=True,
                    is_verified=True,
                )
            )
            db.commit()
        finally:
            db.close()

        profile = google_oauth.GoogleProfile(
            sub=self.sub,
            email=self.email,
            email_verified=True,
            full_name="Existing Google",
            avatar_url=None,
        )
        response = self._callback(profile)
        self.assertEqual(response.status_code, 409)
        user = _load(self.email)
        assert user is not None
        self.assertEqual(user.google_id, self.other_sub)

    def test_inactive_google_user_is_forbidden(self) -> None:
        factory = get_session_factory()
        db = factory()
        try:
            db.add(
                User(
                    email=self.email,
                    full_name="Inactive User",
                    password_hash=None,
                    google_id=self.sub,
                    auth_provider="google",
                    role="user",
                    is_active=False,
                    is_verified=True,
                )
            )
            db.commit()
        finally:
            db.close()

        profile = google_oauth.GoogleProfile(
            sub=self.sub,
            email=self.email,
            email_verified=True,
            full_name="Inactive User",
            avatar_url=None,
        )
        response = self._callback(profile)
        self.assertEqual(response.status_code, 403)
        user = _load(self.email)
        assert user is not None
        self.assertEqual(_session_count(user.id), 0)


if __name__ == "__main__":
    unittest.main()
