"""Reproducible persona-based cross-calculator consistency benchmark & ablation suite (C5).

Runs our calculation engine on all 5 Türkiye personas, compares against 3 established
calculators (Carbon Footprint Ltd., WWF-UK, CoolClimate/EPA), computes Mean Absolute
Deviation (MAD), and executes factor-version, grid-mode, and uncertainty ablations.
"""

from __future__ import annotations

import copy
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.engine.calculator import calculate_footprint
from app.engine.models import CalculationInput

PERSONAS_PATH = ROOT / "benchmarks" / "personas" / "turkiye_personas.json"
RESULTS_DIR = ROOT / "benchmarks" / "results"


def main() -> int:
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    spec = json.loads(PERSONAS_PATH.read_text(encoding="utf-8"))
    personas = spec["personas"]

    benchmark_rows = []
    ablation_rows = []
    abs_diffs = {"carbon_footprint_ltd": [], "wwf_uk": [], "coolclimate_epa": []}

    for p in personas:
        inp = CalculationInput.from_dict(p["input"])
        res = calculate_footprint(inp)
        ours = res.total_annual_t_co2e
        refs = p["external_reference_tco2e_year"]

        for k in abs_diffs:
            abs_diffs[k].append(abs(ours - refs[k]))

        benchmark_rows.append(
            {
                "persona_id": p["id"],
                "persona_name": p["name"],
                "ours_central_t": round(ours, 3),
                "ours_rss_low_t": round(res.rss_low_annual_t_co2e, 3),
                "ours_rss_high_t": round(res.rss_high_annual_t_co2e, 3),
                "carbon_footprint_ltd_t": refs["carbon_footprint_ltd"],
                "delta_cfl_t": round(ours - refs["carbon_footprint_ltd"], 3),
                "wwf_uk_t": refs["wwf_uk"],
                "delta_wwf_t": round(ours - refs["wwf_uk"], 3),
                "coolclimate_epa_t": refs["coolclimate_epa"],
                "delta_epa_t": round(ours - refs["coolclimate_epa"], 3),
                "top_recommendation": res.recommendations[0].id if res.recommendations else "",
                "top_rec_saving_t": res.recommendations[0].estimated_saving_t_co2e_year
                if res.recommendations
                else 0.0,
            }
        )

        # Ablation 1: Registry version v2023.1 vs v2024.1
        inp_2023 = copy.deepcopy(inp)
        inp_2023.options.factor_version = "v2023.1"
        res_2023 = calculate_footprint(inp_2023, include_recommendations=False)

        # Ablation 2: Grid mode production vs consumption_lv vs eu_reference
        inp_prod = copy.deepcopy(inp)
        inp_prod.electricity.grid_accounting_mode = "production"
        res_prod = calculate_footprint(inp_prod, include_recommendations=False)

        inp_eu = copy.deepcopy(inp)
        inp_eu.electricity.grid_accounting_mode = "eu_reference"
        res_eu = calculate_footprint(inp_eu, include_recommendations=False)

        ablation_rows.append(
            {
                "persona_id": p["id"],
                "v2024_lv_central_t": round(ours, 3),
                "v2023_lv_central_t": round(res_2023.total_annual_t_co2e, 3),
                "version_delta_kg": round(
                    (res_2023.total_annual_kg_co2e - res.total_annual_kg_co2e), 2
                ),
                "v2024_production_grid_t": round(res_prod.total_annual_t_co2e, 3),
                "v2024_eu_ref_grid_t": round(res_eu.total_annual_t_co2e, 3),
                "uncertainty_low_rss_t": round(res.rss_low_annual_t_co2e, 3),
                "uncertainty_high_rss_t": round(res.rss_high_annual_t_co2e, 3),
                "uncertainty_half_width_pct": round(
                    ((res.rss_high_annual_t_co2e - res.rss_low_annual_t_co2e) / 2.0 / ours) * 100.0,
                    1,
                ),
            }
        )

    # Write CSVs
    bench_csv = RESULTS_DIR / "benchmark_results.csv"
    with bench_csv.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(benchmark_rows[0].keys()))
        writer.writeheader()
        writer.writerows(benchmark_rows)

    ablation_csv = RESULTS_DIR / "ablation_results.csv"
    with ablation_csv.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(ablation_rows[0].keys()))
        writer.writeheader()
        writer.writerows(ablation_rows)

    mad_cfl = sum(abs_diffs["carbon_footprint_ltd"]) / len(personas)
    mad_wwf = sum(abs_diffs["wwf_uk"]) / len(personas)
    mad_epa = sum(abs_diffs["coolclimate_epa"]) / len(personas)

    summary_lines = [
        "# Cross-Calculator Consistency Benchmark & Ablation Report (C5)",
        "",
        "## Mean Absolute Deviation (MAD) across 5 Türkiye Standard Personas",
        f"- **vs. Carbon Footprint Ltd. (Activity-Based):** `{mad_cfl:.3f} t CO₂e/yr`",
        f"- **vs. WWF-UK (Consumption-Based MRIO):** `{mad_wwf:.3f} t CO₂e/yr` (includes embodied goods/services scope)",
        f"- **vs. CoolClimate / US EPA:** `{mad_epa:.3f} t CO₂e/yr` (US grid/fleet & consumption scope)",
        "",
        "## Persona Results (t CO₂e/year)",
        "| Persona | Ours (Central) | RSS Range | CarbonFootprint Ltd | WWF-UK | CoolClimate/EPA | Top Action Saving |",
        "| :--- | :---: | :---: | :---: | :---: | :---: | :---: |",
    ]
    for r in benchmark_rows:
        summary_lines.append(
            f"| {r['persona_name']} | **{r['ours_central_t']:.2f}** | "
            f"{r['ours_rss_low_t']:.2f}–{r['ours_rss_high_t']:.2f} | "
            f"{r['carbon_footprint_ltd_t']:.2f} ({r['delta_cfl_t']:+.2f}) | "
            f"{r['wwf_uk_t']:.2f} ({r['delta_wwf_t']:+.2f}) | "
            f"{r['coolclimate_epa_t']:.2f} ({r['delta_epa_t']:+.2f}) | "
            f"`{r['top_recommendation']}` (-{r['top_rec_saving_t']:.2f} t) |"
        )

    summary_lines += [
        "",
        "## Factor-Version & Grid-Accounting Ablation (t CO₂e/year)",
        "| Persona | v2024.1 LV (0.474) | v2023.1 LV (0.481) | Δ Version (kg) | Production Grid (0.438) | EU-27 Grid (0.251) | Uncertainty ±% |",
        "| :--- | :---: | :---: | :---: | :---: | :---: | :---: |",
    ]
    for a in ablation_rows:
        summary_lines.append(
            f"| {a['persona_id']} | {a['v2024_lv_central_t']:.3f} | {a['v2023_lv_central_t']:.3f} | "
            f"{a['version_delta_kg']:+.1f} kg | {a['v2024_production_grid_t']:.3f} | "
            f"{a['v2024_eu_ref_grid_t']:.3f} | ±{a['uncertainty_half_width_pct']}% |"
        )

    summary_md = RESULTS_DIR / "BENCHMARK_SUMMARY.md"
    summary_md.write_text("\n".join(summary_lines) + "\n", encoding="utf-8")

    print(f"Benchmark complete. Wrote:\n  - {bench_csv}\n  - {ablation_csv}\n  - {summary_md}")
    print(f"MAD vs CarbonFootprint Ltd: {mad_cfl:.3f} t | WWF-UK: {mad_wwf:.3f} t | EPA: {mad_epa:.3f} t")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
