"""Seed database with emission-factor versions and a thesis reviewer demo account."""

from __future__ import annotations

import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

from app.core.security import hash_password
from app.db.database import SessionLocal, init_db
from app.db.models import CalculationRecord, EmissionFactorVersionRecord, User
from app.engine.calculator import calculate_footprint
from app.engine.models import CalculationInput
from app.engine.registry import get_registry, list_available_versions

DEMO_EMAIL = "demo@aydin.edu.tr"
DEMO_PASSWORD = "DemoKarbon2026!"

DEMO_HISTORY_SNAPSHOTS = [
    (
        "Ekim 2026 — Başlangıç (Benzinli + Karma)",
        90,
        {
            "transport": {
                "car_fuel_type": "petrol",
                "car_km_per_month": 900,
                "car_occupancy": 1.2,
                "bus_km_per_month": 80,
                "metro_tram_km_per_month": 60,
                "flight_domestic_km_per_year": 2100,
            },
            "electricity": {"input_mode": "kwh", "monthly_kwh": 310, "household_size": 3, "renewable_share_pct": 0},
            "heating": {"natural_gas_input_mode": "m3", "natural_gas_m3_per_month": 115, "household_size": 3},
            "diet": {"mode": "profile", "diet_profile": "heavy_meat"},
            "waste": {"weekly_waste_kg_household": 16, "household_size": 3, "recycling_rate_pct": 5},
            "options": {"factor_version": "v2024.1", "uncertainty_setting": "central"},
        },
    ),
    (
        "Kasım 2026 — Metro & Az Etli Geçiş",
        60,
        {
            "transport": {
                "car_fuel_type": "petrol",
                "car_km_per_month": 600,
                "car_occupancy": 1.5,
                "bus_km_per_month": 120,
                "metro_tram_km_per_month": 150,
                "flight_domestic_km_per_year": 1400,
            },
            "electricity": {"input_mode": "kwh", "monthly_kwh": 260, "household_size": 3, "renewable_share_pct": 0},
            "heating": {"natural_gas_input_mode": "m3", "natural_gas_m3_per_month": 95, "household_size": 3},
            "diet": {"mode": "profile", "diet_profile": "medium_meat"},
            "waste": {"weekly_waste_kg_household": 14, "household_size": 3, "recycling_rate_pct": 15},
            "options": {"factor_version": "v2024.1", "uncertainty_setting": "central"},
        },
    ),
    (
        "Aralık 2026 — YHT + Termostat 2°C Düşürme",
        30,
        {
            "transport": {
                "car_fuel_type": "petrol",
                "car_km_per_month": 350,
                "car_occupancy": 2.0,
                "bus_km_per_month": 120,
                "metro_tram_km_per_month": 260,
                "rail_yht_km_per_month": 120,
                "flight_domestic_km_per_year": 0,
            },
            "electricity": {"input_mode": "kwh", "monthly_kwh": 230, "household_size": 3, "renewable_share_pct": 25},
            "heating": {"natural_gas_input_mode": "m3", "natural_gas_m3_per_month": 78, "household_size": 3},
            "diet": {"mode": "profile", "diet_profile": "low_meat"},
            "waste": {"weekly_waste_kg_household": 12, "household_size": 3, "recycling_rate_pct": 35, "compost_rate_pct": 10},
            "options": {"factor_version": "v2024.1", "uncertainty_setting": "central"},
        },
    ),
    (
        "Ocak 2027 — YEK-G Yeşil Elektrik + Geri Dönüşüm",
        3,
        {
            "transport": {
                "car_fuel_type": "hybrid",
                "car_km_per_month": 250,
                "car_occupancy": 2.0,
                "metro_tram_km_per_month": 300,
                "rail_yht_km_per_month": 150,
                "flight_domestic_km_per_year": 0,
            },
            "electricity": {"input_mode": "kwh", "monthly_kwh": 210, "household_size": 3, "renewable_share_pct": 80},
            "heating": {"natural_gas_input_mode": "m3", "natural_gas_m3_per_month": 72, "household_size": 3},
            "diet": {"mode": "profile", "diet_profile": "vegetarian"},
            "waste": {"weekly_waste_kg_household": 10, "household_size": 3, "recycling_rate_pct": 50, "compost_rate_pct": 25},
            "options": {"factor_version": "v2024.1", "uncertainty_setting": "central"},
        },
    ),
]


def seed() -> None:
    init_db()
    db = SessionLocal()
    try:
        for version in list_available_versions():
            reg = get_registry(version)
            if db.get(EmissionFactorVersionRecord, reg.version) is None:
                db.add(
                    EmissionFactorVersionRecord(
                        version=reg.version,
                        release_date=reg.release_date,
                        license=reg.license,
                        factor_count=len(reg),
                        description=reg.description,
                    )
                )

        user = db.query(User).filter(User.email == DEMO_EMAIL).first()
        if user is None:
            user = User(
                email=DEMO_EMAIL,
                password_hash=hash_password(DEMO_PASSWORD),
                display_name="İAÜ Jüri Demo Hesabı",
                preferred_language="tr",
                email_verified=True,
            )
            db.add(user)
            db.flush()

            now = datetime.now(timezone.utc)
            for label, days_ago, payload in DEMO_HISTORY_SNAPSHOTS:
                res = calculate_footprint(CalculationInput.from_dict(payload))
                db.add(
                    CalculationRecord(
                        user_id=user.id,
                        label=label,
                        registry_version=res.registry_version,
                        total_annual_t_co2e=res.total_annual_t_co2e,
                        rss_low_annual_t_co2e=res.rss_low_annual_t_co2e,
                        rss_high_annual_t_co2e=res.rss_high_annual_t_co2e,
                        input_payload=payload,
                        result_payload=res.to_dict(),
                        created_at=now - timedelta(days=days_ago),
                    )
                )

        db.commit()
        print(f"Database seeded successfully. Demo login: {DEMO_EMAIL} / {DEMO_PASSWORD}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
