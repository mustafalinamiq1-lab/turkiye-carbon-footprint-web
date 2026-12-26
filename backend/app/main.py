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


_db_bootstrapped = False


def _ensure_db_ready() -> None:
    global _db_bootstrapped
    if _db_bootstrapped:
        return
    init_db()
    _sync_factor_versions_to_db()
    _db_bootstrapped = True


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    _ensure_db_ready()
    yield


_is_prod = settings.environment.lower() == "production"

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
    docs_url=None if _is_prod else "/docs",
    redoc_url=None if _is_prod else "/redoc",
    openapi_url=None if _is_prod else "/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept-Language"],
)

_AUTH_STRICT_PATHS = {
    "/api/v1/auth/register",
    "/api/v1/auth/resend-verification",
    "/api/v1/auth/forgot-password",
}
_AUTH_ATTEMPT_PATHS = {
    "/api/v1/auth/login",
    "/api/v1/auth/verify-email",
    "/api/v1/auth/reset-password",
}


def _client_ip(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for", "").strip()
    if xff:
        return xff.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


@app.middleware("http")
async def security_headers_and_rate_limit(request: Request, call_next) -> Response:
    _ensure_db_ready()
    path = request.url.path
    if path.startswith("/api/") and path != "/api/v1/health":
        ip = _client_ip(request)
        if not check_rate_limit(f"global:{ip}", settings.rate_limit_per_minute):
            return JSONResponse(
                status_code=429,
                content={"detail": "Çok fazla istek gönderildi. Lütfen bir dakika sonra tekrar deneyin."},
            )
        if _is_prod:
            if path in _AUTH_STRICT_PATHS and not check_rate_limit(f"auth-strict:{ip}", 6):
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Güvenlik nedeniyle çok fazla kayıt/kod isteği engellendi. 1 dakika sonra deneyin."},
                )
            if path in _AUTH_ATTEMPT_PATHS and not check_rate_limit(f"auth-try:{ip}", 12):
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Çok fazla giriş/doğrulama denemesi. 1 dakika sonra tekrar deneyin."},
                )
            if path == "/api/v1/study/sus" and request.method == "POST":
                if not check_rate_limit(f"sus:{ip}", 5):
                    return JSONResponse(
                        status_code=429,
                        content={"detail": "Kısa sürede çok fazla anket gönderimi algılandı."},
                    )
            if path == "/api/v1/ai/chat" and request.method == "POST":
                if not check_rate_limit(f"ai:{ip}", 30):
                    return JSONResponse(
                        status_code=429,
                        content={"detail": "KarbonAI hız sınırı aşıldı. Lütfen kısa süre sonra tekrar deneyin."},
                    )

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(self), microphone=(self), camera=(), payment=()"
    response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
    response.headers["Cross-Origin-Resource-Policy"] = "same-origin"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    if not path.startswith(("/docs", "/redoc")):
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline'; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; "
            "img-src 'self' data: blob:; "
            "connect-src 'self'; "
            "frame-ancestors 'none'; "
            "base-uri 'self'; "
            "form-action 'self'"
        )
    if path.startswith(("/api/v1/auth/", "/api/v1/privacy/", "/api/v1/admin/")):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
        response.headers["Pragma"] = "no-cache"
    return response


app.include_router(api_v1_router)

if STATIC_DIR.is_dir():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


_FRONTEND_PAGE_PATHS = (
    "/",
    "/what-if",
    "/hesaplama-dokumu",
    "/faktor-defteri",
    "/kiyaslama-kvkk",
    "/tez-metodoloji",
    "/hakkinda",
    "/karbon-ai",
    "/canli-konum",
)


def _serve_frontend_app() -> Response:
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


def _serve_standalone_admin_portal() -> Response:
    admin_file = STATIC_DIR / "admin.html"
    if admin_file.is_file():
        return FileResponse(
            str(admin_file),
            headers={
                "Cache-Control": "no-store, no-cache, must-revalidate",
                "X-Robots-Tag": "noindex, nofollow, noarchive",
            },
        )
    return JSONResponse(status_code=404, content={"detail": "Not Found"})


@app.get("/manifest.webmanifest", include_in_schema=False)
def pwa_manifest() -> Response:
    mf = STATIC_DIR / "manifest.webmanifest"
    if mf.is_file():
        return FileResponse(str(mf), media_type="application/manifest+json")
    return JSONResponse({"name": settings.app_name})


@app.get("/sw.js", include_in_schema=False)
def pwa_service_worker() -> Response:
    sw = STATIC_DIR / "sw.js"
    if sw.is_file():
        return FileResponse(
            str(sw),
            media_type="application/javascript",
            headers={"Cache-Control": "no-cache", "Service-Worker-Allowed": "/"},
        )
    return JSONResponse(status_code=404, content={"detail": "Not Found"})


for _page_path in _FRONTEND_PAGE_PATHS:
    app.add_api_route(_page_path, _serve_frontend_app, methods=["GET"], include_in_schema=False)

for _admin_route in {settings.admin_path, "/admin", "/yonetim"}:
    app.add_api_route(
        _admin_route,
        _serve_standalone_admin_portal,
        methods=["GET"],
        include_in_schema=False,
    )
