from fastapi import FastAPI

app = FastAPI(
    title="VICEVAULT AI API",
    version="0.1.0",
    description="Backend initialization stub for VICEVAULT AI.",
)


@app.get("/health")
def health_check() -> dict[str, str]:
    """Basic readiness probe for initialization verification."""
    return {"status": "ok", "service": "vicevault-ai-backend"}
