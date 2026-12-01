"""Versioned Türkiye emission-factor registry loader and validator.

Zero third-party dependencies in core engine so it runs anywhere (CI, benchmarks, FastAPI).
Uses `jsonschema` when installed for Draft 2020-12 schema validation, with a strict
built-in structural validator fallback.
"""

from __future__ import annotations

import json
import re
from dataclasses import asdict, dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

DEFAULT_REGISTRY_VERSION = "v2024.1"
VALID_CATEGORIES = {"transport", "electricity", "heating", "diet", "waste"}
VALID_UNCERTAINTY_CLASSES = {"low", "medium", "high"}


@dataclass(frozen=True)
class EmissionFactor:
    id: str
    category: str
    subcategory: str
    name_en: str
    name_tr: str
    value: float
    unit: str
    activity_unit: str
    source: str
    source_citation: str
    year: int
    region: str
    uncertainty_class: str
    uncertainty_pct_low: float
    uncertainty_pct_high: float
    notes: str

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def _find_factors_root() -> Path:
    """Locate the top-level `factors/` directory relative to this module or CWD."""
    candidates = [
        Path(__file__).resolve().parents[3] / "factors",  # repo_root/factors
        Path(__file__).resolve().parents[2] / "factors",  # container /app/factors
        Path.cwd() / "factors",
        Path.cwd().parent / "factors",
    ]
    for path in candidates:
        if path.is_dir() and (path / "schema").is_dir():
            return path
    raise FileNotFoundError(
        f"Could not locate factors/ directory. Checked: {[str(c) for c in candidates]}"
    )


def validate_registry_data(data: dict[str, Any], schema_path: Path | None = None) -> list[str]:
    """Validate raw registry JSON dict against JSON Schema and domain invariants.

    Returns a list of error strings (empty list means valid).
    """
    errors: list[str] = []

    # 1. Optional jsonschema Draft 2020-12 check if installed
    if schema_path and schema_path.is_file():
        try:
            import jsonschema  # type: ignore

            schema = json.loads(schema_path.read_text(encoding="utf-8"))
            validator = jsonschema.Draft202012Validator(schema)
            for err in validator.iter_errors(data):
                errors.append(f"Schema error at {list(err.path)}: {err.message}")
        except ImportError:
            pass

    # 2. Built-in strict structural & semantic validation (always runs)
    required_top = {
        "registry_version",
        "release_date",
        "license",
        "region",
        "description",
        "reference_benchmarks",
        "tariff_defaults_try",
        "factors",
    }
    missing_top = required_top - set(data.keys())
    if missing_top:
        errors.append(f"Missing top-level keys: {sorted(missing_top)}")

    version = str(data.get("registry_version", ""))
    if not re.match(r"^v[0-9]{4}\.[0-9]+$", version):
        errors.append(f"Invalid registry_version format: {version!r}")

    if data.get("license") != "CC BY 4.0":
        errors.append(f"Expected license 'CC BY 4.0', got {data.get('license')!r}")

    factors = data.get("factors", [])
    if not isinstance(factors, list) or len(factors) < 30:
        errors.append(f"Registry must contain >= 30 factors (found {len(factors) if isinstance(factors, list) else 'non-list'})")
        return errors

    required_factor_keys = {
        "id",
        "category",
        "subcategory",
        "name_en",
        "name_tr",
        "value",
        "unit",
        "activity_unit",
        "source",
        "source_citation",
        "year",
        "region",
        "uncertainty_class",
        "uncertainty_pct_low",
        "uncertainty_pct_high",
        "notes",
    }

    seen_ids: set[str] = set()
    for idx, f in enumerate(factors):
        if not isinstance(f, dict):
            errors.append(f"Factor #{idx} is not an object")
            continue
        missing_f = required_factor_keys - set(f.keys())
        if missing_f:
            errors.append(f"Factor #{idx} ({f.get('id')}) missing keys: {sorted(missing_f)}")
            continue
        fid = f["id"]
        if fid in seen_ids:
            errors.append(f"Duplicate factor id: {fid}")
        seen_ids.add(fid)
        if f["category"] not in VALID_CATEGORIES:
            errors.append(f"Factor {fid} has invalid category: {f['category']}")
        if f["uncertainty_class"] not in VALID_UNCERTAINTY_CLASSES:
            errors.append(f"Factor {fid} has invalid uncertainty_class: {f['uncertainty_class']}")
        if not isinstance(f["value"], (int, float)) or f["value"] < 0:
            errors.append(f"Factor {fid} has invalid numeric value: {f['value']}")
        if not (2015 <= int(f["year"]) <= 2030):
            errors.append(f"Factor {fid} has out-of-range year: {f['year']}")
        if not (0 <= float(f["uncertainty_pct_low"]) <= 100):
            errors.append(f"Factor {fid} has invalid uncertainty_pct_low")
        if not (0 <= float(f["uncertainty_pct_high"]) <= 200):
            errors.append(f"Factor {fid} has invalid uncertainty_pct_high")

    return errors


class FactorRegistry:
    """In-memory representation of a single versioned emission-factor dataset."""

    def __init__(self, raw_data: dict[str, Any]) -> None:
        self.version: str = raw_data["registry_version"]
        self.release_date: str = raw_data["release_date"]
        self.license: str = raw_data["license"]
        self.region: str = raw_data["region"]
        self.description: str = raw_data["description"]
        self.reference_benchmarks: dict[str, Any] = dict(raw_data["reference_benchmarks"])
        self.tariff_defaults_try: dict[str, Any] = dict(raw_data["tariff_defaults_try"])
        self._factors: dict[str, EmissionFactor] = {
            item["id"]: EmissionFactor(**item) for item in raw_data["factors"]
        }

    def get(self, factor_id: str) -> EmissionFactor:
        if factor_id not in self._factors:
            raise KeyError(f"Unknown emission factor '{factor_id}' in registry {self.version}")
        return self._factors[factor_id]

    def list_all(self, category: str | None = None) -> list[EmissionFactor]:
        items = list(self._factors.values())
        if category:
            items = [f for f in items if f.category == category]
        return items

    def __len__(self) -> int:
        return len(self._factors)

    def to_metadata_dict(self) -> dict[str, Any]:
        return {
            "registry_version": self.version,
            "release_date": self.release_date,
            "license": self.license,
            "region": self.region,
            "description": self.description,
            "factor_count": len(self._factors),
            "reference_benchmarks": self.reference_benchmarks,
            "tariff_defaults_try": self.tariff_defaults_try,
        }

    @classmethod
    def from_file(cls, path: Path, validate: bool = True) -> "FactorRegistry":
        raw_data = json.loads(path.read_text(encoding="utf-8"))
        if validate:
            schema_path = path.parents[1] / "schema" / "emission_factors.schema.json"
            errors = validate_registry_data(raw_data, schema_path=schema_path)
            if errors:
                raise ValueError(f"Invalid factor registry {path}: {'; '.join(errors)}")
        return cls(raw_data)


def list_available_versions(factors_root: Path | None = None) -> list[str]:
    root = factors_root or _find_factors_root()
    versions = [
        p.name
        for p in root.iterdir()
        if p.is_dir() and re.match(r"^v[0-9]{4}\.[0-9]+$", p.name) and (p / "factors.json").is_file()
    ]
    return sorted(versions, reverse=True)


@lru_cache(maxsize=8)
def get_registry(version: str = DEFAULT_REGISTRY_VERSION) -> FactorRegistry:
    root = _find_factors_root()
    factor_file = root / version / "factors.json"
    if not factor_file.is_file():
        available = list_available_versions(root)
        raise FileNotFoundError(
            f"Factor registry version '{version}' not found. Available: {available}"
        )
    return FactorRegistry.from_file(factor_file, validate=True)
