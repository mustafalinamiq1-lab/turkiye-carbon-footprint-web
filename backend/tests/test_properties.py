"""Property-based & robustness tests using Hypothesis (with stdlib unittest fallback)."""

from __future__ import annotations

import unittest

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
from app.engine.recommendations import apply_what_if

try:
    from hypothesis import given
    from hypothesis import settings as h_settings
    from hypothesis import strategies as st

    HAS_HYPOTHESIS = True
except ImportError:
    HAS_HYPOTHESIS = False


class TestEngineRobustness(unittest.TestCase):
    def test_invalid_negative_inputs_raise_value_error(self) -> None:
        bad = CalculationInput(transport=TransportInput(car_km_per_month=-10))
        with self.assertRaises(ValueError):
            calculate_footprint(bad)

        bad_waste = CalculationInput(
            waste=WasteInput(weekly_waste_kg_household=10, recycling_rate_pct=60, compost_rate_pct=50)
        )
        with self.assertRaises(ValueError):
            calculate_footprint(bad_waste)

        bad_hh = CalculationInput(electricity=ElectricityInput(monthly_kwh=100, household_size=0))
        with self.assertRaises(ValueError):
            calculate_footprint(bad_hh)

    def test_recommendations_strictly_ranked_and_what_if_reduces_footprint(self) -> None:
        inp = CalculationInput(
            transport=TransportInput(
                car_fuel_type="petrol",
                car_km_per_month=1000,
                flight_domestic_km_per_year=3000,
                flight_short_haul_km_per_year=4000,
            ),
            electricity=ElectricityInput(monthly_kwh=350, household_size=2),
            heating=HeatingInput(natural_gas_m3_per_month=120, household_size=2),
            diet=DietInput(mode="profile", diet_profile="heavy_meat"),
            waste=WasteInput(weekly_waste_kg_household=16, household_size=2),
        )
        res = calculate_footprint(inp)
        self.assertGreater(len(res.recommendations), 4)

        savings = [r.estimated_saving_kg_co2e_year for r in res.recommendations]
        self.assertEqual(savings, sorted(savings, reverse=True))

        top_two = [res.recommendations[0].id, res.recommendations[1].id]
        wif = apply_what_if(inp, top_two)
        self.assertLess(wif.new_annual_t_co2e, wif.baseline_annual_t_co2e)
        self.assertGreater(wif.saved_annual_kg_co2e, 0)
        self.assertGreater(wif.reduction_pct, 0)

    def test_uncertainty_setting_ablation_order(self) -> None:
        base_kwargs = dict(
            transport=TransportInput(car_fuel_type="diesel", car_km_per_month=600),
            electricity=ElectricityInput(monthly_kwh=250, household_size=2),
            heating=HeatingInput(natural_gas_m3_per_month=90, household_size=2),
            diet=DietInput(mode="profile", diet_profile="medium_meat"),
            waste=WasteInput(weekly_waste_kg_household=10, household_size=2),
        )
        low_res = calculate_footprint(
            CalculationInput(**base_kwargs, options=CalculationOptions(uncertainty_setting="low")),
            include_recommendations=False,
        )
        cen_res = calculate_footprint(
            CalculationInput(**base_kwargs, options=CalculationOptions(uncertainty_setting="central")),
            include_recommendations=False,
        )
        hi_res = calculate_footprint(
            CalculationInput(**base_kwargs, options=CalculationOptions(uncertainty_setting="high")),
            include_recommendations=False,
        )
        self.assertLess(low_res.selected_annual_kg_co2e, cen_res.selected_annual_kg_co2e)
        self.assertLess(cen_res.selected_annual_kg_co2e, hi_res.selected_annual_kg_co2e)


if HAS_HYPOTHESIS:

    @h_settings(max_examples=60)
    @given(
        car_km=st.floats(min_value=0, max_value=5000, allow_nan=False, allow_infinity=False),
        kwh=st.floats(min_value=0, max_value=2000, allow_nan=False, allow_infinity=False),
        ng_m3=st.floats(min_value=0, max_value=800, allow_nan=False, allow_infinity=False),
        hh=st.integers(min_value=1, max_value=8),
        waste_kg=st.floats(min_value=0, max_value=80, allow_nan=False, allow_infinity=False),
    )
    def test_property_invariants(car_km: float, kwh: float, ng_m3: float, hh: int, waste_kg: float) -> None:
        inp = CalculationInput(
            transport=TransportInput(car_fuel_type="petrol", car_km_per_month=car_km),
            electricity=ElectricityInput(monthly_kwh=kwh, household_size=hh),
            heating=HeatingInput(natural_gas_m3_per_month=ng_m3, household_size=hh),
            diet=DietInput(mode="profile", diet_profile="medium_meat"),
            waste=WasteInput(weekly_waste_kg_household=waste_kg, household_size=hh),
        )
        res = calculate_footprint(inp, include_recommendations=False)
        assert res.total_annual_kg_co2e >= 0
        assert res.linear_low_annual_kg_co2e <= res.rss_low_annual_kg_co2e + 1e-3
        assert res.rss_low_annual_kg_co2e <= res.total_annual_kg_co2e + 1e-3
        assert res.total_annual_kg_co2e <= res.rss_high_annual_kg_co2e + 1e-3
        assert res.rss_high_annual_kg_co2e <= res.linear_high_annual_kg_co2e + 1e-3
        cat_sum = sum(c.annual_kg_co2e for c in res.categories)
        assert abs(cat_sum - res.total_annual_kg_co2e) < 0.05


if __name__ == "__main__":
    unittest.main()
