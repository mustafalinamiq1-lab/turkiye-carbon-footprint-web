"""System Usability Scale (SUS) & Recommendation Usefulness statistical analyzer (C6).

Expects a CSV with columns:
  participant_id,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,rec_usefulness_1_to_5
Standard Brooke (1996) SUS scoring:
  Odd items (1,3,5,7,9): score - 1
  Even items (2,4,6,8,10): 5 - score
  Total SUS = sum * 2.5 (range 0..100; target >= 68 with n >= 15).
"""

from __future__ import annotations

import csv
import math
import statistics
import sys
from pathlib import Path


def score_sus_row(row: dict[str, str]) -> float:
    total = 0.0
    for idx in range(1, 11):
        val = float(row[f"q{idx}"])
        if idx % 2 == 1:
            total += val - 1.0
        else:
            total += 5.0 - val
    return total * 2.5


def analyze_csv(path: Path) -> dict[str, float]:
    with path.open("r", encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))

    n = len(rows)
    if n < 2:
        raise ValueError("Need at least 2 participants to compute statistics.")

    sus_scores = [score_sus_row(r) for r in rows]
    rec_ratings = [float(r["rec_usefulness_1_to_5"]) for r in rows]

    mean_sus = statistics.mean(sus_scores)
    sd_sus = statistics.stdev(sus_scores)
    # 95% confidence interval using conservative t ≈ 2.131 (df=14..20) or 1.96 for n>=30
    t_crit = 1.96 if n >= 30 else 2.131
    margin = t_crit * (sd_sus / math.sqrt(n))

    useful_pct = sum(1 for r in rec_ratings if r >= 4.0) / n * 100.0
    mean_rec = statistics.mean(rec_ratings)

    return {
        "n": n,
        "sus_mean": round(mean_sus, 2),
        "sus_sd": round(sd_sus, 2),
        "sus_ci95_low": round(mean_sus - margin, 2),
        "sus_ci95_high": round(mean_sus + margin, 2),
        "rec_mean": round(mean_rec, 2),
        "rec_useful_4_5_pct": round(useful_pct, 1),
    }


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python benchmarks/analyze_sus.py <sus_responses.csv>")
        return 1
    stats = analyze_csv(Path(sys.argv[1]))
    print("=== SUS Usability & Recommendation Usefulness Summary ===")
    for k, v in stats.items():
        print(f"  {k}: {v}")
    print(f"  SUS Target (>= 68): {'PASS' if stats['sus_mean'] >= 68 else 'BELOW TARGET'}")
    print(
        f"  Recommendation Target (>= 70% rating 4-5): "
        f"{'PASS' if stats['rec_useful_4_5_pct'] >= 70 else 'BELOW TARGET'}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
