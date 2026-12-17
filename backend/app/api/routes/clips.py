from pathlib import Path
import tempfile
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.config import get_settings
from app.core.supabase_client import (
    AuthenticatedUser,
    get_current_user,
    get_supabase_user_client,
)
from app.services.media_processor import generate_ass_subtitles

router = APIRouter(tags=["clips & captions"])


class CaptionAssRequest(BaseModel):
    text: str = Field(min_length=3, max_length=300)
    theme: Literal["vice-neon", "kick-bold", "clean-pro"] = "vice-neon"
    position: Literal["bottom", "center", "top"] = "bottom"


@router.get("/clips")
def list_clips(
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """List user-owned clips with short-lived signed Storage URLs."""
    settings = get_settings()
    client = get_supabase_user_client(current_user.access_token, settings)
    res = (
        client.table("clips")
        .select("*")
        .eq("user_id", current_user.id)
        .order("created_at", desc=True)
        .execute()
    )
    clips = res.data or []
    enriched: list[dict] = []
    for clip in clips:
        item = dict(clip)
        storage_path = clip.get("storage_path")
        thumb_path = clip.get("thumbnail_path")
        if storage_path:
            try:
                signed = client.storage.from_(settings.supabase_storage_bucket).create_signed_url(
                    storage_path, 3600
                )
                item["video_url"] = signed.get("signedURL") or signed.get("signedUrl")
            except Exception:  # noqa: BLE001
                item["video_url"] = None
        if thumb_path:
            try:
                signed_thumb = client.storage.from_(settings.supabase_storage_bucket).create_signed_url(
                    thumb_path, 3600
                )
                item["thumbnail_url"] = signed_thumb.get("signedURL") or signed_thumb.get("signedUrl")
            except Exception:  # noqa: BLE001
                item["thumbnail_url"] = None
        enriched.append(item)

    return {"clips": enriched}


@router.delete("/clips/{clip_id}")
def delete_clip(
    clip_id: str,
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """Delete a clip owned by the authenticated user and clean its Storage files."""
    settings = get_settings()
    client = get_supabase_user_client(current_user.access_token, settings)
    existing = (
        client.table("clips")
        .select("id, storage_path, thumbnail_path")
        .eq("id", clip_id)
        .eq("user_id", current_user.id)
        .maybe_single()
        .execute()
    )
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Clip not found.")

    paths_to_remove = [
        p for p in (existing.data.get("storage_path"), existing.data.get("thumbnail_path")) if p
    ]
    if paths_to_remove:
        try:
            client.storage.from_(settings.supabase_storage_bucket).remove(paths_to_remove)
        except Exception:  # noqa: BLE001
            pass

    client.table("clips").delete().eq("id", clip_id).eq("user_id", current_user.id).execute()
    return {"deleted": True, "id": clip_id}


@router.post("/captions/ass")
def create_ass_caption_file(
    payload: CaptionAssRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """Generate a real .ass subtitle stylesheet for kinetic Vice captions."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        out_path = Path(tmp_dir) / "preview.ass"
        generate_ass_subtitles(
            segments=[{"start": 0.0, "end": 4.5, "text": payload.text}],
            output_path=out_path,
            theme=payload.theme,
            position=payload.position,
        )
        ass_content = out_path.read_text(encoding="utf-8")

    return {
        "filename": f"vicevault-{payload.theme}.ass",
        "content": ass_content,
        "user_id": current_user.id,
    }
