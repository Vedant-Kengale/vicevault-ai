from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
import shutil
import subprocess
from urllib.parse import urlparse

import cv2
import ffmpeg
import numpy as np
import whisper
import yt_dlp

from app.core.config import get_settings

ALLOWED_LINK_HOSTS = (
    "kick.com",
    "youtube.com",
    "youtu.be",
    "tiktok.com",
    "instagram.com",
)

# ASS colors use &HAABBGGRR format
ASS_THEME_STYLES = {
    "vice-neon": {"primary": "&H00F8F4F4", "secondary": "&H00EE D322".replace(" ", ""), "outline": "&H007E22CE"},
    "kick-bold": {"primary": "&H00FFFFFF", "secondary": "&H0018FC53", "outline": "&H000D0E16"},
    "clean-pro": {"primary": "&H00FFFFFF", "secondary": "&H008E3FF4", "outline": "&H00131521"},
}

ASS_ALIGNMENT = {
    "bottom": (2, 120),
    "center": (5, 40),
    "top": (8, 120),
}


@dataclass(frozen=True)
class VideoMetadata:
    duration_sec: float
    width: int
    height: int
    fps: float
    has_audio: bool


@dataclass(frozen=True)
class CandidateMoment:
    title: str
    hook_text: str
    start_ms: int
    end_ms: int
    virality_score: int


def _resolve_bin(name: str) -> str:
    found = shutil.which(name)
    if not found:
        raise RuntimeError(f"Required media binary '{name}' was not found on PATH.")
    return found


def validate_supported_link(raw_url: str) -> tuple[str, str]:
    """Validate and classify a supported Kick/YouTube/TikTok/Instagram URL."""
    parsed = urlparse(raw_url.strip())
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("URL must start with http:// or https://")

    host = parsed.netloc.lower().split(":")[0]
    for allowed in ALLOWED_LINK_HOSTS:
        if host == allowed or host.endswith(f".{allowed}"):
            platform = (
                "kick"
                if "kick" in allowed
                else "shorts"
                if "youtu" in allowed
                else "tiktok"
                if "tiktok" in allowed
                else "reels"
            )
            return parsed.geturl(), platform
    raise ValueError("Unsupported platform URL. Use Kick, YouTube, TikTok, or Instagram.")


def probe_video(video_path: Path) -> VideoMetadata:
    """Inspect video stream metadata using ffprobe."""
    ffprobe_bin = _resolve_bin(get_settings().ffprobe_path)
    info = ffmpeg.probe(str(video_path), cmd=ffprobe_bin)
    streams = info.get("streams", [])
    video_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    if not video_stream:
        raise RuntimeError("No video stream found in media file.")

    has_audio = any(s.get("codec_type") == "audio" for s in streams)
    duration_sec = float(
        info.get("format", {}).get("duration") or video_stream.get("duration") or 0.0
    )
    fps_raw = str(video_stream.get("avg_frame_rate") or "30/1")
    num, _, den = fps_raw.partition("/")
    fps = float(num) / float(den) if den and float(den) != 0 else 30.0

    return VideoMetadata(
        duration_sec=max(duration_sec, 0.1),
        width=int(video_stream.get("width") or 1920),
        height=int(video_stream.get("height") or 1080),
        fps=round(fps, 2),
        has_audio=has_audio,
    )


def resolve_link_to_video(url: str, work_dir: Path) -> tuple[Path, str]:
    """Download a public stream/clip link locally using yt-dlp."""
    normalized_url, _ = validate_supported_link(url)
    work_dir.mkdir(parents=True, exist_ok=True)
    out_template = str(work_dir / "source.%(ext)s")

    ydl_opts = {
        "outtmpl": out_template,
        "format": "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080][ext=mp4]/b",
        "merge_output_format": "mp4",
        "noplaylist": True,
        "quiet": True,
        "no_warnings": True,
        "max_filesize": 500 * 1024 * 1024,
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(normalized_url, download=True)
        title = str(info.get("title") or "Imported Stream Video")
        downloaded = Path(ydl.prepare_filename(info))
        mp4_candidate = downloaded.with_suffix(".mp4")
        final_path = mp4_candidate if mp4_candidate.exists() else downloaded
        if not final_path.exists():
            raise RuntimeError("yt-dlp completed without producing a local video file.")
        return final_path, title


def _compute_motion_timeline(video_path: Path, duration_sec: float) -> list[float]:
    """Sample frames at ~1 fps with OpenCV to score per-second motion intensity."""
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        return [0.5] * max(1, int(duration_sec))

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    step = max(1, int(round(fps)))
    scores: list[float] = []
    prev_gray = None
    frame_idx = 0

    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if frame_idx % step == 0:
                small = cv2.resize(frame, (160, 90))
                gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
                if prev_gray is not None:
                    diff = cv2.absdiff(gray, prev_gray)
                    scores.append(float(np.mean(diff)))
                prev_gray = gray
            frame_idx += 1
    finally:
        cap.release()

    if not scores:
        return [0.5] * max(1, int(duration_sec))
    max_val = max(scores) or 1.0
    return [min(1.0, s / max_val) for s in scores]


def _compute_audio_timeline(video_path: Path, has_audio: bool, target_len: int) -> list[float]:
    """Compute per-second normalized audio RMS intensity via FFmpeg PCM extraction."""
    if not has_audio or target_len <= 0:
        return [0.35] * max(1, target_len)

    ffmpeg_bin = _resolve_bin(get_settings().ffmpeg_path)
    cmd = [
        ffmpeg_bin,
        "-y",
        "-i",
        str(video_path),
        "-vn",
        "-ac",
        "1",
        "-ar",
        "8000",
        "-f",
        "s16le",
        "pipe:1",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=False)
    if proc.returncode != 0 or not proc.stdout:
        return [0.35] * max(1, target_len)

    samples = np.frombuffer(proc.stdout, dtype=np.int16).astype(np.float32)
    chunk_size = 8000
    rms_values: list[float] = []
    for start in range(0, len(samples), chunk_size):
        chunk = samples[start : start + chunk_size]
        if len(chunk) > 0:
            rms_values.append(float(np.sqrt(np.mean(chunk * chunk))))

    if not rms_values:
        return [0.35] * max(1, target_len)
    peak = max(rms_values) or 1.0
    normalized = [min(1.0, val / peak) for val in rms_values]
    while len(normalized) < target_len:
        normalized.append(0.3)
    return normalized[:target_len]


def detect_viral_moments(
    video_path: Path,
    metadata: VideoMetadata,
    min_sec: int = 15,
    max_sec: int = 60,
    max_clips: int = 3,
    transcript_segments: list[dict] | None = None,
) -> list[CandidateMoment]:
    """Rank high-energy windows combining OpenCV motion, audio RMS peaks, and transcript hooks."""
    total_sec = max(1, int(metadata.duration_sec))
    motion = _compute_motion_timeline(video_path, metadata.duration_sec)
    audio = _compute_audio_timeline(video_path, metadata.has_audio, len(motion))

    combined = [0.55 * m + 0.45 * a for m, a in zip(motion, audio)]
    clip_len = max(2, min(max_sec, max(min_sec, total_sec // max(1, max_clips))))
    if total_sec <= min_sec:
        clip_len = total_sec

    step = max(1, clip_len // 2)
    windows: list[tuple[int, int, float]] = []
    for start_s in range(0, max(1, total_sec - clip_len + 1), step):
        end_s = min(total_sec, start_s + clip_len)
        window_slice = combined[start_s:end_s] or [0.5]
        avg_energy = sum(window_slice) / len(window_slice)
        windows.append((start_s, end_s, avg_energy))

    windows.sort(key=lambda item: item[2], reverse=True)
    chosen: list[tuple[int, int, float]] = []
    for start_s, end_s, score in windows:
        overlaps = any(not (end_s <= cs or start_s >= ce) for cs, ce, _ in chosen)
        if not overlaps:
            chosen.append((start_s, end_s, score))
        if len(chosen) >= max_clips:
            break

    if not chosen:
        chosen = [(0, total_sec, 0.75)]

    segments = transcript_segments or []
    results: list[CandidateMoment] = []
    for idx, (start_s, end_s, energy) in enumerate(chosen, start=1):
        matching_text = " ".join(
            str(seg.get("text", "")).strip()
            for seg in segments
            if float(seg.get("end", 0)) >= start_s and float(seg.get("start", 0)) <= end_s
        ).strip()
        virality = max(68, min(99, int(round(65 + energy * 34))))
        hook = (
            matching_text[:140]
            if matching_text
            else f"High-energy visual & audio peak detected ({start_s}s–{end_s}s)."
        )
        results.append(
            CandidateMoment(
                title=f"Viral Highlight #{idx}",
                hook_text=hook,
                start_ms=start_s * 1000,
                end_ms=max(start_s * 1000 + 1000, end_s * 1000),
                virality_score=virality,
            )
        )
    return results


@lru_cache(maxsize=2)
def _get_whisper_model(model_name: str):
    return whisper.load_model(model_name)


def transcribe_audio_whisper(
    video_path: Path,
    work_dir: Path,
    has_audio: bool,
    model_name: str = "base",
) -> list[dict]:
    """Extract WAV audio via FFmpeg and transcribe with OpenAI Whisper."""
    if not has_audio:
        return []

    ffmpeg_bin = _resolve_bin(get_settings().ffmpeg_path)
    wav_path = work_dir / "audio_16k.wav"
    subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-i",
            str(video_path),
            "-vn",
            "-acodec",
            "pcm_s16le",
            "-ar",
            "16000",
            "-ac",
            "1",
            str(wav_path),
        ],
        capture_output=True,
        check=True,
    )
    model = _get_whisper_model(model_name)
    result = model.transcribe(str(wav_path), fp16=False)
    return list(result.get("segments") or [])


def _format_ass_time(seconds: float) -> str:
    total_cs = max(0, int(round(seconds * 100)))
    cs = total_cs % 100
    total_s = total_cs // 100
    s = total_s % 60
    total_m = total_s // 60
    m = total_m % 60
    h = total_m // 60
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def generate_ass_subtitles(
    segments: list[dict],
    output_path: Path,
    theme: str = "vice-neon",
    position: str = "bottom",
    fallback_text: str = "",
) -> Path:
    """Create a styled .ass subtitle file for kinetic burn-in."""
    colors = ASS_THEME_STYLES.get(theme, ASS_THEME_STYLES["vice-neon"])
    alignment, margin_v = ASS_ALIGNMENT.get(position, ASS_ALIGNMENT["bottom"])

    header = (
        "[Script Info]\n"
        "ScriptType: v4.00+\n"
        "PlayResX: 1080\n"
        "PlayResY: 1920\n"
        "WrapStyle: 2\n\n"
        "[V4+ Styles]\n"
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
        "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, "
        "Alignment, MarginL, MarginR, MarginV, Encoding\n"
        f"Style: ViceDefault,Arial,62,{colors['primary']},{colors['secondary']},{colors['outline']},&H80000000,"
        f"-1,0,0,0,100,100,1,0,1,4,2,{alignment},60,60,{margin_v},1\n\n"
        "[Events]\n"
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
    )

    lines: list[str] = []
    for seg in segments:
        text = str(seg.get("text", "")).strip().upper()
        if not text:
            continue
        start = _format_ass_time(float(seg.get("start", 0.0)))
        end = _format_ass_time(max(float(seg.get("end", 1.0)), float(seg.get("start", 0.0)) + 0.5))
        lines.append(f"Dialogue: 0,{start},{end},ViceDefault,,0,0,0,,{text}")

    if not lines and fallback_text.strip():
        lines.append(f"Dialogue: 0,0:00:00.00,0:00:05.00,ViceDefault,,0,0,0,,{fallback_text.strip().upper()}")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(header + "\n".join(lines) + "\n", encoding="utf-8")
    return output_path


def _escape_ass_path_for_ffmpeg(ass_path: Path) -> str:
    raw = ass_path.resolve().as_posix()
    return raw.replace(":", "\\:").replace("'", "\\'")


def render_clip(
    input_path: Path,
    output_path: Path,
    thumbnail_path: Path,
    start_ms: int,
    end_ms: int,
    aspect_ratio: str = "9:16",
    layout_preset: str = "full-bleed",
    ass_path: Path | None = None,
) -> None:
    """Slice, reframe (9:16 or 16:9), optionally burn ASS captions, and render MP4 + JPEG thumbnail."""
    ffmpeg_bin = _resolve_bin(get_settings().ffmpeg_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    thumbnail_path.parent.mkdir(parents=True, exist_ok=True)

    start_s = max(0.0, start_ms / 1000.0)
    duration_s = max(1.0, (end_ms - start_ms) / 1000.0)

    if aspect_ratio == "16:9":
        vf_parts = ["scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2"]
    elif layout_preset == "pillar-blur":
        vf_parts = [
            "split[bg][fg];"
            "[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20:5[b];"
            "[fg]scale=1080:-2[f];"
            "[b][f]overlay=(W-w)/2:(H-h)/2"
        ]
    else:
        vf_parts = ["scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"]

    if ass_path and ass_path.exists():
        escaped = _escape_ass_path_for_ffmpeg(ass_path)
        if layout_preset == "pillar-blur" and aspect_ratio == "9:16":
            vf_parts[0] = f"{vf_parts[0]},ass='{escaped}'"
        else:
            vf_parts.append(f"ass='{escaped}'")

    vf_filter = ",".join(vf_parts)

    cmd = [
        ffmpeg_bin,
        "-y",
        "-ss",
        f"{start_s:.3f}",
        "-t",
        f"{duration_s:.3f}",
        "-i",
        str(input_path),
        "-vf",
        vf_filter,
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "23",
        "-c:a",
        "aac",
        "-movflags",
        "+faststart",
        str(output_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg render failed: {proc.stderr[-400:]}")

    thumb_offset = max(0.0, duration_s / 2.0)
    subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-ss",
            f"{thumb_offset:.2f}",
            "-i",
            str(output_path),
            "-vframes",
            "1",
            "-q:v",
            "3",
            str(thumbnail_path),
        ],
        capture_output=True,
        check=False,
    )
