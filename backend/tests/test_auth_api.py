import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import app


class AuthApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_health_does_not_leak_secrets(self) -> None:
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["status"], "ok")
        self.assertIn("supabase_configured", body)
        self.assertNotIn("supabase_service_role_key", body)

    def test_protected_auth_me_requires_bearer_token(self) -> None:
        response = self.client.get("/api/v1/auth/me")
        self.assertEqual(response.status_code, 401)

    def test_protected_profile_requires_bearer_token(self) -> None:
        response = self.client.get("/api/v1/profile")
        self.assertEqual(response.status_code, 401)

    def test_auth_me_returns_503_when_supabase_unconfigured(self) -> None:
        unconfigured = Settings(
            supabase_url="https://your-project-ref.supabase.co",
            supabase_anon_key="your-supabase-anon-key",
            supabase_service_role_key="your-supabase-service-role-key",
        )
        from app.core.config import get_settings

        app.dependency_overrides[get_settings] = lambda: unconfigured
        try:
            response = self.client.get(
                "/api/v1/auth/me",
                headers={"Authorization": "Bearer fake-token"},
            )
            self.assertEqual(response.status_code, 503)
        finally:
            app.dependency_overrides.clear()

    def test_auth_me_verifies_supabase_jwt_when_configured(self) -> None:
        configured = Settings(
            supabase_url="https://demo.supabase.co",
            supabase_anon_key="anon-key-value",
            supabase_service_role_key="service-role-value",
        )
        from app.core.config import get_settings

        mock_client = MagicMock()
        mock_client.auth.get_user.return_value = SimpleNamespace(
            user=SimpleNamespace(id="user-123", email="creator@vicevault.ai")
        )

        app.dependency_overrides[get_settings] = lambda: configured
        try:
            with patch("app.core.supabase_client.create_client", return_value=mock_client):
                response = self.client.get(
                    "/api/v1/auth/me",
                    headers={"Authorization": "Bearer valid-jwt"},
                )
            self.assertEqual(response.status_code, 200)
            self.assertEqual(
                response.json(),
                {"id": "user-123", "email": "creator@vicevault.ai"},
            )
            mock_client.auth.get_user.assert_called_once_with("valid-jwt")
        finally:
            app.dependency_overrides.clear()


if __name__ == "__main__":
    unittest.main()
