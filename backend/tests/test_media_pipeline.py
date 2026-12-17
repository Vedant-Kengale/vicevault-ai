from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

from fastapi.testclient import TestClient

from app.main import app
from app.services.media_processor import (
    detect_viral_moments,
    generate_ass_subtitles,
    probe_video,
    render_clip,
    validate_supported_link,
)


class MediaPipelineTests(unittest.TestCase):
    def test_validate_supported_link_accepts_kick_youtube_tiktok_instagram(self) -> None:
        self.assertEqual(
            validate_supported_link("https://kick.com/vicecity/videos/123")[1],
            "kick",
        )
        self.assertEqual(
            validate_supported_link("https://www.youtube.com/watch?v=abc")[1],
            "shorts",
        )
        self.assertEqual(
            validate_supported_link("https://www.tiktok.com/@user/video/999")[1],
            "tiktok",
        )
        self.assertEqual(
            validate_supported_link("https://www.instagram.com/reel/abc123/")[1],
            "reels",
        )
        with self.assertRaises(ValueError):
            validate_supported_link("https://example.com/video.mp4")

    def test_protected_media_routes_require_auth(self) -> None:
        client = TestClient(app)
        self.assertEqual(client.get("/api/v1/dashboard/summary").status_code, 401)
        self.assertEqual(client.get("/api/v1/projects").status_code, 401)
        self.assertEqual(client.get("/api/v1/clips").status_code, 401)
        self.assertEqual(
            client.post("/api/v1/projects/import-link", json={"source_url": "https://kick.com/a"}).status_code,
            401,
        )

    def test_real_ffmpeg_opencv_probe_detect_and_render_9_16_clip(self) -> None:
        ffmpeg_bin = shutil.which("ffmpeg")
        self.assertIsNotNone(ffmpeg_bin, "ffmpeg must be installed on PATH")

        with tempfile.TemporaryDirectory() as tmp:
            tmp_dir = Path(tmp)
            source_mp4 = tmp_dir / "synthetic.mp4"
            ass_path = tmp_dir / "captions.ass"
            out_mp4 = tmp_dir / "rendered_vertical.mp4"
            out_thumb = tmp_dir / "thumb.jpg"

            # Generate a 3-second 1280x720 test clip with sine audio via FFmpeg
            subprocess.run(
                [
                    ffmpeg_bin,
                    "-y",
                    "-f",
                    "lavfi",
                    "-i",
                    "testsrc=duration=3:size=1280x720:rate=30",
                    "-f",
                    "lavfi",
                    "-i",
                    "sine=frequency=440:duration=3",
                    "-c:v",
                    "libx264",
                    "-c:a",
                    "aac",
                    "-shortest",
                    str(source_mp4),
                ],
                check=True,
                capture_output=True,
            )

            meta = probe_video(source_mp4)
            self.assertGreaterEqual(meta.duration_sec, 2.5)
            self.assertEqual(meta.width, 1280)
            self.assertEqual(meta.height, 720)
            self.assertTrue(meta.has_audio)

            moments = detect_viral_moments(source_mp4, meta, min_sec=2, max_sec=3, max_clips=1)
            self.assertEqual(len(moments), 1)

            generate_ass_subtitles(
                segments=[{"start": 0.0, "end": 2.5, "text": "VICEVAULT TEST CLIP"}],
                output_path=ass_path,
                theme="vice-neon",
                position="bottom",
            )
            self.assertTrue(ass_path.exists())

            render_clip(
                input_path=source_mp4,
                output_path=out_mp4,
                thumbnail_path=out_thumb,
                start_ms=0,
                end_ms=2500,
                aspect_ratio="9:16",
                ass_path=ass_path,
            )

            rendered_meta = probe_video(out_mp4)
            self.assertEqual(rendered_meta.width, 1080)
            self.assertEqual(rendered_meta.height, 1920)
            self.assertTrue(out_thumb.exists())


if __name__ == "__main__":
    unittest.main()
