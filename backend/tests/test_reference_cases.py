"""Reference test suite verifying all 55 hand-calculated cases within ±1% tolerance (C3)."""

from __future__ import annotations

import csv
import unittest
from pathlib import Path

from app.engine.calculator import calculate_footprint
from app.engine.models import (
    CalculationInput,
    CalculationOptions,
    DietInput,
    ElectricityInput,
    HeatingInput,
    TransportInput,
    WasteInput,
)

ROOT = Path(__file__).resolve().parents[2]
REFERENCE_CSV = ROOT / "data" / "reference_cases.csv"
TOLERANCE_PCT = 1.0  # Proposal target: ±1%


def load_reference_cases() -> list[dict[str, str]]:
    with REFERENCE_CSV.open("r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def row_to_input(row: dict[str, str]) -> CalculationInput:
    return CalculationInput(
        transport=TransportInput(
            car_fuel_type=row["car_fuel"],
            car_km_per_month=float(row["car_km_mo"]),
            car_occupancy=float(row["car_occ"]),
            motorcycle_km_per_month=float(row["moto_km_mo"]),
            bus_km_per_month=float(row["bus_km_mo"]),
            minibus_dolmus_km_per_month=float(row["dolmus_km_mo"]),
            metro_tram_km_per_month=float(row["metro_km_mo"]),
            rail_yht_km_per_month=float(row["yht_km_mo"]),
            intercity_coach_km_per_month=float(row["coach_km_mo"]),
            ferry_km_per_month=float(row["ferry_km_mo"]),
            flight_domestic_km_per_year=float(row["flt_dom_yr"]),
            flight_short_haul_km_per_year=float(row["flt_short_yr"]),
            flight_long_haul_km_per_year=float(row["flt_long_yr"]),
        ),
        electricity=ElectricityInput(
            input_mode=row["elec_mode"],
            monthly_kwh=float(row["elec_kwh"]),
            monthly_bill_try=float(row["elec_bill"]),
            household_size=int(row["elec_hh"]),
            renewable_share_pct=float(row["solar_pct"]),
            grid_accounting_mode=row["grid_mode"],
        ),
        heating=HeatingInput(
            natural_gas_input_mode=row["ng_mode"],
            natural_gas_m3_per_month=float(row["ng_m3"]),
            natural_gas_bill_try_per_month=float(row["ng_bill"]),
            lpg_kg_per_month=float(row["lpg_kg"]),
            coal_kg_per_month=float(row["coal_kg"]),
            fuel_oil_liters_per_month=float(row["fuel_oil_l"]),
            wood_kg_per_month=float(row["wood_kg"]),
            household_size=int(row["heat_hh"]),
        ),
        diet=DietInput(
            mode=row["diet_mode"],
            diet_profile=row["diet_profile"],
            beef_lamb_servings_per_week=float(row["beef_wk"]),
            poultry_servings_per_week=float(row["poultry_wk"]),
            fish_servings_per_week=float(row["fish_wk"]),
            dairy_servings_per_week=float(row["dairy_wk"]),
            eggs_servings_per_week=float(row["eggs_wk"]),
        ),
        waste=WasteInput(
            weekly_waste_kg_household=float(row["waste_kg_wk"]),
            household_size=int(row["waste_hh"]),
            recycling_rate_pct=float(row["rec_pct"]),
            compost_rate_pct=float(row["comp_pct"]),
        ),
        options=CalculationOptions(factor_version=row["version"]),
    )


class TestReferenceCases(unittest.TestCase):
    def test_minimum_50_reference_cases_present(self) -> None:
        cases = load_reference_cases()
        self.assertGreaterEqual(len(cases), 50)

    def test_all_55_reference_cases_within_1_percent(self) -> None:
        cases = load_reference_cases()
        for row in cases:
            cid = row["case_id"]
            expected = float(row["expected_annual_kg_co2e"])
            with self.subTest(case_id=cid, desc=row["description"]):
                res = calculate_footprint(row_to_input(row), include_recommendations=False)
                actual = res.total_annual_kg_co2e
                rel_err_pct = abs(actual - expected) / max(expected, 1e-9) * 100.0
                self.assertLessEqual(
                    rel_err_pct,
                    TOLERANCE_PCT,
                    f"{cid} ({row['description']}): actual={actual:.4f}, expected={expected:.4f}, err={rel_err_pct:.4f}%",
                )
                # Also verify uncertainty ordering invariant on every case
                self.assertLessEqual(res.linear_low_annual_kg_co2e, res.rss_low_annual_kg_co2e + 1e-3)
                self.assertLessEqual(res.rss_low_annual_kg_co2e, res.total_annual_kg_co2e + 1e-3)
                self.assertLessEqual(res.total_annual_kg_co2e, res.rss_high_annual_kg_co2e + 1e-3)
                self.assertLessEqual(res.rss_high_annual_kg_co2e, res.linear_high_annual_kg_co2e + 1e-3)


if __name__ == "__main__":
    unittest.main()
