from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, Header, HTTPException, status
from supabase import Client, create_client

from app.core.config import Settings, get_settings


@dataclass(frozen=True)
class AuthenticatedUser:
    id: str
    email: str
    access_token: str


def get_supabase_admin_client(settings: Settings | None = None) -> Client:
    """Create a server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY."""
    cfg = settings or get_settings()
    if not cfg.is_supabase_admin_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase credentials are not configured in backend environment.",
        )
    return create_client(cfg.supabase_url, cfg.supabase_service_role_key)


def get_supabase_user_client(access_token: str, settings: Settings | None = None) -> Client:
    """Create an RLS-enforced Supabase client scoped to the caller's JWT."""
    cfg = settings or get_settings()
    if not cfg.is_supabase_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase credentials are not configured in backend environment.",
        )
    client = create_client(cfg.supabase_url, cfg.supabase_anon_key)
    client.postgrest.auth(access_token)
    return client


def _extract_bearer_token(authorization: str | None) -> str:
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization header.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    parts = authorization.split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer" or not parts[1].strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Authorization header format. Expected Bearer token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return parts[1].strip()


def get_current_user(
    authorization: Annotated[str | None, Header()] = None,
    settings: Settings = Depends(get_settings),
) -> AuthenticatedUser:
    """Verify the caller's Supabase JWT and return the authenticated user."""
    token = _extract_bearer_token(authorization)
    if not settings.is_supabase_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase credentials are not configured yet.",
        )

    client = create_client(settings.supabase_url, settings.supabase_anon_key)
    try:
        response = client.auth.get_user(token)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Supabase session token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    user = getattr(response, "user", None)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Supabase session token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return AuthenticatedUser(
        id=str(user.id),
        email=str(getattr(user, "email", "") or ""),
        access_token=token,
    )
