"""Core transparent calculation engine with uncertainty propagation.

Implements:
  E_item = activity_annual * emission_factor
with per-item provenance, formula traceability, and both RSS (root-sum-square)
and linear uncertainty bounds across all 5 Türkiye lifestyle categories.
"""

from __future__ import annotations

import math
from typing import Iterable

from .models import (
    CalculationInput,
    CalculationResult,
    CategorySummary,
    LineItemBreakdown,
)
from .registry import EmissionFactor, FactorRegistry, get_registry

MONTHS_PER_YEAR = 12.0
WEEKS_PER_YEAR = 52.0
BILL_CONVERSION_EXTRA_UNCERTAINTY_PCT = 10.0

CAR_FACTOR_MAP = {
    "petrol": "transport_car_petrol",
    "diesel": "transport_car_diesel",
    "lpg": "transport_car_lpg",
    "hybrid": "transport_car_hybrid",
    "ev": "transport_car_ev_kwh_per_km",
}

GRID_FACTOR_MAP = {
    "consumption_lv": "electricity_tr_consumption_lv",
    "consumption_mv": "electricity_tr_consumption_mv",
    "production": "electricity_tr_production",
    "eu_reference": "electricity_eu_average_ref",
}

DIET_PROFILE_MAP = {
    "heavy_meat": "diet_profile_heavy_meat",
    "medium_meat": "diet_profile_medium_meat",
    "low_meat": "diet_profile_low_meat",
    "pescatarian": "diet_profile_pescatarian",
    "vegetarian": "diet_profile_vegetarian",
    "vegan": "diet_profile_vegan",
}

ALL_CATEGORIES = ("transport", "electricity", "heating", "diet", "waste")


def _validate_non_negative(value: float, name: str) -> float:
    if not math.isfinite(value) or value < 0:
        raise ValueError(f"{name} must be a finite non-negative number (got {value})")
    return float(value)


def _validate_positive_int(value: int, name: str) -> int:
    if int(value) < 1:
        raise ValueError(f"{name} must be >= 1 (got {value})")
    return int(value)


def _validate_pct(value: float, name: str) -> float:
    if not math.isfinite(value) or value < 0 or value > 100:
        raise ValueError(f"{name} must be between 0 and 100 (got {value})")
    return float(value)


def _make_item(
    *,
    factor: EmissionFactor,
    activity_annual: float,
    formula: str,
    effective_factor_value: float | None = None,
    effective_factor_unit: str | None = None,
    extra_uncertainty_pct: float = 0.0,
    label_en: str | None = None,
    label_tr: str | None = None,
    notes: str | None = None,
) -> LineItemBreakdown:
    ef_val = factor.value if effective_factor_value is None else effective_factor_value
    ef_unit = factor.unit if effective_factor_unit is None else effective_factor_unit
    annual_kg = activity_annual * ef_val
    monthly_kg = annual_kg / MONTHS_PER_YEAR

    # Combine base factor uncertainty with any extra conversion uncertainty (e.g. TL bill) in quadrature
    u_low_pct = math.hypot(factor.uncertainty_pct_low, extra_uncertainty_pct)
    u_high_pct = math.hypot(factor.uncertainty_pct_high, extra_uncertainty_pct)

    low_kg = max(0.0, annual_kg * (1.0 - u_low_pct / 100.0))
    high_kg = annual_kg * (1.0 + u_high_pct / 100.0)

    return LineItemBreakdown(
        category=factor.category,
        subcategory=factor.subcategory,
        label_en=label_en or factor.name_en,
        label_tr=label_tr or factor.name_tr,
        activity_value_annual=round(activity_annual, 4),
        activity_unit=factor.activity_unit,
        factor_id=factor.id,
        factor_value=round(ef_val, 6),
        factor_unit=ef_unit,
        factor_source=factor.source,
        factor_citation=factor.source_citation,
        factor_year=factor.year,
        uncertainty_class=factor.uncertainty_class,
        formula=formula,
        monthly_kg_co2e=round(monthly_kg, 4),
        annual_kg_co2e=round(annual_kg, 4),
        low_annual_kg_co2e=round(low_kg, 4),
        high_annual_kg_co2e=round(high_kg, 4),
        notes=notes if notes is not None else factor.notes,
    )


def _compute_transport(
    calc_input: CalculationInput, registry: FactorRegistry, active_grid_factor: EmissionFactor
) -> list[LineItemBreakdown]:
    t = calc_input.transport
    items: list[LineItemBreakdown] = []

    car_km_mo = _validate_non_negative(t.car_km_per_month, "car_km_per_month")
    occupancy = float(t.car_occupancy)
    if not math.isfinite(occupancy) or occupancy < 1.0:
        raise ValueError(f"car_occupancy must be >= 1.0 (got {t.car_occupancy})")

    if car_km_mo > 0 and t.car_fuel_type != "none":
        if t.car_fuel_type not in CAR_FACTOR_MAP:
            raise ValueError(f"Unsupported car_fuel_type: {t.car_fuel_type}")
        factor = registry.get(CAR_FACTOR_MAP[t.car_fuel_type])
        annual_km = (car_km_mo * MONTHS_PER_YEAR) / occupancy
        if t.car_fuel_type == "ev":
            # EV coupled dynamically to Türkiye grid factor
            ef_per_km = factor.value * active_grid_factor.value
            annual_kg = annual_km * ef_per_km
            formula = (
                f"({car_km_mo:.1f} km/mo × 12 / {occupancy:.1f} occ) × "
                f"{factor.value:.3f} kWh/km × {active_grid_factor.value:.3f} kgCO2e/kWh = {annual_kg:.2f} kgCO2e/yr"
            )
            items.append(
                _make_item(
                    factor=factor,
                    activity_annual=annual_km,
                    effective_factor_value=ef_per_km,
                    effective_factor_unit="kgCO2e/km",
                    extra_uncertainty_pct=active_grid_factor.uncertainty_pct_high,
                    formula=formula,
                    notes=f"Coupled to {active_grid_factor.id} ({active_grid_factor.value} kgCO2e/kWh, {active_grid_factor.year}).",
                )
            )
        else:
            annual_kg = annual_km * factor.value
            formula = (
                f"({car_km_mo:.1f} km/mo × 12 / {occupancy:.1f} occ) × "
                f"{factor.value:.3f} kgCO2e/km = {annual_kg:.2f} kgCO2e/yr"
            )
            items.append(_make_item(factor=factor, activity_annual=annual_km, formula=formula))

    monthly_modes = [
        ("motorcycle_km_per_month", t.motorcycle_km_per_month, "transport_motorcycle"),
        ("bus_km_per_month", t.bus_km_per_month, "transport_bus_city"),
        ("minibus_dolmus_km_per_month", t.minibus_dolmus_km_per_month, "transport_minibus_dolmus"),
        ("metro_tram_km_per_month", t.metro_tram_km_per_month, "transport_metro_tram"),
        ("rail_yht_km_per_month", t.rail_yht_km_per_month, "transport_rail_yht"),
        ("intercity_coach_km_per_month", t.intercity_coach_km_per_month, "transport_intercity_coach"),
        ("ferry_km_per_month", t.ferry_km_per_month, "transport_ferry_passenger"),
    ]
    for field_name, monthly_km, fid in monthly_modes:
        val = _validate_non_negative(monthly_km, field_name)
        if val > 0:
            factor = registry.get(fid)
            annual_km = val * MONTHS_PER_YEAR
            annual_kg = annual_km * factor.value
            formula = f"{val:.1f} km/mo × 12 × {factor.value:.3f} {factor.unit} = {annual_kg:.2f} kgCO2e/yr"
            items.append(_make_item(factor=factor, activity_annual=annual_km, formula=formula))

    flight_modes = [
        ("flight_domestic_km_per_year", t.flight_domestic_km_per_year, "transport_flight_domestic"),
        ("flight_short_haul_km_per_year", t.flight_short_haul_km_per_year, "transport_flight_short_haul"),
        ("flight_long_haul_km_per_year", t.flight_long_haul_km_per_year, "transport_flight_long_haul"),
    ]
    for field_name, annual_km, fid in flight_modes:
        val = _validate_non_negative(annual_km, field_name)
        if val > 0:
            factor = registry.get(fid)
            annual_kg = val * factor.value
            formula = f"{val:.1f} km/yr × {factor.value:.3f} {factor.unit} = {annual_kg:.2f} kgCO2e/yr"
            items.append(_make_item(factor=factor, activity_annual=val, formula=formula))

    return items


def _compute_electricity(
    calc_input: CalculationInput, registry: FactorRegistry
) -> tuple[list[LineItemBreakdown], EmissionFactor]:
    e = calc_input.electricity
    household = _validate_positive_int(e.household_size, "electricity.household_size")
    renewable_pct = _validate_pct(e.renewable_share_pct, "renewable_share_pct")

    if e.grid_accounting_mode not in GRID_FACTOR_MAP:
        raise ValueError(f"Unsupported grid_accounting_mode: {e.grid_accounting_mode}")
    grid_factor = registry.get(GRID_FACTOR_MAP[e.grid_accounting_mode])

    extra_u = 0.0
    note_suffix = ""
    if e.input_mode == "bill_try":
        bill_try = _validate_non_negative(e.monthly_bill_try, "monthly_bill_try")
        tariff = (
            float(e.tariff_try_per_kwh)
            if e.tariff_try_per_kwh is not None
            else float(registry.tariff_defaults_try["electricity_try_per_kwh"])
        )
        if tariff <= 0:
            raise ValueError("tariff_try_per_kwh must be > 0")
        monthly_kwh_household = bill_try / tariff
        extra_u = BILL_CONVERSION_EXTRA_UNCERTAINTY_PCT
        note_suffix = f" Estimated from {bill_try:.2f} TL/mo ÷ {tariff:.2f} TL/kWh (+10% billing uncertainty)."
    elif e.input_mode == "kwh":
        monthly_kwh_household = _validate_non_negative(e.monthly_kwh, "monthly_kwh")
    else:
        raise ValueError(f"Unsupported electricity.input_mode: {e.input_mode}")

    if monthly_kwh_household <= 0:
        return [], grid_factor

    annual_kwh_per_person = (monthly_kwh_household * MONTHS_PER_YEAR) / household
    items: list[LineItemBreakdown] = []

    grid_share = (100.0 - renewable_pct) / 100.0
    if grid_share > 0:
        grid_kwh = annual_kwh_per_person * grid_share
        annual_kg = grid_kwh * grid_factor.value
        formula = (
            f"({monthly_kwh_household:.1f} kWh/mo × 12 / {household} ppl × {grid_share:.2f} grid) × "
            f"{grid_factor.value:.3f} kgCO2e/kWh = {annual_kg:.2f} kgCO2e/yr"
        )
        items.append(
            _make_item(
                factor=grid_factor,
                activity_annual=grid_kwh,
                extra_uncertainty_pct=extra_u,
                formula=formula,
                notes=(grid_factor.notes + note_suffix).strip(),
            )
        )

    if renewable_pct > 0:
        solar_factor = registry.get("electricity_solar_rooftop")
        solar_kwh = annual_kwh_per_person * (renewable_pct / 100.0)
        annual_kg = solar_kwh * solar_factor.value
        formula = (
            f"({monthly_kwh_household:.1f} kWh/mo × 12 / {household} ppl × {renewable_pct / 100.0:.2f} solar) × "
            f"{solar_factor.value:.3f} kgCO2e/kWh = {annual_kg:.2f} kgCO2e/yr"
        )
        items.append(
            _make_item(
                factor=solar_factor,
                activity_annual=solar_kwh,
                extra_uncertainty_pct=extra_u,
                formula=formula,
                notes=(solar_factor.notes + note_suffix).strip(),
            )
        )

    return items, grid_factor


def _compute_heating(calc_input: CalculationInput, registry: FactorRegistry) -> list[LineItemBreakdown]:
    h = calc_input.heating
    household = _validate_positive_int(h.household_size, "heating.household_size")
    items: list[LineItemBreakdown] = []

    # Natural gas (m3 or TL bill)
    ng_extra_u = 0.0
    ng_note_suffix = ""
    if h.natural_gas_input_mode == "bill_try":
        bill_try = _validate_non_negative(h.natural_gas_bill_try_per_month, "natural_gas_bill_try_per_month")
        tariff = (
            float(h.natural_gas_tariff_try_per_m3)
            if h.natural_gas_tariff_try_per_m3 is not None
            else float(registry.tariff_defaults_try["natural_gas_try_per_m3"])
        )
        if tariff <= 0:
            raise ValueError("natural_gas_tariff_try_per_m3 must be > 0")
        ng_m3_mo = bill_try / tariff
        ng_extra_u = BILL_CONVERSION_EXTRA_UNCERTAINTY_PCT
        ng_note_suffix = f" Estimated from {bill_try:.2f} TL/mo ÷ {tariff:.2f} TL/m³ (+10% billing uncertainty)."
    elif h.natural_gas_input_mode == "m3":
        ng_m3_mo = _validate_non_negative(h.natural_gas_m3_per_month, "natural_gas_m3_per_month")
    else:
        raise ValueError(f"Unsupported natural_gas_input_mode: {h.natural_gas_input_mode}")

    if ng_m3_mo > 0:
        factor = registry.get("heating_natural_gas_m3")
        annual_m3 = (ng_m3_mo * MONTHS_PER_YEAR) / household
        annual_kg = annual_m3 * factor.value
        formula = (
            f"({ng_m3_mo:.1f} m³/mo × 12 / {household} ppl) × "
            f"{factor.value:.2f} kgCO2e/m³ = {annual_kg:.2f} kgCO2e/yr"
        )
        items.append(
            _make_item(
                factor=factor,
                activity_annual=annual_m3,
                extra_uncertainty_pct=ng_extra_u,
                formula=formula,
                notes=(factor.notes + ng_note_suffix).strip(),
            )
        )

    other_fuels = [
        ("lpg_kg_per_month", h.lpg_kg_per_month, "heating_lpg_kg", "kg"),
        ("coal_kg_per_month", h.coal_kg_per_month, "heating_coal_kg", "kg"),
        ("fuel_oil_liters_per_month", h.fuel_oil_liters_per_month, "heating_fuel_oil_liter", "L"),
        ("wood_kg_per_month", h.wood_kg_per_month, "heating_wood_kg", "kg"),
    ]
    for field_name, monthly_qty, fid, unit_lbl in other_fuels:
        val = _validate_non_negative(monthly_qty, field_name)
        if val > 0:
            factor = registry.get(fid)
            annual_qty = (val * MONTHS_PER_YEAR) / household
            annual_kg = annual_qty * factor.value
            formula = (
                f"({val:.1f} {unit_lbl}/mo × 12 / {household} ppl) × "
                f"{factor.value:.2f} {factor.unit} = {annual_kg:.2f} kgCO2e/yr"
            )
            items.append(_make_item(factor=factor, activity_annual=annual_qty, formula=formula))

    return items


def _compute_diet(calc_input: CalculationInput, registry: FactorRegistry) -> list[LineItemBreakdown]:
    d = calc_input.diet
    items: list[LineItemBreakdown] = []

    if d.mode == "profile":
        if d.diet_profile not in DIET_PROFILE_MAP:
            raise ValueError(f"Unsupported diet_profile: {d.diet_profile}")
        factor = registry.get(DIET_PROFILE_MAP[d.diet_profile])
        formula = f"1 person-year × {factor.value:.1f} kgCO2e/year = {factor.value:.2f} kgCO2e/yr"
        items.append(_make_item(factor=factor, activity_annual=1.0, formula=formula))
    elif d.mode == "servings":
        # Always add plant-based staple baseline for full calorie coverage
        base = registry.get("diet_item_plant_baseline")
        items.append(
            _make_item(
                factor=base,
                activity_annual=1.0,
                formula=f"1 person-year × {base.value:.1f} kgCO2e/year = {base.value:.2f} kgCO2e/yr",
            )
        )
        serving_specs = [
            ("beef_lamb_servings_per_week", d.beef_lamb_servings_per_week, "diet_item_beef_lamb_serving"),
            ("poultry_servings_per_week", d.poultry_servings_per_week, "diet_item_poultry_serving"),
            ("fish_servings_per_week", d.fish_servings_per_week, "diet_item_fish_serving"),
            ("dairy_servings_per_week", d.dairy_servings_per_week, "diet_item_dairy_serving"),
            ("eggs_servings_per_week", d.eggs_servings_per_week, "diet_item_eggs_serving"),
        ]
        for field_name, weekly_srv, fid in serving_specs:
            val = _validate_non_negative(weekly_srv, field_name)
            if val > 0:
                factor = registry.get(fid)
                annual_srv = val * WEEKS_PER_YEAR
                annual_kg = annual_srv * factor.value
                formula = (
                    f"{val:.1f} servings/wk × 52 × {factor.value:.2f} kgCO2e/serving = {annual_kg:.2f} kgCO2e/yr"
                )
                items.append(_make_item(factor=factor, activity_annual=annual_srv, formula=formula))
    else:
        raise ValueError(f"Unsupported diet.mode: {d.mode}")

    return items


def _compute_waste(calc_input: CalculationInput, registry: FactorRegistry) -> list[LineItemBreakdown]:
    w = calc_input.waste
    weekly_kg = _validate_non_negative(w.weekly_waste_kg_household, "weekly_waste_kg_household")
    household = _validate_positive_int(w.household_size, "waste.household_size")
    recycle_pct = _validate_pct(w.recycling_rate_pct, "recycling_rate_pct")
    compost_pct = _validate_pct(w.compost_rate_pct, "compost_rate_pct")

    if recycle_pct + compost_pct > 100.0:
        raise ValueError(
            f"recycling_rate_pct ({recycle_pct}) + compost_rate_pct ({compost_pct}) cannot exceed 100%"
        )

    if weekly_kg <= 0:
        return []

    annual_kg_per_person = (weekly_kg * WEEKS_PER_YEAR) / household
    landfill_share = (100.0 - recycle_pct - compost_pct) / 100.0
    recycle_share = recycle_pct / 100.0
    compost_share = compost_pct / 100.0

    items: list[LineItemBreakdown] = []

    if landfill_share > 0:
        f_landfill = registry.get("waste_municipal_landfill_kg")
        qty = annual_kg_per_person * landfill_share
        annual_kg = qty * f_landfill.value
        formula = (
            f"({weekly_kg:.1f} kg/wk × 52 / {household} ppl × {landfill_share:.2f} landfill) × "
            f"{f_landfill.value:.3f} kgCO2e/kg = {annual_kg:.2f} kgCO2e/yr"
        )
        items.append(_make_item(factor=f_landfill, activity_annual=qty, formula=formula))

    if recycle_share > 0:
        f_rec = registry.get("waste_recycling_credit_kg")
        qty = annual_kg_per_person * recycle_share
        annual_kg = qty * f_rec.value
        formula = (
            f"({weekly_kg:.1f} kg/wk × 52 / {household} ppl × {recycle_share:.2f} recycled) × "
            f"{f_rec.value:.3f} kgCO2e/kg = {annual_kg:.2f} kgCO2e/yr"
        )
        items.append(_make_item(factor=f_rec, activity_annual=qty, formula=formula))

    if compost_share > 0:
        f_comp = registry.get("waste_compost_kg")
        qty = annual_kg_per_person * compost_share
        annual_kg = qty * f_comp.value
        formula = (
            f"({weekly_kg:.1f} kg/wk × 52 / {household} ppl × {compost_share:.2f} composted) × "
            f"{f_comp.value:.3f} kgCO2e/kg = {annual_kg:.2f} kgCO2e/yr"
        )
        items.append(_make_item(factor=f_comp, activity_annual=qty, formula=formula))

    return items


def _rss_bounds(items: Iterable[LineItemBreakdown]) -> tuple[float, float, float]:
    """Return (central_sum, rss_low, rss_high) using quadrature propagation of half-widths."""
    items_list = list(items)
    central = sum(i.annual_kg_co2e for i in items_list)
    low_sq = sum((i.annual_kg_co2e - i.low_annual_kg_co2e) ** 2 for i in items_list)
    high_sq = sum((i.high_annual_kg_co2e - i.annual_kg_co2e) ** 2 for i in items_list)
    rss_low = max(0.0, central - math.sqrt(low_sq))
    rss_high = central + math.sqrt(high_sq)
    return central, rss_low, rss_high


def calculate_footprint(
    calc_input: CalculationInput,
    registry: FactorRegistry | None = None,
    include_recommendations: bool = True,
) -> CalculationResult:
    """Compute personal carbon footprint across all 5 categories with full traceability."""
    reg = registry or get_registry(calc_input.options.factor_version)
    setting = calc_input.options.uncertainty_setting
    if setting not in {"low", "central", "high"}:
        raise ValueError(f"Unsupported uncertainty_setting: {setting}")

    elec_items, active_grid_factor = _compute_electricity(calc_input, reg)
    transport_items = _compute_transport(calc_input, reg, active_grid_factor)
    heating_items = _compute_heating(calc_input, reg)
    diet_items = _compute_diet(calc_input, reg)
    waste_items = _compute_waste(calc_input, reg)

    all_items = transport_items + elec_items + heating_items + diet_items + waste_items

    total_central, rss_low, rss_high = _rss_bounds(all_items)
    linear_low = sum(i.low_annual_kg_co2e for i in all_items)
    linear_high = sum(i.high_annual_kg_co2e for i in all_items)

    if setting == "low":
        selected_annual = rss_low
    elif setting == "high":
        selected_annual = rss_high
    else:
        selected_annual = total_central

    categories: list[CategorySummary] = []
    for cat in ALL_CATEGORIES:
        cat_items = [i for i in all_items if i.category == cat]
        cat_central, cat_low, cat_high = _rss_bounds(cat_items)
        share_pct = (cat_central / total_central * 100.0) if total_central > 0 else 0.0
        categories.append(
            CategorySummary(
                category=cat,
                monthly_kg_co2e=round(cat_central / MONTHS_PER_YEAR, 4),
                annual_kg_co2e=round(cat_central, 4),
                annual_t_co2e=round(cat_central / 1000.0, 4),
                low_annual_kg_co2e=round(cat_low, 4),
                high_annual_kg_co2e=round(cat_high, 4),
                share_pct=round(share_pct, 2),
                item_count=len(cat_items),
            )
        )

    total_t = total_central / 1000.0
    ref = reg.reference_benchmarks
    benchmarks = {
        "turkiye_per_capita_tco2e_year": ref["turkiye_per_capita_tco2e_year"],
        "global_per_capita_tco2e_year": ref["global_per_capita_tco2e_year"],
        "paris_2050_target_tco2e_year": ref["paris_2050_target_tco2e_year"],
        "vs_turkiye_avg_pct": round(
            ((total_t - ref["turkiye_per_capita_tco2e_year"]) / ref["turkiye_per_capita_tco2e_year"]) * 100.0,
            1,
        )
        if ref["turkiye_per_capita_tco2e_year"] > 0
        else 0.0,
        "vs_paris_target_ratio": round(total_t / ref["paris_2050_target_tco2e_year"], 2)
        if ref["paris_2050_target_tco2e_year"] > 0
        else 0.0,
        "source": ref["source"],
    }

    result = CalculationResult(
        registry_version=reg.version,
        uncertainty_setting=setting,
        total_monthly_kg_co2e=round(total_central / MONTHS_PER_YEAR, 4),
        total_annual_kg_co2e=round(total_central, 4),
        total_annual_t_co2e=round(total_t, 4),
        selected_annual_kg_co2e=round(selected_annual, 4),
        selected_annual_t_co2e=round(selected_annual / 1000.0, 4),
        rss_low_annual_kg_co2e=round(rss_low, 4),
        rss_high_annual_kg_co2e=round(rss_high, 4),
        rss_low_annual_t_co2e=round(rss_low / 1000.0, 4),
        rss_high_annual_t_co2e=round(rss_high / 1000.0, 4),
        linear_low_annual_kg_co2e=round(linear_low, 4),
        linear_high_annual_kg_co2e=round(linear_high, 4),
        categories=categories,
        breakdown=all_items,
        recommendations=[],
        benchmarks=benchmarks,
    )

    if include_recommendations:
        from .recommendations import generate_recommendations

        result.recommendations = generate_recommendations(calc_input, result, reg)

    return result
