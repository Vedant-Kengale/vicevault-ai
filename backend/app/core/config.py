from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_ENV_PATH = Path(__file__).resolve().parents[3] / ".env"

PLACEHOLDER_URLS = {"", "https://your-project-ref.supabase.co"}
PLACEHOLDER_KEYS = {"", "your-supabase-anon-key", "your-supabase-service-role-key"}


class Settings(BaseSettings):
    """Application settings loaded from environment / root .env file."""

    model_config = SettingsConfigDict(
        env_file=str(ROOT_ENV_PATH),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = "development"
    app_name: str = "VICEVAULT AI"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    supabase_storage_bucket: str = "vicevault-media"

    ffmpeg_path: str = "ffmpeg"
    ffprobe_path: str = "ffprobe"
    whisper_model: str = "base"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_supabase_configured(self) -> bool:
        return (
            self.supabase_url.strip() not in PLACEHOLDER_URLS
            and self.supabase_anon_key.strip() not in PLACEHOLDER_KEYS
        )

    @property
    def is_supabase_admin_configured(self) -> bool:
        return (
            self.is_supabase_configured
            and self.supabase_service_role_key.strip() not in PLACEHOLDER_KEYS
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
