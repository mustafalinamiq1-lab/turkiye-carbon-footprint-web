"""Pydantic v2 API request/response schemas with realistic range validation."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, EmailStr, Field, model_validator

from ..engine.models import (
    CalculationInput,
    CalculationOptions,
    DietInput,
    ElectricityInput,
    HeatingInput,
    TransportInput,
    WasteInput,
)


class TransportRequest(BaseModel):
    car_fuel_type: Literal["petrol", "diesel", "lpg", "hybrid", "ev", "none"] = "petrol"
    car_km_per_month: float = Field(default=0.0, ge=0.0, le=20_000.0)
    car_occupancy: float = Field(default=1.0, ge=1.0, le=8.0)
    motorcycle_km_per_month: float = Field(default=0.0, ge=0.0, le=10_000.0)
    bus_km_per_month: float = Field(default=0.0, ge=0.0, le=10_000.0)
    minibus_dolmus_km_per_month: float = Field(default=0.0, ge=0.0, le=10_000.0)
    metro_tram_km_per_month: float = Field(default=0.0, ge=0.0, le=10_000.0)
    rail_yht_km_per_month: float = Field(default=0.0, ge=0.0, le=20_000.0)
    intercity_coach_km_per_month: float = Field(default=0.0, ge=0.0, le=20_000.0)
    ferry_km_per_month: float = Field(default=0.0, ge=0.0, le=5_000.0)
    flight_domestic_km_per_year: float = Field(default=0.0, ge=0.0, le=200_000.0)
    flight_short_haul_km_per_year: float = Field(default=0.0, ge=0.0, le=300_000.0)
    flight_long_haul_km_per_year: float = Field(default=0.0, ge=0.0, le=500_000.0)


class ElectricityRequest(BaseModel):
    input_mode: Literal["kwh", "bill_try"] = "kwh"
    monthly_kwh: float = Field(default=0.0, ge=0.0, le=10_000.0)
    monthly_bill_try: float = Field(default=0.0, ge=0.0, le=100_000.0)
    tariff_try_per_kwh: float | None = Field(default=None, gt=0.0, le=100.0)
    household_size: int = Field(default=1, ge=1, le=20)
    renewable_share_pct: float = Field(default=0.0, ge=0.0, le=100.0)
    grid_accounting_mode: Literal["consumption_lv", "consumption_mv", "production", "eu_reference"] = (
        "consumption_lv"
    )


class HeatingRequest(BaseModel):
    natural_gas_input_mode: Literal["m3", "bill_try"] = "m3"
    natural_gas_m3_per_month: float = Field(default=0.0, ge=0.0, le=5_000.0)
    natural_gas_bill_try_per_month: float = Field(default=0.0, ge=0.0, le=100_000.0)
    natural_gas_tariff_try_per_m3: float | None = Field(default=None, gt=0.0, le=200.0)
    lpg_kg_per_month: float = Field(default=0.0, ge=0.0, le=1_000.0)
    coal_kg_per_month: float = Field(default=0.0, ge=0.0, le=5_000.0)
    fuel_oil_liters_per_month: float = Field(default=0.0, ge=0.0, le=5_000.0)
    wood_kg_per_month: float = Field(default=0.0, ge=0.0, le=5_000.0)
    household_size: int = Field(default=1, ge=1, le=20)


class DietRequest(BaseModel):
    mode: Literal["profile", "servings"] = "profile"
    diet_profile: Literal[
        "heavy_meat", "medium_meat", "low_meat", "pescatarian", "vegetarian", "vegan"
    ] = "medium_meat"
    beef_lamb_servings_per_week: float = Field(default=0.0, ge=0.0, le=35.0)
    poultry_servings_per_week: float = Field(default=0.0, ge=0.0, le=35.0)
    fish_servings_per_week: float = Field(default=0.0, ge=0.0, le=35.0)
    dairy_servings_per_week: float = Field(default=0.0, ge=0.0, le=70.0)
    eggs_servings_per_week: float = Field(default=0.0, ge=0.0, le=42.0)


class WasteRequest(BaseModel):
    weekly_waste_kg_household: float = Field(default=10.0, ge=0.0, le=500.0)
    household_size: int = Field(default=1, ge=1, le=20)
    recycling_rate_pct: float = Field(default=0.0, ge=0.0, le=100.0)
    compost_rate_pct: float = Field(default=0.0, ge=0.0, le=100.0)

    @model_validator(mode="after")
    def check_diversion_sum(self) -> "WasteRequest":
        if self.recycling_rate_pct + self.compost_rate_pct > 100.0:
            raise ValueError("recycling_rate_pct + compost_rate_pct cannot exceed 100%")
        return self


class CalculationOptionsRequest(BaseModel):
    factor_version: str = Field(default="v2024.1", pattern=r"^v[0-9]{4}\.[0-9]+$")
    uncertainty_setting: Literal["low", "central", "high"] = "central"


class CalculationRequest(BaseModel):
    transport: TransportRequest = Field(default_factory=TransportRequest)
    electricity: ElectricityRequest = Field(default_factory=ElectricityRequest)
    heating: HeatingRequest = Field(default_factory=HeatingRequest)
    diet: DietRequest = Field(default_factory=DietRequest)
    waste: WasteRequest = Field(default_factory=WasteRequest)
    options: CalculationOptionsRequest = Field(default_factory=CalculationOptionsRequest)

    def to_engine_input(self) -> CalculationInput:
        return CalculationInput(
            transport=TransportInput(**self.transport.model_dump()),
            electricity=ElectricityInput(**self.electricity.model_dump()),
            heating=HeatingInput(**self.heating.model_dump()),
            diet=DietInput(**self.diet.model_dump()),
            waste=WasteInput(**self.waste.model_dump()),
            options=CalculationOptions(**self.options.model_dump()),
        )


class WhatIfRequest(BaseModel):
    calculation: CalculationRequest
    action_ids: list[str] = Field(default_factory=list, max_length=20)


class SaveCalculationRequest(BaseModel):
    label: str = Field(default="", max_length=120)
    calculation: CalculationRequest


class ExportRequest(BaseModel):
    calculation: CalculationRequest
    language: Literal["tr", "en"] = "tr"


class RouteDistanceRequest(BaseModel):
    origin_lat: float = Field(..., ge=-90.0, le=90.0)
    origin_lon: float = Field(..., ge=-180.0, le=180.0)
    dest_lat: float = Field(..., ge=-90.0, le=90.0)
    dest_lon: float = Field(..., ge=-180.0, le=180.0)
    mode: Literal["driving", "transit_approx"] = "driving"


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    display_name: str = Field(default="", max_length=120)
    preferred_language: Literal["tr", "en"] = "tr"
    kvkk_accepted: bool = Field(
        ...,
        description="Explicit KVKK Law No. 6698 consent required to create a stored account.",
    )


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class VerifyEmailRequest(BaseModel):
    code: str = Field(..., min_length=6, max_length=12)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    code: str = Field(..., min_length=6, max_length=12)
    new_password: str = Field(..., min_length=8, max_length=128)


class UserProfileResponse(BaseModel):
    id: int
    email: str
    display_name: str
    preferred_language: str
    email_verified: bool = False
    is_admin: bool = False
    kvkk_consent_at: datetime
    created_at: datetime


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserProfileResponse
    verification_delivery: str | None = None
    verification_error: str | None = None
    preview_verification_code: str | None = None


class SavedCalculationSummary(BaseModel):
    id: int
    label: str
    registry_version: str
    total_annual_t_co2e: float
    rss_low_annual_t_co2e: float
    rss_high_annual_t_co2e: float
    created_at: datetime
    input_payload: dict[str, Any]
    result_payload: dict[str, Any]


class SusSubmitRequest(BaseModel):
    """Anonymous Brooke (1996) 10-item SUS + C4 usefulness & KVKK evaluation."""

    role_group: Literal["student", "academic", "engineer", "general"] = "student"
    language: Literal["tr", "en"] = "tr"
    q1: int = Field(..., ge=1, le=5)
    q2: int = Field(..., ge=1, le=5)
    q3: int = Field(..., ge=1, le=5)
    q4: int = Field(..., ge=1, le=5)
    q5: int = Field(..., ge=1, le=5)
    q6: int = Field(..., ge=1, le=5)
    q7: int = Field(..., ge=1, le=5)
    q8: int = Field(..., ge=1, le=5)
    q9: int = Field(..., ge=1, le=5)
    q10: int = Field(..., ge=1, le=5)
    recommendation_usefulness: int = Field(..., ge=1, le=5)
    transparency_rating: int = Field(..., ge=1, le=5)
    kvkk_comfort: int = Field(..., ge=1, le=5)
    comment: str = Field(default="", max_length=600)


class AiChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(default="", max_length=8000)


class AiChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    calculation: CalculationRequest = Field(default_factory=CalculationRequest)
    history: list[AiChatMessage] = Field(default_factory=list, max_length=16)
    language: Literal["tr", "en"] = "tr"
    persona: Literal["scientist", "coach", "finance", "jury"] = "scientist"


class AdminFlagsUpdateRequest(BaseModel):
    flags: dict[str, bool]


class AdminAnnouncementRequest(BaseModel):
    enabled: bool = False
    text: str = Field(default="", max_length=280)
    variant: Literal["emerald", "cyan", "amber", "rose"] = "emerald"


class AdminCustomModuleRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=90)
    badge: str = Field(default="YENİ", max_length=24)
    description: str = Field(..., min_length=4, max_length=320)
    metric: str = Field(default="", max_length=40)
    link_url: str = Field(default="", max_length=160)
    target_page: Literal["overview", "about", "both"] = "overview"


class AdminCreateUserRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    display_name: str = Field(default="", max_length=120)
    preferred_language: Literal["tr", "en"] = "tr"
    email_verified: bool = True
    is_admin: bool = False


class AdminUpdateUserRequest(BaseModel):
    display_name: str | None = Field(default=None, max_length=120)
    preferred_language: Literal["tr", "en"] | None = None
    email_verified: bool | None = None
