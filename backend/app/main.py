from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.auth import router as auth_router
from app.api.routes.clips import router as clips_router
from app.api.routes.projects import router as projects_router
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title="VICEVAULT AI API",
    version="0.2.0",
    description="Backend API for VICEVAULT AI with Supabase auth, RLS-scoped storage, FFmpeg, OpenCV, and Whisper.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1")
app.include_router(projects_router, prefix="/api/v1")
app.include_router(clips_router, prefix="/api/v1")


@app.get("/health")
def health_check() -> dict[str, object]:
    """Basic readiness probe reporting non-secret configuration status."""
    return {
        "status": "ok",
        "service": "vicevault-ai-backend",
        "supabase_configured": settings.is_supabase_configured,
        "supabase_admin_configured": settings.is_supabase_admin_configured,
    }
