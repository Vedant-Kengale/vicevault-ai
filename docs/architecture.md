# VICEVAULT AI — Architecture Overview

## Overview

VICEVAULT AI transforms long-form GTA VI gameplay recordings, trailers, and Kick/gaming streams into vertical 9:16 short-form clips and 16:9 highlights ready for TikTok, YouTube Shorts, Instagram Reels, and Kick.

## Directory Layout

- **`frontend/`**: React.js (JavaScript) SPA powered by Vite, Tailwind CSS, React Router, Axios, Lucide React, and React Icons.
- **`backend/`**: Python FastAPI service with Uvicorn, Pydantic, SQLAlchemy, Supabase Python SDK, OpenCV, FFmpeg integration, and Whisper transcription.
- **`docs/`**: Technical architecture, API contracts, and operational guides.

## Planned Components

1. **Frontend Studio**: Dashboard, instant platform link importer (Kick, YouTube, TikTok, Instagram URLs), interactive timeline, transcript editor, virality score breakdown, 9:16 & 16:9 preview, caption customizer, and export queue.
2. **Backend API & Media Pipeline**:
   - FastAPI REST control plane & job orchestration
   - FFmpeg / FFprobe media extraction, scene slicing, 9:16 crop & animated subtitle burn-in
   - OpenCV visual/frame analysis
   - Whisper speech-to-text with word-level timestamps
3. **Database & Storage (Supabase)**: Auth, Postgres relational metadata (with Row-Level Security), and object storage for raw VODs and rendered clips.
