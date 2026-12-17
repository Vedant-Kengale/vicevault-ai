from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.supabase_client import (
    AuthenticatedUser,
    get_current_user,
    get_supabase_user_client,
)

router = APIRouter(tags=["auth & profile"])


class ProfileUpdateRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=80)
    handle: str = Field(min_length=2, max_length=40)
    bio: str = Field(default="", max_length=180)
    primary_platform: Literal["kick", "tiktok", "shorts", "reels"] = "kick"


@router.get("/auth/me")
def read_authenticated_user(
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict[str, str]:
    """Return the authenticated Supabase user identity (protected route)."""
    return {
        "id": current_user.id,
        "email": current_user.email,
    }


@router.get("/profile")
def get_own_profile(
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """Fetch the authenticated user's profile row with RLS enforced."""
    client = get_supabase_user_client(current_user.access_token)
    result = (
        client.table("profiles")
        .select("id, full_name, handle, bio, primary_platform, avatar_url, updated_at")
        .eq("id", current_user.id)
        .maybe_single()
        .execute()
    )
    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile record not found.",
        )
    return {"profile": result.data}


@router.put("/profile")
def update_own_profile(
    payload: ProfileUpdateRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """Update only the authenticated user's own profile row (RLS enforced)."""
    normalized_handle = payload.handle.strip()
    if normalized_handle and not normalized_handle.startswith("@"):
        normalized_handle = f"@{normalized_handle}"

    client = get_supabase_user_client(current_user.access_token)
    result = (
        client.table("profiles")
        .upsert(
            {
                "id": current_user.id,
                "full_name": payload.full_name.strip(),
                "handle": normalized_handle,
                "bio": payload.bio.strip(),
                "primary_platform": payload.primary_platform,
            },
            on_conflict="id",
        )
        .execute()
    )
    updated_row = result.data[0] if result.data else None
    return {"profile": updated_row}
