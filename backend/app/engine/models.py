"""Pure-Python dataclasses for calculation engine inputs and outputs."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Any


@dataclass
class TransportInput:
    """Monthly ground travel (km/month) and annual flights (km/year, total passenger-km)."""

    car_fuel_type: str = "petrol"  # petrol | diesel | lpg | hybrid | ev | none
    car_km_per_month: float = 0.0
    car_occupancy: float = 1.0  # >= 1.0; divides vehicle emissions across shared passengers
    motorcycle_km_per_month: float = 0.0
    bus_km_per_month: float = 0.0
    minibus_dolmus_km_per_month: float = 0.0
    metro_tram_km_per_month: float = 0.0
    rail_yht_km_per_month: float = 0.0
    intercity_coach_km_per_month: float = 0.0
    ferry_km_per_month: float = 0.0
    flight_domestic_km_per_year: float = 0.0
    flight_short_haul_km_per_year: float = 0.0
    flight_long_haul_km_per_year: float = 0.0


@dataclass
class ElectricityInput:
    """Household monthly electricity usage via metered kWh or TL bill fallback."""

    input_mode: str = "kwh"  # kwh | bill_try
    monthly_kwh: float = 0.0
    monthly_bill_try: float = 0.0
    tariff_try_per_kwh: float | None = None  # overrides registry default if provided
    household_size: int = 1
    renewable_share_pct: float = 0.0  # 0..100 (% offset by solar PV / green tariff)
    grid_accounting_mode: str = "consumption_lv"  # consumption_lv | consumption_mv | production | eu_reference


@dataclass
class HeatingInput:
    """Household monthly heating & cooking fuels (divided by household_size)."""

    natural_gas_input_mode: str = "m3"  # m3 | bill_try
    natural_gas_m3_per_month: float = 0.0
    natural_gas_bill_try_per_month: float = 0.0
    natural_gas_tariff_try_per_m3: float | None = None
    lpg_kg_per_month: float = 0.0  # 1 standard TR kitchen cylinder = 12 kg
    coal_kg_per_month: float = 0.0
    fuel_oil_liters_per_month: float = 0.0
    wood_kg_per_month: float = 0.0
    household_size: int = 1


@dataclass
class DietInput:
    """Individual dietary footprint via profile OR granular weekly servings."""

    mode: str = "profile"  # profile | servings
    diet_profile: str = "medium_meat"  # heavy_meat | medium_meat | low_meat | pescatarian | vegetarian | vegan
    beef_lamb_servings_per_week: float = 0.0
    poultry_servings_per_week: float = 0.0
    fish_servings_per_week: float = 0.0
    dairy_servings_per_week: float = 0.0
    eggs_servings_per_week: float = 0.0


@dataclass
class WasteInput:
    """Household weekly solid waste with recycling and composting diversion rates."""

    weekly_waste_kg_household: float = 0.0
    household_size: int = 1
    recycling_rate_pct: float = 0.0  # 0..100
    compost_rate_pct: float = 0.0  # 0..100 (recycling + compost capped at 100)


@dataclass
class CalculationOptions:
    factor_version: str = "v2024.1"
    uncertainty_setting: str = "central"  # low | central | high (for ablation/robustness)


@dataclass
class CalculationInput:
    transport: TransportInput = field(default_factory=TransportInput)
    electricity: ElectricityInput = field(default_factory=ElectricityInput)
    heating: HeatingInput = field(default_factory=HeatingInput)
    diet: DietInput = field(default_factory=DietInput)
    waste: WasteInput = field(default_factory=WasteInput)
    options: CalculationOptions = field(default_factory=CalculationOptions)

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> "CalculationInput":
        return cls(
            transport=TransportInput(**data.get("transport", {})),
            electricity=ElectricityInput(**data.get("electricity", {})),
            heating=HeatingInput(**data.get("heating", {})),
            diet=DietInput(**data.get("diet", {})),
            waste=WasteInput(**data.get("waste", {})),
            options=CalculationOptions(**data.get("options", {})),
        )


@dataclass
class LineItemBreakdown:
    """Transparent per-activity audit row exposing formula, factor, source, and uncertainty."""

    category: str
    subcategory: str
    label_en: str
    label_tr: str
    activity_value_annual: float
    activity_unit: str
    factor_id: str
    factor_value: float
    factor_unit: str
    factor_source: str
    factor_citation: str
    factor_year: int
    uncertainty_class: str
    formula: str
    monthly_kg_co2e: float
    annual_kg_co2e: float
    low_annual_kg_co2e: float
    high_annual_kg_co2e: float
    notes: str = ""

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class CategorySummary:
    category: str
    monthly_kg_co2e: float
    annual_kg_co2e: float
    annual_t_co2e: float
    low_annual_kg_co2e: float
    high_annual_kg_co2e: float
    share_pct: float
    item_count: int

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class RecommendationItem:
    id: str
    category: str
    title_en: str
    title_tr: str
    description_en: str
    description_tr: str
    estimated_saving_kg_co2e_year: float
    estimated_saving_t_co2e_year: float
    percent_of_total: float
    difficulty: str  # easy | medium | high
    cost_impact: str  # saves_money | neutral | investment
    source: str
    source_citation: str

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class CalculationResult:
    registry_version: str
    uncertainty_setting: str
    total_monthly_kg_co2e: float
    total_annual_kg_co2e: float
    total_annual_t_co2e: float
    selected_annual_kg_co2e: float
    selected_annual_t_co2e: float
    rss_low_annual_kg_co2e: float
    rss_high_annual_kg_co2e: float
    rss_low_annual_t_co2e: float
    rss_high_annual_t_co2e: float
    linear_low_annual_kg_co2e: float
    linear_high_annual_kg_co2e: float
    categories: list[CategorySummary]
    breakdown: list[LineItemBreakdown]
    recommendations: list[RecommendationItem]
    benchmarks: dict[str, Any]

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class WhatIfResult:
    baseline_annual_t_co2e: float
    new_annual_t_co2e: float
    saved_annual_kg_co2e: float
    saved_annual_t_co2e: float
    reduction_pct: float
    applied_action_ids: list[str]
    new_result: CalculationResult

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)
