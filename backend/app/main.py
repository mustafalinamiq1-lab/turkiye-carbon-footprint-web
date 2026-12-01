"""FastAPI application entrypoint with OpenAPI docs, Redis/memory cache, security headers, and static UI."""

from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path
from typing import AsyncIterator

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from .api.routes import router as api_v1_router
from .core.cache import check_rate_limit
from .core.config import settings
from .db.database import SessionLocal, init_db
from .db.models import EmissionFactorVersionRecord
from .engine.registry import get_registry, list_available_versions

STATIC_DIR = Path(__file__).resolve().parents[1] / "static"


def _sync_factor_versions_to_db() -> None:
    db = SessionLocal()
    try:
        for version in list_available_versions():
            reg = get_registry(version)
            existing = db.get(EmissionFactorVersionRecord, reg.version)
            if existing is None:
                db.add(
                    EmissionFactorVersionRecord(
                        version=reg.version,
                        release_date=reg.release_date,
                        license=reg.license,
                        factor_count=len(reg),
                        description=reg.description,
                    )
                )
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    init_db()
    _sync_factor_versions_to_db()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Bilingual (TR/EN), transparent personal carbon footprint calculation API tailored to "
        "Türkiye lifestyle emissions (EVÇED electricity grid, IPCC fuels, Poore & Nemecek diet LCA). "
        "Supports stateless anonymous mode and KVKK (Law No. 6698) export/deletion."
    ),
    contact={
        "name": "Namig Mustafayev",
        "email": "namigmustafayev@stu.aydin.edu.tr",
    },
    license_info={"name": "MIT / Factor Registry CC BY 4.0"},
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept-Language"],
)


@app.middleware("http")
async def security_headers_and_rate_limit(request: Request, call_next) -> Response:
    if request.url.path.startswith("/api/") and request.url.path != "/api/v1/health":
        client_ip = request.client.host if request.client else "unknown"
        if not check_rate_limit(client_ip, settings.rate_limit_per_minute):
            return JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded. Please retry in a minute."},
            )

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    return response


app.include_router(api_v1_router)

if STATIC_DIR.is_dir():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/", include_in_schema=False)
def root() -> Response:
    index_file = STATIC_DIR / "index.html"
    if index_file.is_file():
        return FileResponse(str(index_file), headers={"Cache-Control": "no-store"})
    return JSONResponse(
        {
            "service": settings.app_name,
            "docs": "/docs",
            "openapi": "/openapi.json",
            "health": "/api/v1/health",
        }
    )
