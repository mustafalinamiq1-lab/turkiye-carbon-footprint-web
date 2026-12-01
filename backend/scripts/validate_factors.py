"""CI / CLI script to validate all versioned emission-factor registries against JSON Schema."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

from app.engine.registry import list_available_versions, validate_registry_data


def main() -> int:
    factors_root = ROOT / "factors"
    schema_path = factors_root / "schema" / "emission_factors.schema.json"
    versions = list_available_versions(factors_root)
    if not versions:
        print("ERROR: No factor registry versions found.", file=sys.stderr)
        return 1

    all_ok = True
    for version in versions:
        path = factors_root / version / "factors.json"
        raw = json.loads(path.read_text(encoding="utf-8"))
        errors = validate_registry_data(raw, schema_path=schema_path)
        if errors:
            all_ok = False
            print(f"[FAIL] {version} ({path}):")
            for e in errors:
                print(f"  - {e}")
        else:
            print(f"[PASS] {version}: {len(raw['factors'])} factors validated against schema.")

    return 0 if all_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
