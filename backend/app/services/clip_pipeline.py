from __future__ import annotations

from pathlib import Path
import shutil
import tempfile
import uuid

from app.core.config import get_settings
from app.core.supabase_client import get_supabase_user_client
from app.services.media_processor import (
    detect_viral_moments,
    generate_ass_subtitles,
    probe_video,
    render_clip,
    resolve_link_to_video,
    transcribe_audio_whisper,
)


def _update_project(client, project_id: str, fields: dict) -> None:
    client.table("projects").update(fields).eq("id", project_id).execute()


def process_project_pipeline(
    *,
    project_id: str,
    user_id: str,
    access_token: str,
    source_url: str | None = None,
    local_source_path: str | None = None,
    target_platform: str = "tiktok",
    caption_style: str = "vice-neon",
) -> None:
    """Execute full link/upload -> probe -> AI detect -> Whisper -> FFmpeg -> Storage pipeline."""
    settings = get_settings()
    client = get_supabase_user_client(access_token, settings)
    work_dir = Path(tempfile.mkdtemp(prefix=f"vicevault_{project_id}_"))

    try:
        _update_project(client, project_id, {"status": "processing", "progress": 15, "error_message": None})

        if source_url:
            video_path, resolved_title = resolve_link_to_video(source_url, work_dir)
            _update_project(client, project_id, {"title": resolved_title[:120], "progress": 35})
        elif local_source_path:
            video_path = Path(local_source_path)
            _update_project(client, project_id, {"progress": 35})
        else:
            raise ValueError("Either source_url or local_source_path must be provided.")

        metadata = probe_video(video_path)
        _update_project(client, project_id, {"progress": 50})

        segments = transcribe_audio_whisper(
            video_path,
            work_dir,
            has_audio=metadata.has_audio,
            model_name="base",
        )
        _update_project(client, project_id, {"progress": 70})

        moments = detect_viral_moments(
            video_path,
            metadata,
            min_sec=10,
            max_sec=45,
            max_clips=3,
            transcript_segments=segments,
        )

        aspect_ratio = "16:9" if target_platform == "kick" else "9:16"
        created_count = 0

        for idx, moment in enumerate(moments, start=1):
            clip_id = str(uuid.uuid4())
            out_mp4 = work_dir / f"{clip_id}.mp4"
            out_thumb = work_dir / f"{clip_id}.jpg"
            ass_file = work_dir / f"{clip_id}.ass"

            clip_segments = [
                {
                    "start": max(0.0, float(s["start"]) - (moment.start_ms / 1000.0)),
                    "end": max(0.5, float(s["end"]) - (moment.start_ms / 1000.0)),
                    "text": s.get("text", ""),
                }
                for s in segments
                if float(s.get("end", 0)) >= (moment.start_ms / 1000.0)
                and float(s.get("start", 0)) <= (moment.end_ms / 1000.0)
            ]
            generate_ass_subtitles(
                clip_segments,
                ass_file,
                theme=caption_style,
                fallback_text=moment.hook_text[:80],
            )
            render_clip(
                input_path=video_path,
                output_path=out_mp4,
                thumbnail_path=out_thumb,
                start_ms=moment.start_ms,
                end_ms=moment.end_ms,
                aspect_ratio=aspect_ratio,
                ass_path=ass_file,
            )

            storage_mp4_path = f"{user_id}/{clip_id}.mp4"
            storage_thumb_path = f"{user_id}/{clip_id}.jpg"

            with out_mp4.open("rb") as f_mp4:
                client.storage.from_(settings.supabase_storage_bucket).upload(
                    storage_mp4_path,
                    f_mp4.read(),
                    {"content-type": "video/mp4"},
                )
            if out_thumb.exists():
                with out_thumb.open("rb") as f_thumb:
                    client.storage.from_(settings.supabase_storage_bucket).upload(
                        storage_thumb_path,
                        f_thumb.read(),
                        {"content-type": "image/jpeg"},
                    )
            else:
                storage_thumb_path = None

            client.table("clips").insert(
                {
                    "id": clip_id,
                    "user_id": user_id,
                    "project_id": project_id,
                    "title": moment.title,
                    "hook_text": moment.hook_text,
                    "platform": target_platform,
                    "aspect_ratio": aspect_ratio,
                    "virality_score": moment.virality_score,
                    "start_ms": moment.start_ms,
                    "end_ms": moment.end_ms,
                    "storage_path": storage_mp4_path,
                    "thumbnail_path": storage_thumb_path,
                }
            ).execute()
            created_count += 1
            _update_project(
                client,
                project_id,
                {"progress": min(95, 70 + idx * 8), "detected_clips_count": created_count},
            )

        _update_project(
            client,
            project_id,
            {
                "status": "completed",
                "progress": 100,
                "detected_clips_count": created_count,
            },
        )
    except Exception as exc:  # noqa: BLE001
        _update_project(
            client,
            project_id,
            {"status": "failed", "error_message": str(exc)[:400]},
        )
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)
        if local_source_path:
            Path(local_source_path).unlink(missing_ok=True)
