from pathlib import Path
import tempfile
from typing import Literal
import uuid

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel, Field

from app.core.supabase_client import (
    AuthenticatedUser,
    get_current_user,
    get_supabase_user_client,
)
from app.services.clip_pipeline import process_project_pipeline
from app.services.media_processor import validate_supported_link

router = APIRouter(tags=["projects & dashboard"])


class ImportLinkRequest(BaseModel):
    source_url: str = Field(min_length=8, max_length=500)
    target_platform: Literal["kick", "tiktok", "shorts", "reels"] = "kick"
    caption_style: Literal["vice-neon", "kick-bold", "clean-pro"] = "vice-neon"
    title: str | None = Field(default=None, max_length=120)


@router.get("/dashboard/summary")
def get_dashboard_summary(
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """Return user-scoped dashboard statistics and recent projects (RLS enforced)."""
    client = get_supabase_user_client(current_user.access_token)
    projects_res = (
        client.table("projects")
        .select("*")
        .eq("user_id", current_user.id)
        .order("updated_at", desc=True)
        .limit(20)
        .execute()
    )
    clips_res = (
        client.table("clips")
        .select("id, virality_score", count="exact")
        .eq("user_id", current_user.id)
        .execute()
    )

    projects = projects_res.data or []
    clips = clips_res.data or []
    processing_count = sum(1 for p in projects if p.get("status") in {"queued", "processing"})

    return {
        "stats": {
            "total_videos_analyzed": len(projects),
            "total_clips_generated": len(clips),
            "processing_videos": processing_count,
            "downloaded_clips": len(clips),
        },
        "recent_projects": projects[:8],
    }


@router.get("/projects")
def list_projects(
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """List projects owned by the authenticated user."""
    client = get_supabase_user_client(current_user.access_token)
    res = (
        client.table("projects")
        .select("*")
        .eq("user_id", current_user.id)
        .order("updated_at", desc=True)
        .execute()
    )
    return {"projects": res.data or []}


@router.get("/projects/{project_id}")
def get_project(
    project_id: str,
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """Get a single project owned by the authenticated user."""
    client = get_supabase_user_client(current_user.access_token)
    res = (
        client.table("projects")
        .select("*")
        .eq("id", project_id)
        .eq("user_id", current_user.id)
        .maybe_single()
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")
    return {"project": res.data}


@router.post("/projects/import-link", status_code=status.HTTP_202_ACCEPTED)
def import_platform_link(
    payload: ImportLinkRequest,
    background_tasks: BackgroundTasks,
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """Validate a platform URL, create a DB project row, and start background AI clipping."""
    try:
        normalized_url, detected_platform = validate_supported_link(payload.source_url)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc

    project_id = str(uuid.uuid4())
    title = (payload.title or f"{detected_platform.upper()} Stream Import").strip()
    client = get_supabase_user_client(current_user.access_token)

    inserted = (
        client.table("projects")
        .insert(
            {
                "id": project_id,
                "user_id": current_user.id,
                "title": title,
                "source_url": normalized_url,
                "source_platform": detected_platform,
                "status": "queued",
                "progress": 5,
                "detected_clips_count": 0,
            }
        )
        .execute()
    )

    background_tasks.add_task(
        process_project_pipeline,
        project_id=project_id,
        user_id=current_user.id,
        access_token=current_user.access_token,
        source_url=normalized_url,
        target_platform=payload.target_platform,
        caption_style=payload.caption_style,
    )

    project_row = inserted.data[0] if inserted.data else {"id": project_id, "status": "queued"}
    return {"project": project_row}


@router.post("/projects/upload", status_code=status.HTTP_202_ACCEPTED)
async def upload_video_project(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    target_platform: Literal["kick", "tiktok", "shorts", "reels"] = Form("tiktok"),
    caption_style: Literal["vice-neon", "kick-bold", "clean-pro"] = Form("vice-neon"),
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    """Accept a local video file upload and start background AI clipping."""
    filename = file.filename or "gameplay.mp4"
    suffix = Path(filename).suffix.lower() or ".mp4"
    if suffix not in {".mp4", ".mov", ".mkv", ".webm"}:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Unsupported video format. Allowed: .mp4, .mov, .mkv, .webm",
        )

    project_id = str(uuid.uuid4())
    tmp_file = Path(tempfile.gettempdir()) / f"vicevault_upload_{project_id}{suffix}"
    content = await file.read()
    tmp_file.write_bytes(content)

    client = get_supabase_user_client(current_user.access_token)
    inserted = (
        client.table("projects")
        .insert(
            {
                "id": project_id,
                "user_id": current_user.id,
                "title": Path(filename).stem[:120] or "Uploaded Gameplay",
                "source_platform": "upload",
                "status": "queued",
                "progress": 5,
                "detected_clips_count": 0,
            }
        )
        .execute()
    )

    background_tasks.add_task(
        process_project_pipeline,
        project_id=project_id,
        user_id=current_user.id,
        access_token=current_user.access_token,
        local_source_path=str(tmp_file),
        target_platform=target_platform,
        caption_style=caption_style,
    )

    project_row = inserted.data[0] if inserted.data else {"id": project_id, "status": "queued"}
    return {"project": project_row}
