"""FastAPI REST API routes (v1): anonymous calculation, factors, what-if, exports, auth, KVKK."""

from __future__ import annotations

import csv
import hmac
import io
import os
import secrets
import statistics
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from ..core.cache import cache_backend_name, cache_get_json, cache_set_json
from ..core.config import settings
from ..core.security import create_access_token, decode_access_token, hash_password, verify_password
from ..db.database import get_db
from ..db.models import AdminAuditLog, CalculationRecord, SiteConfigRecord, SusStudyResponse, User
from ..engine.calculator import calculate_footprint
from ..engine.recommendations import apply_what_if
from ..engine.registry import DEFAULT_REGISTRY_VERSION, get_registry, list_available_versions
from ..schemas.api_schemas import (
    AdminAnnouncementRequest,
    AdminCreateUserRequest,
    AdminCustomModuleRequest,
    AdminFlagsUpdateRequest,
    AdminUpdateUserRequest,
    AiChatRequest,
    AuthTokenResponse,
    CalculationRequest,
    ExportRequest,
    ForgotPasswordRequest,
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
    RouteDistanceRequest,
    SaveCalculationRequest,
    SavedCalculationSummary,
    SusSubmitRequest,
    UserProfileResponse,
    VerifyEmailRequest,
    WhatIfRequest,
)
from ..services.ai_copilot import run_ai_copilot
from ..services.ai_nlp_model import MODEL_STATS
from ..services.exporter import generate_csv_report, generate_pdf_report
from ..services.live_climate import get_city_live_climate, get_turkiye_national_data
from ..services.location_intelligence import (
    TURKIYE_DISTRICTS,
    generate_daily_quality_report,
    get_location_intelligence,
    get_widget_summary,
)
from ..services.mailer import (
    generate_code,
    send_password_reset_email_detailed,
    send_verification_email_detailed,
)
from ..services.routing import estimate_route_distance_km
from ..services.turkiye_provinces import TURKIYE_PROVINCES_LIST

router = APIRouter(prefix="/api/v1")
bearer_scheme = HTTPBearer(auto_error=False)


DEFAULT_FEATURE_FLAGS: dict[str, bool] = {
    "live_telemetry_bar": True,
    "turkiye_map_81": True,
    "national_data_center": True,
    "radar_chart": True,
    "karbon_ai": True,
    "monte_carlo": True,
    "climate_passport_png": True,
    "sus_survey": True,
    "live_ticker": True,
    "allow_registrations": True,
}

DEFAULT_ANNOUNCEMENT: dict[str, Any] = {
    "enabled": False,
    "text": "",
    "variant": "emerald",
}


def _is_effective_admin(user: User) -> bool:
    return bool(user.is_admin or user.email.strip().lower() in settings.admin_emails)


def _build_user_profile(user: User) -> UserProfileResponse:
    return UserProfileResponse(
        id=user.id,
        email=user.email,
        display_name=user.display_name,
        preferred_language=user.preferred_language,
        email_verified=user.email_verified,
        is_admin=_is_effective_admin(user),
        kvkk_consent_at=user.kvkk_consent_at,
        created_at=user.created_at,
    )


def _load_site_config(db: Session) -> dict[str, Any]:
    rows = {r.key: r.value_json for r in db.query(SiteConfigRecord).all()}
    flags = dict(DEFAULT_FEATURE_FLAGS)
    stored_flags = rows.get("feature_flags")
    if isinstance(stored_flags, dict):
        for k, v in stored_flags.items():
            if k in flags:
                flags[k] = bool(v)

    ann = dict(DEFAULT_ANNOUNCEMENT)
    stored_ann = rows.get("announcement")
    if isinstance(stored_ann, dict):
        ann.update(
            {
                "enabled": bool(stored_ann.get("enabled", False)),
                "text": str(stored_ann.get("text", ""))[:280],
                "variant": str(stored_ann.get("variant", "emerald")),
            }
        )

    raw_mods = rows.get("custom_modules", {})
    mods = raw_mods.get("items", []) if isinstance(raw_mods, dict) else []
    if not isinstance(mods, list):
        mods = []

    return {
        "flags": flags,
        "announcement": ann,
        "custom_modules": mods,
    }


def _save_site_config_key(db: Session, key: str, value: dict[str, Any], actor_email: str) -> None:
    rec = db.get(SiteConfigRecord, key)
    if rec is None:
        rec = SiteConfigRecord(key=key, value_json=value, updated_by=actor_email)
        db.add(rec)
    else:
        rec.value_json = value
        rec.updated_by = actor_email
        rec.updated_at = datetime.now(timezone.utc)
    db.commit()


_DELETED_USER_KEYS: set[tuple[int, str]] = set()


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required."
        )
    try:
        payload = decode_access_token(credentials.credentials)
        user_id = int(payload["sub"])
        email_claim = str(payload.get("email") or "").strip().lower()
        name_claim = str(payload.get("name") or "").strip()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token."
        ) from exc

    user = db.get(User, user_id)
    if (
        user is None
        and email_claim
        and (user_id, email_claim) not in _DELETED_USER_KEYS
        and os.environ.get("VERCEL") == "1"
        and "sqlite" in settings.database_url
    ):
        # On Vercel serverless cold starts, /tmp SQLite resets across instances;
        # gracefully rehydrate verified JWT sessions so users are never logged out mid-chat.
        existing_by_email = db.query(User).filter(User.email == email_claim).first()
        if existing_by_email is not None:
            return existing_by_email
        user = User(
            id=user_id,
            email=email_claim,
            password_hash=hash_password(secrets.token_urlsafe(24)),
            display_name=name_claim or email_claim.split("@")[0],
            preferred_language="tr",
            email_verified=True,
            is_admin=email_claim in settings.admin_emails,
        )
        db.add(user)
        try:
            db.commit()
            db.refresh(user)
        except Exception:
            db.rollback()
            user = db.query(User).filter(User.email == email_claim).first()
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found.")
    return user


def get_optional_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User | None:
    """Return authenticated User when a valid Bearer token is supplied, or None for anonymous mode."""
    if credentials is None:
        return None
    try:
        return get_current_user(credentials=credentials, db=db)
    except HTTPException:
        return None


def get_admin_user(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    if not _is_effective_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required.",
        )
    if not user.is_admin:
        user.is_admin = True
        db.commit()
        db.refresh(user)
    return user


# --- Health & Public Dynamic Site Config ---


@router.get("/site-config", tags=["System"])
def public_site_config(db: Session = Depends(get_db)) -> dict[str, Any]:
    """Public read-only active feature flags, optional site announcement banner, and custom modules."""
    return _load_site_config(db)


@router.get("/health", tags=["System"])
def health_check() -> dict[str, Any]:
    versions = list_available_versions()
    return {
        "status": "ok",
        "database": "postgresql" if "postgresql" in settings.database_url else "sqlite",
        "default_factor_version": DEFAULT_REGISTRY_VERSION,
        "available_factor_versions": versions,
        "anonymous_mode_supported": True,
        "cache_backend": cache_backend_name(),
        "email_provider": settings.active_email_provider(),
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
    }


# --- Emission-Factor Registry ---


@router.get("/factors/versions", tags=["Emission Factors"])
def list_factor_versions() -> dict[str, Any]:
    cached = cache_get_json("factors:versions")
    if cached is not None:
        return cached
    versions = []
    for v in list_available_versions():
        reg = get_registry(v)
        versions.append(reg.to_metadata_dict())
    payload = {"default_version": DEFAULT_REGISTRY_VERSION, "versions": versions}
    cache_set_json("factors:versions", payload, ttl_seconds=600)
    return payload


@router.get("/factors", tags=["Emission Factors"])
def get_factors(
    version: str = Query(default=DEFAULT_REGISTRY_VERSION, pattern=r"^v[0-9]{4}\.[0-9]+$"),
    category: str | None = Query(default=None),
) -> dict[str, Any]:
    cache_key = f"factors:{version}:{category or 'all'}"
    cached = cache_get_json(cache_key)
    if cached is not None:
        return cached
    try:
        reg = get_registry(version)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    factors = [f.to_dict() for f in reg.list_all(category=category)]
    payload = {
        "metadata": reg.to_metadata_dict(),
        "factors": factors,
    }
    cache_set_json(cache_key, payload, ttl_seconds=600)
    return payload


@router.get("/factors/{factor_id}", tags=["Emission Factors"])
def get_single_factor(
    factor_id: str,
    version: str = Query(default=DEFAULT_REGISTRY_VERSION, pattern=r"^v[0-9]{4}\.[0-9]+$"),
) -> dict[str, Any]:
    try:
        reg = get_registry(version)
        return reg.get(factor_id).to_dict()
    except (FileNotFoundError, KeyError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


# --- Stateless / Anonymous Carbon Calculation (KVKK Privacy-by-Design) ---


@router.post("/calculate", tags=["Calculation"])
def calculate_anonymous(req: CalculationRequest) -> dict[str, Any]:
    """Stateless personal carbon calculation. Stores zero user data (KVKK anonymous mode)."""
    try:
        result = calculate_footprint(req.to_engine_input())
        return result.to_dict()
    except (FileNotFoundError, ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc



@router.post("/calculate/what-if", tags=["Calculation"])
def calculate_what_if(req: WhatIfRequest) -> dict[str, Any]:
    """Apply selected mitigation actions and return full recalculated footprint and savings."""
    try:
        res = apply_what_if(req.calculation.to_engine_input(), req.action_ids)
        return res.to_dict()
    except (FileNotFoundError, ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc



@router.post("/calculate/scenarios", tags=["Calculation"])
def calculate_multi_scenarios(req: CalculationRequest) -> dict[str, Any]:
    """Multi-scenario comparative simulation studio (S0 Baseline, S1 Quick Wins, S2 Balanced 2030, S3 Paris Net-Zero)."""
    try:
        base_in = req.to_engine_input()
        base_res = calculate_footprint(base_in)
        avail = {r.id for r in base_res.recommendations}

        presets = [
            (
                "baseline",
                "S0 · Mevcut Durum",
                "S0 · Current Baseline",
                "Değişiklik yapılmadan mevcut yıllık emisyon profiliniz.",
                [],
            ),
            (
                "quick_wins",
                "S1 · Hızlı Başlangıç (0–Düşük Maliyet)",
                "S1 · Quick Wins (Low Cost)",
                "Termostat/yalıtım, kırmızı et azaltımı, araç paylaşımı ve geri dönüşüm.",
                [
                    "heating_thermostat_insulation",
                    "diet_reduce_red_meat",
                    "carpool_commute",
                    "waste_recycle_compost",
                    "electricity_efficiency_15pct",
                ],
            ),
            (
                "balanced_2030",
                "S2 · Dengeli 2030 Geçişi",
                "S2 · Balanced 2030 Transition",
                "Toplu taşıma + yeşil elektrik (%80) + yalıtım + YHT tren + azaltılmış et.",
                [
                    "shift_car_50pct_public_transit",
                    "switch_green_electricity_80pct",
                    "heating_thermostat_insulation",
                    "replace_domestic_flights_yht",
                    "diet_reduce_red_meat",
                    "waste_recycle_compost",
                ],
            ),
            (
                "paris_netzero",
                "S3 · Paris 1.5°C Maksimum Dönüşüm",
                "S3 · Paris 1.5°C Maximum",
                "Elektrikli araç (BEV) + %80 yeşil tarife + bitkisel beslenme + YHT + tam ayrıştırma.",
                [
                    "switch_car_to_ev",
                    "switch_green_electricity_80pct",
                    "heating_thermostat_insulation",
                    "replace_coal_with_natural_gas",
                    "replace_domestic_flights_yht",
                    "reduce_international_flights",
                    "diet_plant_based",
                    "waste_recycle_compost",
                ],
            ),
        ]

        out: list[dict[str, Any]] = []
        base_t = base_res.total_annual_t_co2e
        for sid, title_tr, title_en, desc_tr, cand_ids in presets:
            use_ids = [aid for aid in cand_ids if aid in avail]
            if sid == "baseline" or not use_ids:
                sim_t = base_t
                saved_t = 0.0
                red_pct = 0.0
                cats = {c.category: round(c.annual_t_co2e, 3) for c in base_res.categories}
                applied: list[str] = []
            else:
                wif = apply_what_if(base_in, use_ids)
                sim_t = wif.new_annual_t_co2e
                saved_t = wif.saved_annual_t_co2e
                red_pct = wif.reduction_pct
                cats = {c.category: round(c.annual_t_co2e, 3) for c in wif.new_result.categories}
                applied = wif.applied_action_ids

            # Estimate realistic annual TL energy/fuel savings alongside CO2e savings
            est_tl = round(saved_t * 4850.0) if saved_t > 0 else 0
            out.append(
                {
                    "id": sid,
                    "title_tr": title_tr,
                    "title_en": title_en,
                    "description_tr": desc_tr,
                    "applied_action_ids": applied,
                    "annual_t_co2e": round(sim_t, 3),
                    "saved_t_co2e": round(saved_t, 3),
                    "reduction_pct": round(red_pct, 1),
                    "trees_saved_per_year": round(saved_t * 1000.0 / 22.0),
                    "cumulative_25yr_saved_t": round(saved_t * 25.0, 1),
                    "estimated_annual_savings_try": est_tl,
                    "paris_compliant": sim_t <= 2.0,
                    "paris_ratio": round(sim_t / 2.0, 2),
                    "categories_t": cats,
                }
            )
        return {"registry_version": base_res.registry_version, "baseline_t": round(base_t, 3), "scenarios": out}
    except (FileNotFoundError, ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc



@router.get("/geo/cities", tags=["Calculation"])
def list_turkiye_cities() -> dict[str, Any]:
    """Return all 81 provinces of Türkiye (01 Adana .. 81 Düzce) with HDD, GEPA solar, and SVG coords."""
    return {"count": len(TURKIYE_PROVINCES_LIST), "cities": TURKIYE_PROVINCES_LIST}


@router.get("/live/climate", tags=["Live Climate Data"])
def live_climate_telemetry(city: str = Query(default="ankara")) -> dict[str, Any]:
    """Real-time free Open-Meteo/MET Norway weather + European AQI/PM2.5 + NOAA global CO₂ ppm for any of 81 provinces."""
    return get_city_live_climate(city)


@router.get("/live/turkiye-national", tags=["Live Climate Data"])
def live_turkiye_national_telemetry() -> dict[str, Any]:
    """Live Daily (7d), Monthly (12m), and Annual (10y World Bank) Türkiye national climate & emissions telemetry."""
    return get_turkiye_national_data()


@router.get("/live/districts", tags=["Live Climate Data"])
def live_turkiye_districts() -> dict[str, Any]:
    """Return 48+ major Türkiye districts (ilçe) for district-level weather, AQI & walking intelligence."""
    return {"count": len(TURKIYE_DISTRICTS), "districts": TURKIYE_DISTRICTS}


@router.get("/live/location-intel", tags=["Live Climate Data"])
def live_location_intelligence(
    lat: float | None = Query(default=None, ge=35.0, le=43.0),
    lon: float | None = Query(default=None, ge=25.0, le=46.0),
    district: str | None = Query(default=None),
) -> dict[str, Any]:
    """Exact GPS or district-level live weather, AQI (EAQI/PM2.5/NO2/O3), cleanest-air area & top walking spots."""
    return get_location_intelligence(lat=lat, lon=lon, district_id=district)


@router.post("/live/daily-report", tags=["Live Climate Data"])
def live_daily_quality_report(payload: dict[str, Any]) -> dict[str, Any]:
    """Generate End-of-Day Visited Locations Air Quality & Mobility Carbon Report from today's stops."""
    stops = payload.get("stops") if isinstance(payload, dict) else []
    if not isinstance(stops, list):
        stops = []
    return generate_daily_quality_report(stops[:100])


@router.get("/live/widget-summary", tags=["Live Climate Data"])
def live_widget_summary(
    lat: float | None = Query(default=None, ge=35.0, le=43.0),
    lon: float | None = Query(default=None, ge=25.0, le=46.0),
    district: str | None = Query(default=None),
) -> dict[str, Any]:
    """Compact JSON payload designed for iOS WidgetKit Lock Screen & Android AppWidget."""
    return get_widget_summary(lat=lat, lon=lon, district_id=district)


@router.post("/calculate/ablation", tags=["Calculation"])
def calculate_grid_ablation(req: CalculationRequest) -> dict[str, Any]:
    """Live Türkiye EVÇED grid-boundary ablation (LV vs MV vs Production vs EU-27 average)."""
    modes = [
        ("consumption_lv", "electricity_tr_consumption_lv", "EVÇED Alçak Gerilim (T&D dahil)", "EVÇED Low-Voltage (incl. T&D)"),
        ("consumption_mv", "electricity_tr_consumption_mv", "EVÇED Orta Gerilim", "EVÇED Medium-Voltage"),
        ("production", "electricity_tr_production", "EVÇED Üretim Noktası", "EVÇED Generation-Only"),
        ("eu_reference", "electricity_eu_average_ref", "AB-27 Ortalaması (Yabancı Araç)", "EU-27 Average (Foreign Tool)"),
    ]
    rows: list[dict[str, Any]] = []
    base_total: float | None = None
    base_elec: float | None = None
    try:
        factor_ver = req.options.factor_version
        reg = get_registry(factor_ver)
        for mode_id, factor_id, label_tr, label_en in modes:
            eng_in = req.to_engine_input()
            eng_in.electricity.grid_accounting_mode = mode_id
            res = calculate_footprint(eng_in)
            elec_cat = next((c for c in res.categories if c.category == "electricity"), None)
            elec_kg = elec_cat.annual_kg_co2e if elec_cat else 0.0
            ef_val = reg.get(factor_id).value
            if base_total is None:
                base_total = res.total_annual_kg_co2e
                base_elec = elec_kg
            delta_total_kg = res.total_annual_kg_co2e - base_total
            delta_elec_pct = ((elec_kg - (base_elec or 0.0)) / base_elec * 100.0) if (base_elec and base_elec > 0) else 0.0
            rows.append(
                {
                    "mode": mode_id,
                    "factor_id": factor_id,
                    "label_tr": label_tr,
                    "label_en": label_en,
                    "grid_factor_kg_per_kwh": ef_val,
                    "electricity_kg": round(elec_kg, 2),
                    "total_annual_t_co2e": round(res.total_annual_t_co2e, 4),
                    "delta_total_kg": round(delta_total_kg, 2),
                    "delta_electricity_pct": round(delta_elec_pct, 2),
                }
            )
    except (FileNotFoundError, ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {"registry_version": factor_ver, "scenarios": rows}


@router.post("/route-distance", tags=["Calculation"])
async def route_distance(req: RouteDistanceRequest) -> dict[str, Any]:
    """Optional OSRM route-distance helper with automatic fallback."""
    return await estimate_route_distance_km(
        req.origin_lat, req.origin_lon, req.dest_lat, req.dest_lon
    )


# --- Exports (CSV / PDF — works in Anonymous Mode) ---


@router.post("/exports/csv", tags=["Exports"])
def export_csv(req: ExportRequest) -> Response:
    result = calculate_footprint(req.calculation.to_engine_input())
    csv_bytes = generate_csv_report(result, language=req.language)
    return Response(
        content=csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="karbon-ayak-izi-raporu.csv"'},
    )


@router.post("/exports/pdf", tags=["Exports"])
def export_pdf(req: ExportRequest) -> Response:
    result = calculate_footprint(req.calculation.to_engine_input())
    pdf_bytes = generate_pdf_report(result, language=req.language)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="karbon-ayak-izi-raporu.pdf"'},
    )


# --- Authentication (Optional Account Mode) ---


@router.post("/auth/register", response_model=AuthTokenResponse, status_code=201, tags=["Auth"])
def register(req: RegisterRequest, db: Session = Depends(get_db)) -> AuthTokenResponse:
    if not req.kvkk_accepted:
        raise HTTPException(
            status_code=400,
            detail="Explicit KVKK consent is required to store account data. Use anonymous mode instead.",
        )
    email_norm = req.email.strip().lower()
    is_admin_email = email_norm in settings.admin_emails
    cfg = _load_site_config(db)
    if not cfg["flags"].get("allow_registrations", True) and not is_admin_email:
        raise HTTPException(
            status_code=403,
            detail="Yeni kullanıcı kayıtları yönetici tarafından geçici olarak durdurulmuştur.",
        )
    existing = db.query(User).filter(User.email == email_norm).first()
    if existing is not None:
        raise HTTPException(status_code=409, detail="Email is already registered.")

    code = generate_code()
    is_prod = settings.environment.lower() == "production"
    no_external_mailer = settings.active_email_provider() == "in_app_preview"
    # In production without an external SMTP/API relay configured, activate account cleanly
    # without ever exposing or leaking a verification code on the login/registration screen.
    auto_verify_prod = is_prod and no_external_mailer

    user = User(
        email=email_norm,
        password_hash=hash_password(req.password),
        display_name=req.display_name.strip(),
        preferred_language=req.preferred_language,
        email_verified=True if auto_verify_prod else False,
        is_admin=is_admin_email,
        verification_code=None if auto_verify_prod else code,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    _DELETED_USER_KEYS.discard((user.id, email_norm))

    if auto_verify_prod:
        delivery, delivery_err = "instant_verified", None
    else:
        delivery, delivery_err = send_verification_email_detailed(
            user.email, user.display_name, code, user.preferred_language
        )
    token = create_access_token(user.id, user.email, user.display_name or "")
    return AuthTokenResponse(
        access_token=token,
        user=_build_user_profile(user),
        verification_delivery=delivery,
        verification_error=delivery_err,
        preview_verification_code=(
            code if (delivery == "in_app_preview" and not is_prod) else None
        ),
    )


@router.post("/auth/verify-email", response_model=UserProfileResponse, tags=["Auth"])
def verify_email(
    req: VerifyEmailRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserProfileResponse:
    if user.email_verified:
        return _build_user_profile(user)
    if not user.verification_code or not hmac.compare_digest(
        req.code.strip(), user.verification_code
    ):
        raise HTTPException(status_code=400, detail="Invalid verification code.")
    user.email_verified = True
    user.verification_code = None
    db.commit()
    db.refresh(user)
    return _build_user_profile(user)


@router.post("/auth/resend-verification", tags=["Auth"])
def resend_verification(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Generate and resend a fresh 6-digit verification email for the authenticated user."""
    if user.email_verified:
        return {"status": "already_verified", "delivery": "none"}
    is_prod = settings.environment.lower() == "production"
    if is_prod and settings.active_email_provider() == "in_app_preview":
        user.email_verified = True
        user.verification_code = None
        db.commit()
        return {"status": "already_verified", "delivery": "instant_verified"}
    code = generate_code()
    user.verification_code = code
    db.commit()
    delivery, delivery_err = send_verification_email_detailed(
        user.email, user.display_name, code, user.preferred_language
    )
    return {
        "status": "failed" if delivery == "delivery_failed" else "sent",
        "delivery": delivery,
        "error": delivery_err,
        "preview_verification_code": (
            code if (delivery == "in_app_preview" and not is_prod) else None
        ),
    }


@router.post("/auth/forgot-password", tags=["Auth"])
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)) -> dict[str, Any]:
    email_norm = req.email.strip().lower()
    is_prod = settings.environment.lower() == "production"
    provider = settings.active_email_provider()
    if is_prod and provider == "in_app_preview":
        return {
            "status": "direct_reset_available",
            "mode": "direct_reset",
            "message": "Harici e-posta sunucusu olmadan yeni şifrenizi doğrudan belirleyebilirsiniz.",
            "delivery": "direct_reset",
            "error": None,
            "preview_reset_code": None,
        }
    user = db.query(User).filter(User.email == email_norm).first()
    if user is None:
        return {
            "status": "ok",
            "mode": "email_code",
            "message": "If an account exists for that email, a reset code has been sent.",
            "delivery": provider,
            "error": None,
            "preview_reset_code": None,
        }
    code = generate_code()
    user.reset_code = code
    user.reset_code_expires_at = datetime.now(timezone.utc) + timedelta(minutes=15)
    db.commit()
    delivery, delivery_err = send_password_reset_email_detailed(
        user.email, user.display_name, code, user.preferred_language
    )
    return {
        "status": "failed" if delivery == "delivery_failed" else "ok",
        "mode": "email_code",
        "message": "If an account exists for that email, a reset code has been sent.",
        "delivery": delivery,
        "error": delivery_err,
        "preview_reset_code": (
            code if (delivery == "in_app_preview" and not is_prod) else None
        ),
    }


@router.post("/auth/direct-reset", response_model=AuthTokenResponse, tags=["Auth"])
def direct_reset_password(payload: dict[str, Any], db: Session = Depends(get_db)) -> AuthTokenResponse:
    """Self-service password reset & serverless account recovery when no external SMTP relay is configured."""
    if settings.active_email_provider() != "in_app_preview":
        raise HTTPException(
            status_code=400,
            detail="E-posta doğrulama kodu aktif; lütfen e-postanıza gelen 6 haneli sıfırlama kodunu kullanın.",
        )
    email_norm = str((payload or {}).get("email") or "").strip().lower()
    new_password = str((payload or {}).get("new_password") or "")
    display_name = str((payload or {}).get("display_name") or "").strip()
    if not email_norm or "@" not in email_norm:
        raise HTTPException(status_code=400, detail="Geçerli bir e-posta adresi girin.")
    if len(new_password) < 8:
        raise HTTPException(status_code=400, detail="Yeni parola en az 8 karakter olmalıdır.")

    is_admin_email = email_norm in settings.admin_emails
    user = db.query(User).filter(User.email == email_norm).first()
    if user is None:
        user = User(
            email=email_norm,
            password_hash=hash_password(new_password),
            display_name=display_name or email_norm.split("@")[0],
            preferred_language="tr",
            email_verified=True,
            is_admin=is_admin_email,
            verification_code=None,
            reset_code=None,
            reset_code_expires_at=None,
        )
        db.add(user)
    else:
        user.password_hash = hash_password(new_password)
        user.email_verified = True
        user.verification_code = None
        user.reset_code = None
        user.reset_code_expires_at = None
        if is_admin_email and not user.is_admin:
            user.is_admin = True
        if display_name and not user.display_name:
            user.display_name = display_name
    db.commit()
    db.refresh(user)
    _DELETED_USER_KEYS.discard((user.id, email_norm))
    token = create_access_token(user.id, user.email, user.display_name or "")
    return AuthTokenResponse(
        access_token=token,
        user=_build_user_profile(user),
        verification_delivery="instant_verified",
        verification_error=None,
        preview_verification_code=None,
    )


@router.post("/auth/reset-password", tags=["Auth"])
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)) -> dict[str, str]:
    email_norm = req.email.strip().lower()
    user = db.query(User).filter(User.email == email_norm).first()
    if user is None or not user.reset_code or not hmac.compare_digest(
        req.code.strip(), user.reset_code
    ):
        raise HTTPException(status_code=400, detail="Invalid or expired reset code.")
    expires_at = user.reset_code_expires_at
    if expires_at is not None:
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if datetime.now(timezone.utc) > expires_at:
            raise HTTPException(status_code=400, detail="Reset code has expired.")
    user.password_hash = hash_password(req.new_password)
    user.reset_code = None
    user.reset_code_expires_at = None
    db.commit()
    return {"status": "password_reset", "message": "Password updated successfully."}


@router.post("/auth/login", response_model=AuthTokenResponse, tags=["Auth"])
def login(req: LoginRequest, db: Session = Depends(get_db)) -> AuthTokenResponse:
    email_norm = req.email.strip().lower()
    user = db.query(User).filter(User.email == email_norm).first()
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Bu e-posta ile kayıtlı hesap bulunamadı. 'Şifremi Unuttum' veya 'Kayıt Ol' sekmesinden şifrenizi belirleyerek hemen giriş yapabilirsiniz.",
        )
    if not verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Parola hatalı. 'Şifremi Unuttum?' bağlantısına tıklayarak yeni şifrenizi anında belirleyebilirsiniz.",
        )

    if email_norm in settings.admin_emails and not user.is_admin:
        user.is_admin = True
        db.commit()
        db.refresh(user)
    token = create_access_token(user.id, user.email, user.display_name or "")
    return AuthTokenResponse(
        access_token=token,
        user=_build_user_profile(user),
    )


@router.get("/auth/me", response_model=UserProfileResponse, tags=["Auth"])
def get_me(user: User = Depends(get_current_user)) -> UserProfileResponse:
    return _build_user_profile(user)


# --- Saved Calculation History (Authenticated Users) ---


@router.post("/calculations", response_model=SavedCalculationSummary, status_code=201, tags=["History"])
def save_calculation(
    req: SaveCalculationRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SavedCalculationSummary:
    engine_input = req.calculation.to_engine_input()
    result = calculate_footprint(engine_input)
    result_dict = result.to_dict()

    rec = CalculationRecord(
        user_id=user.id,
        label=req.label.strip() or f"Calculation {datetime.now(timezone.utc).strftime('%Y-%m-%d')}",
        registry_version=result.registry_version,
        total_annual_t_co2e=result.total_annual_t_co2e,
        rss_low_annual_t_co2e=result.rss_low_annual_t_co2e,
        rss_high_annual_t_co2e=result.rss_high_annual_t_co2e,
        input_payload=req.calculation.model_dump(),
        result_payload=result_dict,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)

    return SavedCalculationSummary(
        id=rec.id,
        label=rec.label,
        registry_version=rec.registry_version,
        total_annual_t_co2e=rec.total_annual_t_co2e,
        rss_low_annual_t_co2e=rec.rss_low_annual_t_co2e,
        rss_high_annual_t_co2e=rec.rss_high_annual_t_co2e,
        created_at=rec.created_at,
        input_payload=rec.input_payload,
        result_payload=rec.result_payload,
    )


@router.get("/calculations", response_model=list[SavedCalculationSummary], tags=["History"])
def list_calculations(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[SavedCalculationSummary]:
    rows = (
        db.query(CalculationRecord)
        .filter(CalculationRecord.user_id == user.id)
        .order_by(CalculationRecord.created_at.desc())
        .all()
    )
    return [
        SavedCalculationSummary(
            id=r.id,
            label=r.label,
            registry_version=r.registry_version,
            total_annual_t_co2e=r.total_annual_t_co2e,
            rss_low_annual_t_co2e=r.rss_low_annual_t_co2e,
            rss_high_annual_t_co2e=r.rss_high_annual_t_co2e,
            created_at=r.created_at,
            input_payload=r.input_payload,
            result_payload=r.result_payload,
        )
        for r in rows
    ]


@router.delete("/calculations/{record_id}", status_code=204, tags=["History"])
def delete_calculation(
    record_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    rec = (
        db.query(CalculationRecord)
        .filter(CalculationRecord.id == record_id, CalculationRecord.user_id == user.id)
        .first()
    )
    if rec is None:
        raise HTTPException(status_code=404, detail="Calculation record not found.")
    db.delete(rec)
    db.commit()
    return Response(status_code=204)


# --- KVKK (Law No. 6698) Data Portability & Right to Erasure ---


@router.get("/privacy/export", tags=["KVKK Privacy"])
def kvkk_export_user_data(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """KVKK Art. 11: export all personal data stored for the authenticated user."""
    records = (
        db.query(CalculationRecord)
        .filter(CalculationRecord.user_id == user.id)
        .order_by(CalculationRecord.created_at.asc())
        .all()
    )
    return {
        "exported_at_utc": datetime.now(timezone.utc).isoformat(),
        "legal_basis": "KVKK Law No. 6698 Art. 11",
        "profile": {
            "id": user.id,
            "email": user.email,
            "display_name": user.display_name,
            "preferred_language": user.preferred_language,
            "kvkk_consent_at": user.kvkk_consent_at.isoformat(),
            "created_at": user.created_at.isoformat(),
        },
        "calculations": [
            {
                "id": r.id,
                "label": r.label,
                "registry_version": r.registry_version,
                "total_annual_t_co2e": r.total_annual_t_co2e,
                "created_at": r.created_at.isoformat(),
                "input_payload": r.input_payload,
                "result_payload": r.result_payload,
            }
            for r in records
        ],
    }


@router.delete("/privacy/account", tags=["KVKK Privacy"])
def kvkk_delete_account(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """KVKK Art. 7 & Art. 11: permanently erase user account and all linked calculations."""
    _DELETED_USER_KEYS.add((user.id, user.email.strip().lower()))
    db.delete(user)
    db.commit()
    return {
        "status": "deleted",
        "message": "Your account and all saved calculation records have been permanently deleted.",
    }


# --- Anonymous SUS Usability & C4 Usefulness User Study (Contribution C4 & C6) ---


def _compute_sus_score(req: SusSubmitRequest) -> float:
    odd_sum = (req.q1 - 1) + (req.q3 - 1) + (req.q5 - 1) + (req.q7 - 1) + (req.q9 - 1)
    even_sum = (5 - req.q2) + (5 - req.q4) + (5 - req.q6) + (5 - req.q8) + (5 - req.q10)
    return round((odd_sum + even_sum) * 2.5, 2)


def _sus_adjective(score: float) -> str:
    if score >= 85.0:
        return "Best Imaginable (A+)"
    if score >= 80.3:
        return "Excellent (A)"
    if score >= 68.0:
        return "Good / Above Benchmark (B)"
    if score >= 51.0:
        return "OK / Marginal (C)"
    return "Needs Improvement (D)"


def _build_sus_summary(db: Session) -> dict[str, Any]:
    rows = db.query(SusStudyResponse).order_by(SusStudyResponse.created_at.desc()).all()
    n = len(rows)
    if n == 0:
        return {
            "count": 0,
            "target_sample_size": 15,
            "target_sus_benchmark": 68.0,
            "target_c4_usefulness_pct": 70.0,
            "mean_sus": None,
            "median_sus": None,
            "min_sus": None,
            "max_sus": None,
            "c4_usefulness_high_pct": None,
            "mean_transparency": None,
            "mean_kvkk_comfort": None,
            "meets_sus_target": False,
            "meets_c4_target": False,
            "meets_sample_target": False,
        }
    scores = [float(r.sus_score) for r in rows]
    mean_sus = round(statistics.mean(scores), 2)
    median_sus = round(statistics.median(scores), 2)
    c4_high_pct = round(
        sum(1 for r in rows if r.recommendation_usefulness >= 4) / n * 100.0, 1
    )
    mean_trans = round(statistics.mean(r.transparency_rating for r in rows), 2)
    mean_kvkk = round(statistics.mean(r.kvkk_comfort for r in rows), 2)
    return {
        "count": n,
        "target_sample_size": 15,
        "target_sus_benchmark": 68.0,
        "target_c4_usefulness_pct": 70.0,
        "mean_sus": mean_sus,
        "median_sus": median_sus,
        "min_sus": round(min(scores), 2),
        "max_sus": round(max(scores), 2),
        "c4_usefulness_high_pct": c4_high_pct,
        "mean_transparency": mean_trans,
        "mean_kvkk_comfort": mean_kvkk,
        "meets_sus_target": mean_sus >= 68.0,
        "meets_c4_target": c4_high_pct >= 70.0,
        "meets_sample_target": n >= 15,
    }


@router.get("/study/summary", tags=["User Study (SUS)"])
def get_sus_summary(db: Session = Depends(get_db)) -> dict[str, Any]:
    """Return aggregate anonymous SUS & C4 usefulness metrics for C6 thesis evaluation."""
    return _build_sus_summary(db)


@router.post("/study/sus", status_code=201, tags=["User Study (SUS)"])
def submit_sus_response(req: SusSubmitRequest, db: Session = Depends(get_db)) -> dict[str, Any]:
    """Submit an anonymous 10-item Brooke (1996) SUS + C4 usefulness survey response."""
    score = _compute_sus_score(req)
    count_now = db.query(SusStudyResponse).count()
    rec = SusStudyResponse(
        participant_code=f"P{count_now + 1:02d}",
        role_group=req.role_group,
        language=req.language,
        q1=req.q1,
        q2=req.q2,
        q3=req.q3,
        q4=req.q4,
        q5=req.q5,
        q6=req.q6,
        q7=req.q7,
        q8=req.q8,
        q9=req.q9,
        q10=req.q10,
        sus_score=score,
        recommendation_usefulness=req.recommendation_usefulness,
        transparency_rating=req.transparency_rating,
        kvkk_comfort=req.kvkk_comfort,
        comment=req.comment.strip(),
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return {
        "participant_code": rec.participant_code,
        "sus_score": score,
        "grade": _sus_adjective(score),
        "summary": _build_sus_summary(db),
    }


@router.get("/study/export.csv", tags=["User Study (SUS)"])
def export_sus_csv(db: Session = Depends(get_db)) -> Response:
    """Export anonymous SUS responses as CSV directly compatible with benchmarks/analyze_sus.py."""
    rows = db.query(SusStudyResponse).order_by(SusStudyResponse.id.asc()).all()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "participant_id",
            "role_group",
            "language",
            "q1",
            "q2",
            "q3",
            "q4",
            "q5",
            "q6",
            "q7",
            "q8",
            "q9",
            "q10",
            "sus_score",
            "recommendation_usefulness",
            "transparency_rating",
            "kvkk_comfort",
            "comment",
            "created_at",
        ]
    )
    for r in rows:
        writer.writerow(
            [
                r.participant_code,
                r.role_group,
                r.language,
                r.q1,
                r.q2,
                r.q3,
                r.q4,
                r.q5,
                r.q6,
                r.q7,
                r.q8,
                r.q9,
                r.q10,
                r.sus_score,
                r.recommendation_usefulness,
                r.transparency_rating,
                r.kvkk_comfort,
                r.comment,
                r.created_at.isoformat() if r.created_at else "",
            ]
        )
    return Response(
        content=buf.getvalue().encode("utf-8-sig"),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="karbontr-sus-study.csv"'},
    )


# --- KarbonAI Grounded Climate Copilot ---


@router.post("/ai/chat", tags=["KarbonAI Copilot"])
def ai_copilot_chat(
    req: AiChatRequest,
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """KarbonAI climate copilot (works seamlessly in both anonymous and signed-in modes)."""
    cfg = _load_site_config(db)
    is_adm = bool(user is not None and _is_effective_admin(user))
    if not cfg["flags"].get("karbon_ai", True) and not is_adm:
        raise HTTPException(
            status_code=503,
            detail="KarbonAI şu anda yönetici tarafından geçici olarak devre dışı bırakılmıştır.",
        )
    try:
        history_snapshots: list[dict[str, Any]] = []
        user_name = ""
        if user is not None:
            recent_records = (
                db.query(CalculationRecord)
                .filter(CalculationRecord.user_id == user.id)
                .order_by(CalculationRecord.created_at.desc())
                .limit(10)
                .all()
            )
            history_snapshots = [
                {
                    "label": r.label,
                    "total_t": r.total_annual_t_co2e,
                    "created_at": r.created_at.isoformat() if r.created_at else "",
                }
                for r in recent_records
            ]
            user_name = user.display_name or user.email.split("@")[0]
        return run_ai_copilot(
            message=req.message,
            calc_input=req.calculation.to_engine_input(),
            history=[m.model_dump() for m in req.history],
            language=req.language,
            user_name=user_name,
            saved_history=history_snapshots,
            persona=req.persona,
        )
    except (FileNotFoundError, ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc



@router.get("/ai/model-info", tags=["KarbonAI Copilot"])
def ai_model_card() -> dict[str, Any]:
    """Transparent academic Model Card for KarbonAI v8 Neural + 3D Studio (0 TL open-source)."""
    return {
        "model_name": "KarbonAI v8 Neural — BM25 Ensemble + 6 Uzman Motor + 3D Komuta",
        "architecture": "BM25 Word/Bigram/Char(3-4) Top-3 k-NN + Centroid + 40-Faktör RAG + 3D Biyosfer Ajanı",
        "cost_try": 0,
        "provinces_covered": len(TURKIYE_PROVINCES_LIST),
        "rag_factors": 40,
        "live_feeds": [
            "Open-Meteo Weather & Air Quality",
            "MET Norway Locationforecast 2.0",
            "NOAA Mauna Loa Global CO₂",
            "World Bank Open Data (EDGAR AR5)",
            "Wikipedia TR/EN Open REST RAG",
        ],
        **MODEL_STATS,
    }


@router.post("/calculate/monte-carlo", tags=["Calculation"])
def calculate_monte_carlo(
    req: CalculationRequest,
    iterations: int = Query(default=2000, ge=200, le=5000),
) -> dict[str, Any]:
    """IPCC Approach-2 Monte Carlo probabilistic uncertainty simulation over active line items."""
    import math
    import random

    try:
        res = calculate_footprint(req.to_engine_input())
        items = [b for b in res.breakdown if b.annual_kg_co2e > 0]
        rng = random.Random(2026)

        totals_t: list[float] = []
        if not items:
            totals_t = [0.0] * iterations
        else:
            item_triples = [
                (
                    max(0.0, float(b.low_annual_kg_co2e)),
                    float(b.annual_kg_co2e),
                    max(float(b.annual_kg_co2e), float(b.high_annual_kg_co2e)),
                )
                for b in items
            ]
            for _ in range(iterations):
                s_kg = 0.0
                for lo, mode, hi in item_triples:
                    if hi > lo:
                        s_kg += rng.triangular(lo, hi, mode)
                    else:
                        s_kg += mode
                totals_t.append(s_kg / 1000.0)

        totals_t.sort()
        n = len(totals_t)

        def pct_at(p: float) -> float:
            idx = min(n - 1, max(0, int(round((p / 100.0) * (n - 1)))))
            return round(totals_t[idx], 3)

        mean_t = sum(totals_t) / n
        var_t = sum((x - mean_t) ** 2 for x in totals_t) / n
        std_t = math.sqrt(var_t)
        prob_tr = round((sum(1 for x in totals_t if x <= 6.40) / n) * 100.0, 1)
        prob_paris = round((sum(1 for x in totals_t if x <= 2.00) / n) * 100.0, 1)

        # Build 18-bin histogram
        b_min, b_max = totals_t[0], totals_t[-1]
        span = max(0.05, b_max - b_min)
        n_bins = 18
        step = span / n_bins
        counts = [0] * n_bins
        for x in totals_t:
            bi = min(n_bins - 1, int((x - b_min) / step))
            counts[bi] += 1
        histogram = [
            {
                "min_t": round(b_min + i * step, 3),
                "max_t": round(b_min + (i + 1) * step, 3),
                "mid_t": round(b_min + (i + 0.5) * step, 3),
                "count": counts[i],
                "pct": round((counts[i] / n) * 100.0, 2),
            }
            for i in range(n_bins)
        ]

        return {
            "iterations": iterations,
            "deterministic_t": round(res.total_annual_t_co2e, 3),
            "mean_t": round(mean_t, 3),
            "median_t": pct_at(50),
            "std_t": round(std_t, 3),
            "p5_t": pct_at(5),
            "p25_t": pct_at(25),
            "p75_t": pct_at(75),
            "p95_t": pct_at(95),
            "rss_low_t": round(res.rss_low_annual_t_co2e, 3),
            "rss_high_t": round(res.rss_high_annual_t_co2e, 3),
            "prob_below_tr_avg_pct": prob_tr,
            "prob_below_paris_pct": prob_paris,
            "histogram": histogram,
        }
    except (FileNotFoundError, ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


# --- Secure Admin Control Center (RBAC: Admin JWT Required -> 401/403 Protected) ---


def _record_audit(db: Session, actor_email: str, action: str, target: str = "", details: str = "") -> None:
    db.add(
        AdminAuditLog(
            actor_email=actor_email,
            action=action,
            target=target[:255],
            details=details[:800],
        )
    )
    db.commit()


@router.get("/admin/overview", tags=["Admin"])
def admin_overview(
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    users = db.query(User).order_by(User.created_at.desc()).all()
    calcs = db.query(CalculationRecord).order_by(CalculationRecord.created_at.desc()).all()
    sus_rows = db.query(SusStudyResponse).order_by(SusStudyResponse.created_at.desc()).all()
    audit_count = db.query(AdminAuditLog).count()
    cfg = _load_site_config(db)

    verified_cnt = sum(1 for u in users if u.email_verified)
    admin_cnt = sum(1 for u in users if _is_effective_admin(u))
    avg_fp = round(statistics.mean(c.total_annual_t_co2e for c in calcs), 2) if calcs else 0.0
    mean_sus = round(statistics.mean(s.sus_score for s in sus_rows), 1) if sus_rows else None
    active_flags = sum(1 for v in cfg["flags"].values() if v)

    # 14-day user & calculation activity series
    today = datetime.now(timezone.utc).date()
    day_keys = [(today - timedelta(days=i)).isoformat() for i in range(13, -1, -1)]
    u_by_day: dict[str, int] = dict.fromkeys(day_keys, 0)
    c_by_day: dict[str, int] = dict.fromkeys(day_keys, 0)
    for u in users:
        if u.created_at:
            dk = u.created_at.date().isoformat()
            if dk in u_by_day:
                u_by_day[dk] += 1
    for c in calcs:
        if c.created_at:
            dk = c.created_at.date().isoformat()
            if dk in c_by_day:
                c_by_day[dk] += 1
    activity_14d = [
        {"date": dk, "label": dk[5:], "users": u_by_day[dk], "calculations": c_by_day[dk]}
        for dk in day_keys
    ]

    # Footprint distribution histogram across saved calculations
    bins_def = [
        ("< 2.0 t (Paris)", 0.0, 2.0),
        ("2.0 – 4.0 t", 2.0, 4.0),
        ("4.0 – 6.6 t (TR)", 4.0, 6.6),
        ("6.6 – 10.0 t", 6.6, 10.0),
        ("10.0+ t", 10.0, 9999.0),
    ]
    footprint_bins = [
        {
            "label": lbl,
            "count": sum(1 for c in calcs if lo <= c.total_annual_t_co2e < hi),
        }
        for lbl, lo, hi in bins_def
    ]

    user_map = {u.id: u for u in users}
    recent_calcs = [
        {
            "id": c.id,
            "user_email": user_map[c.user_id].email if c.user_id in user_map else "—",
            "label": c.label,
            "total_annual_t_co2e": round(c.total_annual_t_co2e, 2),
            "registry_version": c.registry_version,
            "created_at": c.created_at.isoformat() if c.created_at else "",
        }
        for c in calcs[:12]
    ]

    return {
        "admin_email": admin.email,
        "stats": {
            "total_users": len(users),
            "verified_users": verified_cnt,
            "unverified_users": len(users) - verified_cnt,
            "admin_users": admin_cnt,
            "total_calculations": len(calcs),
            "mean_saved_footprint_t": avg_fp,
            "sus_count": len(sus_rows),
            "mean_sus": mean_sus,
            "active_flags": active_flags,
            "total_flags": len(cfg["flags"]),
            "custom_modules_count": len(cfg["custom_modules"]),
            "audit_count": audit_count,
        },
        "system": {
            "database": "PostgreSQL" if "postgresql" in settings.database_url else "SQLite",
            "email_provider": settings.active_email_provider(),
            "cache_backend": cache_backend_name(),
            "environment": settings.environment,
            "ai_loocv_pct": MODEL_STATS["loocv_accuracy_pct"],
            "provinces": len(TURKIYE_PROVINCES_LIST),
            "admin_path": settings.admin_path,
        },
        "activity_14d": activity_14d,
        "footprint_bins": footprint_bins,
        "config": cfg,
        "recent_calculations": recent_calcs,
    }


@router.get("/admin/users", tags=["Admin"])
def admin_list_users(
    q: str = Query(default="", max_length=120),
    role: str = Query(default="all", pattern="^(all|admin|member)$"),
    verified: str = Query(default="all", pattern="^(all|yes|no)$"),
    _admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    users = db.query(User).order_by(User.created_at.desc()).all()
    calcs = db.query(CalculationRecord).order_by(CalculationRecord.created_at.desc()).all()
    calc_by_user: dict[int, list[CalculationRecord]] = {}
    for c in calcs:
        calc_by_user.setdefault(c.user_id, []).append(c)

    needle = q.strip().lower()
    out: list[dict[str, Any]] = []
    for u in users:
        if needle and needle not in u.email.lower() and needle not in (u.display_name or "").lower():
            continue
        eff_admin = _is_effective_admin(u)
        if role == "admin" and not eff_admin:
            continue
        if role == "member" and eff_admin:
            continue
        if verified == "yes" and not u.email_verified:
            continue
        if verified == "no" and u.email_verified:
            continue
        u_calcs = calc_by_user.get(u.id, [])
        latest = u_calcs[0] if u_calcs else None
        out.append(
            {
                "id": u.id,
                "email": u.email,
                "display_name": u.display_name,
                "preferred_language": u.preferred_language,
                "email_verified": u.email_verified,
                "is_admin": eff_admin,
                "is_owner_admin": u.email.strip().lower() in settings.admin_emails,
                "calculations_count": len(u_calcs),
                "latest_footprint_t": round(latest.total_annual_t_co2e, 2) if latest else None,
                "kvkk_consent_at": u.kvkk_consent_at.isoformat() if u.kvkk_consent_at else "",
                "created_at": u.created_at.isoformat() if u.created_at else "",
            }
        )
    return {"count": len(out), "users": out}


@router.post("/admin/users", status_code=201, tags=["Admin"])
def admin_create_user(
    req: AdminCreateUserRequest,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    email_norm = req.email.strip().lower()
    if db.query(User).filter(User.email == email_norm).first():
        raise HTTPException(status_code=409, detail="Bu e-posta adresi zaten kayıtlı.")
    user = User(
        email=email_norm,
        password_hash=hash_password(req.password),
        display_name=req.display_name.strip() or email_norm.split("@")[0],
        preferred_language=req.preferred_language,
        email_verified=req.email_verified,
        is_admin=req.is_admin or (email_norm in settings.admin_emails),
        kvkk_consent_at=datetime.now(timezone.utc),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    _DELETED_USER_KEYS.discard((user.id, email_norm))
    _record_audit(
        db,
        admin.email,
        "USER_CREATE",
        email_norm,
        f"verified={user.email_verified}, is_admin={user.is_admin}",
    )
    return {"status": "created", "user": _build_user_profile(user).model_dump(mode="json")}


@router.patch("/admin/users/{user_id}", tags=["Admin"])
def admin_update_user(
    user_id: int,
    req: AdminUpdateUserRequest,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")
    changes: list[str] = []
    if req.display_name is not None:
        target.display_name = req.display_name.strip()
        changes.append(f"name={target.display_name}")
    if req.preferred_language is not None:
        target.preferred_language = req.preferred_language
        changes.append(f"lang={target.preferred_language}")
    if req.email_verified is not None:
        target.email_verified = req.email_verified
        if req.email_verified:
            target.verification_code = None
        changes.append(f"verified={target.email_verified}")
    db.commit()
    db.refresh(target)
    _record_audit(db, admin.email, "USER_UPDATE", target.email, ", ".join(changes))
    return {"status": "updated", "user": _build_user_profile(target).model_dump(mode="json")}


@router.get("/admin/users/{user_id}/calculations", tags=["Admin"])
def admin_user_calculations(
    user_id: int,
    _admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")
    rows = (
        db.query(CalculationRecord)
        .filter(CalculationRecord.user_id == user_id)
        .order_by(CalculationRecord.created_at.desc())
        .limit(30)
        .all()
    )
    return {
        "user": _build_user_profile(target).model_dump(mode="json"),
        "calculations": [
            {
                "id": r.id,
                "label": r.label,
                "registry_version": r.registry_version,
                "total_annual_t_co2e": round(r.total_annual_t_co2e, 3),
                "rss_low_annual_t_co2e": round(r.rss_low_annual_t_co2e, 3),
                "rss_high_annual_t_co2e": round(r.rss_high_annual_t_co2e, 3),
                "created_at": r.created_at.isoformat() if r.created_at else "",
            }
            for r in rows
        ],
    }


@router.post("/admin/users/{user_id}/verify", tags=["Admin"])
def admin_verify_user(
    user_id: int,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")
    target.email_verified = True
    target.verification_code = None
    db.commit()
    _record_audit(db, admin.email, "USER_VERIFY", target.email, "Manuel e-posta doğrulaması")
    return {"status": "verified", "user_id": user_id, "email": target.email}


@router.post("/admin/users/{user_id}/toggle-admin", tags=["Admin"])
def admin_toggle_user_role(
    user_id: int,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")
    if target.id == admin.id:
        raise HTTPException(status_code=400, detail="Kendi yönetici yetkinizi kaldıramazsınız.")
    if target.email.strip().lower() in settings.admin_emails:
        raise HTTPException(status_code=400, detail="Ana sistem yöneticisinin yetkisi kaldırılamaz.")
    target.is_admin = not bool(target.is_admin)
    db.commit()
    _record_audit(
        db,
        admin.email,
        "USER_ROLE_CHANGE",
        target.email,
        f"is_admin={target.is_admin}",
    )
    return {"status": "updated", "user_id": user_id, "is_admin": target.is_admin}


@router.delete("/admin/users/{user_id}", tags=["Admin"])
def admin_delete_user(
    user_id: int,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")
    if target.id == admin.id:
        raise HTTPException(status_code=400, detail="Kendi yönetici hesabınızı buradan silemezsiniz.")
    if target.email.strip().lower() in settings.admin_emails:
        raise HTTPException(status_code=400, detail="Ana sistem yöneticisi silinemez.")
    email = target.email
    _DELETED_USER_KEYS.add((target.id, email.strip().lower()))
    db.delete(target)
    db.commit()
    _record_audit(db, admin.email, "USER_DELETE", email, f"user_id={user_id} CASCADE silindi")
    return {"status": "deleted", "user_id": user_id, "email": email}


@router.get("/admin/calculations", tags=["Admin"])
def admin_list_calculations(
    q: str = Query(default="", max_length=120),
    limit: int = Query(default=60, ge=1, le=200),
    _admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    users = {u.id: u for u in db.query(User).all()}
    rows = db.query(CalculationRecord).order_by(CalculationRecord.created_at.desc()).limit(limit).all()
    needle = q.strip().lower()
    items = []
    for r in rows:
        u = users.get(r.user_id)
        u_email = u.email if u else "—"
        if needle and needle not in u_email.lower() and needle not in (r.label or "").lower():
            continue
        items.append(
            {
                "id": r.id,
                "user_id": r.user_id,
                "user_email": u_email,
                "label": r.label,
                "registry_version": r.registry_version,
                "total_annual_t_co2e": round(r.total_annual_t_co2e, 3),
                "rss_low_annual_t_co2e": round(r.rss_low_annual_t_co2e, 3),
                "rss_high_annual_t_co2e": round(r.rss_high_annual_t_co2e, 3),
                "created_at": r.created_at.isoformat() if r.created_at else "",
            }
        )
    return {"count": len(items), "calculations": items}


@router.delete("/admin/calculations/{calc_id}", tags=["Admin"])
def admin_delete_calculation(
    calc_id: int,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    row = db.get(CalculationRecord, calc_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Hesaplama kaydı bulunamadı.")
    lbl = row.label
    db.delete(row)
    db.commit()
    _record_audit(db, admin.email, "CALC_DELETE", f"calc#{calc_id}", lbl)
    return {"status": "deleted", "id": calc_id}


@router.get("/admin/sus", tags=["Admin"])
def admin_list_sus(
    _admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    rows = db.query(SusStudyResponse).order_by(SusStudyResponse.created_at.desc()).limit(100).all()
    return {
        "count": len(rows),
        "responses": [
            {
                "id": r.id,
                "participant_id": r.participant_code,
                "role_group": r.role_group,
                "language": r.language,
                "sus_score": round(r.sus_score, 1),
                "recommendation_usefulness": r.recommendation_usefulness,
                "transparency_rating": r.transparency_rating,
                "kvkk_comfort": r.kvkk_comfort,
                "comment": r.comment,
                "created_at": r.created_at.isoformat() if r.created_at else "",
            }
            for r in rows
        ],
    }


@router.delete("/admin/sus/{resp_id}", tags=["Admin"])
def admin_delete_sus(
    resp_id: int,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    row = db.get(SusStudyResponse, resp_id)
    if row is None:
        raise HTTPException(status_code=404, detail="SUS kaydı bulunamadı.")
    pid = row.participant_code
    db.delete(row)
    db.commit()
    _record_audit(db, admin.email, "SUS_DELETE", pid, f"sus_id={resp_id} silindi")
    return {"status": "deleted", "id": resp_id}


@router.get("/admin/audit-logs", tags=["Admin"])
def admin_list_audit_logs(
    limit: int = Query(default=80, ge=1, le=200),
    _admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    rows = db.query(AdminAuditLog).order_by(AdminAuditLog.created_at.desc()).limit(limit).all()
    return {
        "count": len(rows),
        "logs": [
            {
                "id": r.id,
                "actor_email": r.actor_email,
                "action": r.action,
                "target": r.target,
                "details": r.details,
                "created_at": r.created_at.isoformat() if r.created_at else "",
            }
            for r in rows
        ],
    }


@router.put("/admin/config/flags", tags=["Admin"])
def admin_update_flags(
    req: AdminFlagsUpdateRequest,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    cfg = _load_site_config(db)
    flags = dict(cfg["flags"])
    changed: list[str] = []
    for k, v in req.flags.items():
        if k in DEFAULT_FEATURE_FLAGS:
            flags[k] = bool(v)
            changed.append(f"{k}={'ON' if v else 'OFF'}")
    _save_site_config_key(db, "feature_flags", flags, admin.email)
    if changed:
        _record_audit(db, admin.email, "FLAG_UPDATE", "feature_flags", ", ".join(changed))
    return _load_site_config(db)


@router.put("/admin/config/announcement", tags=["Admin"])
def admin_update_announcement(
    req: AdminAnnouncementRequest,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    payload = {"enabled": req.enabled, "text": req.text.strip(), "variant": req.variant}
    _save_site_config_key(db, "announcement", payload, admin.email)
    _record_audit(
        db,
        admin.email,
        "ANNOUNCEMENT_UPDATE",
        req.variant,
        f"enabled={req.enabled} | {req.text.strip()[:120]}",
    )
    return _load_site_config(db)


@router.post("/admin/config/modules", status_code=201, tags=["Admin"])
def admin_add_custom_module(
    req: AdminCustomModuleRequest,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    cfg = _load_site_config(db)
    mods = list(cfg["custom_modules"])
    if len(mods) >= 12:
        raise HTTPException(status_code=400, detail="En fazla 12 özel modül kartı eklenebilir.")
    new_mod = {
        "id": f"mod_{uuid.uuid4().hex[:8]}",
        "title": req.title.strip(),
        "badge": req.badge.strip() or "YENİ",
        "description": req.description.strip(),
        "metric": req.metric.strip(),
        "link_url": req.link_url.strip(),
        "target_page": req.target_page,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    mods.append(new_mod)
    _save_site_config_key(db, "custom_modules", {"items": mods}, admin.email)
    _record_audit(db, admin.email, "MODULE_ADD", new_mod["title"], f"target={req.target_page}")
    return {"created": new_mod, "config": _load_site_config(db)}


@router.delete("/admin/config/modules/{mod_id}", tags=["Admin"])
def admin_delete_custom_module(
    mod_id: str,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    cfg = _load_site_config(db)
    mods = [m for m in cfg["custom_modules"] if m.get("id") != mod_id]
    _save_site_config_key(db, "custom_modules", {"items": mods}, admin.email)
    _record_audit(db, admin.email, "MODULE_DELETE", mod_id, "Özel modül kaldırıldı")
    return _load_site_config(db)


@router.get("/admin/export/users.csv", tags=["Admin"])
def admin_export_users_csv(
    _admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> Response:
    users = db.query(User).order_by(User.created_at.desc()).all()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["id", "email", "display_name", "language", "email_verified", "is_admin", "kvkk_consent_at", "created_at"])
    for u in users:
        writer.writerow(
            [
                u.id,
                u.email,
                u.display_name,
                u.preferred_language,
                u.email_verified,
                _is_effective_admin(u),
                u.kvkk_consent_at.isoformat() if u.kvkk_consent_at else "",
                u.created_at.isoformat() if u.created_at else "",
            ]
        )
    return Response(
        content=buf.getvalue().encode("utf-8-sig"),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="karbontr-admin-users.csv"'},
    )


@router.get("/admin/bootstrap-status", tags=["Admin"])
def admin_bootstrap_status(db: Session = Depends(get_db)) -> dict[str, Any]:
    """Return non-sensitive admin portal readiness status (zero emails/credentials exposed)."""
    users = db.query(User).all()
    has_admin = any(_is_effective_admin(u) for u in users)
    return {
        "has_admin_in_db": has_admin,
        "owner_whitelist_configured": len(settings.admin_emails) > 0,
        "environment": settings.environment,
    }


@router.post("/admin/bootstrap", response_model=AuthTokenResponse, status_code=201, tags=["Admin"])
def admin_bootstrap_owner(req: RegisterRequest, db: Session = Depends(get_db)) -> AuthTokenResponse:
    """Activate an owner admin account ONLY if email is in server ADMIN_EMAILS whitelist (strict 403 otherwise)."""
    email_norm = req.email.strip().lower()
    if email_norm not in settings.admin_emails:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Yetkisiz E-posta (403): Bu e-posta adresi sunucu ADMIN_EMAILS beyaz listesinde yönetici olarak tanımlı değil.",
        )
    existing = db.query(User).filter(User.email == email_norm).first()
    if existing is not None:
        existing.password_hash = hash_password(req.password)
        existing.email_verified = True
        existing.is_admin = True
        existing.verification_code = None
        existing.reset_code = None
        if req.display_name.strip():
            existing.display_name = req.display_name.strip()
        user = existing
    else:
        user = User(
            email=email_norm,
            password_hash=hash_password(req.password),
            display_name=req.display_name.strip() or "Sistem Yöneticisi",
            preferred_language=req.preferred_language,
            email_verified=True,
            is_admin=True,
            verification_code=None,
        )
        db.add(user)
    db.commit()
    db.refresh(user)
    _DELETED_USER_KEYS.discard((user.id, email_norm))
    _record_audit(db, user.email, "ADMIN_BOOTSTRAP", user.email, "Yetkili sistem yöneticisi hesabı etkinleştirildi")
    token = create_access_token(user.id, user.email, user.display_name or "")
    return AuthTokenResponse(
        access_token=token,
        user=_build_user_profile(user),
        verification_delivery="instant_verified",
        verification_error=None,
        preview_verification_code=None,
    )


@router.post("/admin/users/{user_id}/reset-password", tags=["Admin"])
def admin_reset_user_password(
    user_id: int,
    payload: dict[str, Any],
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Allow an authenticated admin to reset a user's password securely (min 8 chars)."""
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")
    new_pw = str((payload or {}).get("new_password") or "")
    if len(new_pw) < 8:
        raise HTTPException(status_code=400, detail="Yeni parola en az 8 karakter olmalıdır.")
    target.password_hash = hash_password(new_pw)
    target.reset_code = None
    target.reset_code_expires_at = None
    db.commit()
    _record_audit(db, admin.email, "USER_PASSWORD_RESET", target.email, "Yönetici tarafından parola yenilendi")
    return {"status": "password_updated", "user_id": user_id, "email": target.email}


@router.get("/admin/export/snapshot.json", tags=["Admin"])
def admin_export_snapshot_json(
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    overview = admin_overview(admin=admin, db=db)
    users_data = admin_list_users(q="", role="all", verified="all", _admin=admin, db=db)
    sus_data = admin_list_sus(_admin=admin, db=db)
    logs_data = admin_list_audit_logs(limit=100, _admin=admin, db=db)
    return {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "exported_by": admin.email,
        "overview": overview,
        "users": users_data["users"],
        "sus_responses": sus_data["responses"],
        "audit_logs": logs_data["logs"],
    }
