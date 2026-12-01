"""Emission-factor registry schema and provenance tests (C2)."""

from __future__ import annotations

import json
import unittest
from pathlib import Path

from app.engine.registry import get_registry, list_available_versions, validate_registry_data

ROOT = Path(__file__).resolve().parents[2]
FACTORS_ROOT = ROOT / "factors"
SCHEMA_PATH = FACTORS_ROOT / "schema" / "emission_factors.schema.json"


class TestFactorRegistry(unittest.TestCase):
    def test_available_versions_include_2024_and_2023(self) -> None:
        versions = list_available_versions(FACTORS_ROOT)
        self.assertIn("v2024.1", versions)
        self.assertIn("v2023.1", versions)

    def test_all_versions_pass_schema_and_minimum_30_factors(self) -> None:
        for version in list_available_versions(FACTORS_ROOT):
            path = FACTORS_ROOT / version / "factors.json"
            data = json.loads(path.read_text(encoding="utf-8"))
            errors = validate_registry_data(data, schema_path=SCHEMA_PATH)
            self.assertEqual(errors, [], f"{version} validation errors: {errors}")

            reg = get_registry(version)
            self.assertGreaterEqual(len(reg), 30)
            for factor in reg.list_all():
                self.assertTrue(factor.source.strip())
                self.assertTrue(factor.source_citation.strip())
                self.assertTrue(factor.unit.strip())
                self.assertIn(factor.uncertainty_class, {"low", "medium", "high"})

    def test_evced_grid_factors_differ_across_versions(self) -> None:
        f24 = get_registry("v2024.1").get("electricity_tr_consumption_lv")
        f23 = get_registry("v2023.1").get("electricity_tr_consumption_lv")
        self.assertAlmostEqual(f24.value, 0.474, places=3)
        self.assertAlmostEqual(f23.value, 0.481, places=3)
        self.assertNotEqual(f24.value, f23.value)


if __name__ == "__main__":
    unittest.main()
