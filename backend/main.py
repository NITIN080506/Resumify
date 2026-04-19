from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

try:
    from .api.routes import router
except ImportError:
    from api.routes import router

app = FastAPI(title="Resumify ATS Analyzer")


def _build_allowed_origins() -> list[str]:
    origins = {
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    }

    frontend_url = os.getenv("FRONTEND_URL", "").strip()
    if frontend_url:
        origins.add(frontend_url.rstrip("/"))

    extra_origins = os.getenv("CORS_ORIGINS", "").strip()
    if extra_origins:
        for origin in extra_origins.split(","):
            cleaned = origin.strip().rstrip("/")
            if cleaned:
                origins.add(cleaned)

    return sorted(origins)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_build_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

@app.get("/")
def root():
    return {"message": "API is running"}