"""SQLAlchemy 2.0 ORM models following KVKK data minimisation."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from sqlalchemy import JSON, Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    """Minimal user account — email, password hash, display name, language, and verification state."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    display_name: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    preferred_language: Mapped[str] = mapped_column(String(5), nullable=False, default="tr")
    email_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_admin: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    verification_code: Mapped[str | None] = mapped_column(String(12), nullable=True)
    reset_code: Mapped[str | None] = mapped_column(String(12), nullable=True)
    reset_code_expires_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    kvkk_consent_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)

    calculations: Mapped[list["CalculationRecord"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )


class CalculationRecord(Base):
    """Saved footprint calculation for authenticated users (anonymous runs are never persisted)."""

    __tablename__ = "calculation_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    label: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    registry_version: Mapped[str] = mapped_column(String(20), nullable=False)
    total_annual_t_co2e: Mapped[float] = mapped_column(Float, nullable=False)
    rss_low_annual_t_co2e: Mapped[float] = mapped_column(Float, nullable=False)
    rss_high_annual_t_co2e: Mapped[float] = mapped_column(Float, nullable=False)
    input_payload: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    result_payload: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, index=True)

    user: Mapped["User"] = relationship(back_populates="calculations")


class EmissionFactorVersionRecord(Base):
    """Relational audit table tracking synced emission-factor registry releases."""

    __tablename__ = "emission_factor_versions"

    version: Mapped[str] = mapped_column(String(20), primary_key=True)
    release_date: Mapped[str] = mapped_column(String(20), nullable=False)
    license: Mapped[str] = mapped_column(String(40), nullable=False)
    factor_count: Mapped[int] = mapped_column(Integer, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    synced_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class SusStudyResponse(Base):
    """Anonymous System Usability Scale (SUS, Brooke 1996) & C4 usefulness survey record."""

    __tablename__ = "sus_study_responses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    participant_code: Mapped[str] = mapped_column(String(32), nullable=False, default="ANON")
    role_group: Mapped[str] = mapped_column(String(40), nullable=False, default="student")
    language: Mapped[str] = mapped_column(String(5), nullable=False, default="tr")
    q1: Mapped[int] = mapped_column(Integer, nullable=False)
    q2: Mapped[int] = mapped_column(Integer, nullable=False)
    q3: Mapped[int] = mapped_column(Integer, nullable=False)
    q4: Mapped[int] = mapped_column(Integer, nullable=False)
    q5: Mapped[int] = mapped_column(Integer, nullable=False)
    q6: Mapped[int] = mapped_column(Integer, nullable=False)
    q7: Mapped[int] = mapped_column(Integer, nullable=False)
    q8: Mapped[int] = mapped_column(Integer, nullable=False)
    q9: Mapped[int] = mapped_column(Integer, nullable=False)
    q10: Mapped[int] = mapped_column(Integer, nullable=False)
    sus_score: Mapped[float] = mapped_column(Float, nullable=False)
    recommendation_usefulness: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    transparency_rating: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    kvkk_comfort: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    comment: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, index=True)


class SiteConfigRecord(Base):
    """Dynamic admin-controlled feature flags, announcement banner, and custom extra modules."""

    __tablename__ = "site_config"

    key: Mapped[str] = mapped_column(String(64), primary_key=True)
    value_json: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)
    updated_by: Mapped[str] = mapped_column(String(255), nullable=False, default="system")
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)


class AdminAuditLog(Base):
    """Immutable audit trail of all privileged actions executed in the standalone Admin Console."""

    __tablename__ = "admin_audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    actor_email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    action: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    target: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    details: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, index=True)
