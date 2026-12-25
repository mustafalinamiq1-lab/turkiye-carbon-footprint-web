"""Application configuration loaded from environment variables."""

from __future__ import annotations

import os
import tempfile
from dataclasses import dataclass
from pathlib import Path


def normalize_database_url(raw_url: str) -> str:
    """Normalize Render/Neon/Supabase postgres:// URLs to SQLAlchemy 2.0 psycopg3 driver."""
    url = raw_url.strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://") :]
    if url.startswith("postgresql://") and "+psycopg" not in url.split("://", 1)[0]:
        return "postgresql+psycopg://" + url[len("postgresql://") :]
    return url


def _default_database_url() -> str:
    env_url = os.getenv("DATABASE_URL", "").strip()
    if env_url:
        return normalize_database_url(env_url)
    # Vercel Serverless mounts /var/task read-only; OS temp dir (/tmp on Linux) is writable.
    if os.getenv("VERCEL") or os.getenv("VERCEL_ENV"):
        tmp_db = (Path(tempfile.gettempdir()) / "karbontr.db").as_posix()
        return f"sqlite:///{tmp_db}"
    return "sqlite:///./carbon_footprint.db"


@dataclass(frozen=True)
class Settings:
    app_name: str = "Türkiye Personal Carbon Footprint API"
    app_version: str = "1.0.0"
    environment: str = os.getenv(
        "ENVIRONMENT", "production" if (os.getenv("VERCEL") or os.getenv("VERCEL_ENV")) else "development"
    )
    database_url: str = _default_database_url()
    redis_url: str = os.getenv("REDIS_URL", "")
    jwt_secret_key: str = os.getenv(
        "JWT_SECRET_KEY", "dev-only-change-in-production-min-32-bytes-secret"
    )
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = int(os.getenv("JWT_EXPIRE_MINUTES", "1440"))
    cors_origins: tuple[str, ...] = tuple(
        o.strip()
        for o in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://localhost:3000,http://localhost:8080"
        ).split(",")
        if o.strip()
    )
    osrm_base_url: str = os.getenv("OSRM_BASE_URL", "https://router.project-osrm.org")
    ors_api_key: str = os.getenv("ORS_API_KEY", "")
    rate_limit_per_minute: int = int(os.getenv("RATE_LIMIT_PER_MINUTE", "120"))
    # Real transactional email providers (HTTPS Webhook/Apps Script, Brevo, Resend, or SMTP)
    mail_webhook_url: str = os.getenv("MAIL_WEBHOOK_URL", "").strip()
    mail_webhook_secret: str = os.getenv("MAIL_WEBHOOK_SECRET", "").strip()
    brevo_api_key: str = os.getenv("BREVO_API_KEY", "").strip()
    resend_api_key: str = os.getenv("RESEND_API_KEY", "").strip()
    smtp_host: str = os.getenv("SMTP_HOST", "").strip()
    smtp_port: int = int(os.getenv("SMTP_PORT", "587"))
    smtp_user: str = os.getenv("SMTP_USER", "").strip()
    smtp_pass: str = os.getenv("SMTP_PASS", "").strip()
    mail_from_name: str = os.getenv("MAIL_FROM_NAME", "KarbonTR").strip()
    mail_from_email: str = os.getenv("MAIL_FROM_EMAIL", "onboarding@resend.dev").strip()
    # Optional LLM API keys for KarbonAI Copilot (grounded scientific engine always runs even without keys)
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "").strip()
    admin_emails: tuple[str, ...] = tuple(
        e.strip().lower()
        for e in os.getenv(
            "ADMIN_EMAILS",
            "mustafalinamiq1@gmail.com,namigmustafayev@stu.aydin.edu.tr",
        ).split(",")
        if e.strip()
    )
    admin_path: str = "/" + os.getenv("ADMIN_PATH", "yonetim").strip().strip("/")

    def active_email_provider(self) -> str:
        if self.mail_webhook_url:
            return "gmail_relay"
        if self.brevo_api_key:
            return "brevo"
        if self.resend_api_key:
            return "resend"
        if self.smtp_host and self.smtp_user and self.smtp_pass:
            return "smtp"
        return "in_app_preview"


settings = Settings()
