# VICEVAULT AI

AI-powered GTA VI video clipping, gaming stream highlight detection, and short-form viral studio platform (TikTok, YouTube Shorts, Instagram Reels, and Kick).

## Project Structure

```text
vicevault-ai/
├── frontend/       # React.js + Vite + Tailwind CSS + React Router + Axios
├── backend/        # Python + FastAPI + Uvicorn + Supabase + OpenCV + FFmpeg + Whisper
├── docs/           # Architecture and setup documentation
├── README.md
├── .gitignore
└── .env.example
```

## Prerequisites

- **Node.js** `20+` and **npm** `10+`
- **Python** `3.11+`
- **Git**
- **FFmpeg & FFprobe** installed and available on `PATH` (required at runtime for video slicing, 9:16 reframing, and caption burn-in)

## Getting Started

### 1. Environment Variables

Copy `.env.example` to `.env` (and `frontend/.env.local` if desired) and fill in your credentials:

```powershell
Copy-Item .env.example .env
```

### 2. Frontend Development

```powershell
cd frontend
npm run dev
```

### 3. Backend Development

```powershell
cd backend
.\dev.ps1
```

Or activate manually and run Uvicorn:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Documentation

See [docs/architecture.md](docs/architecture.md) for system architecture and component details.
