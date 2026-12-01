"""Locust load test targeting 50 concurrent users and p95 latency < 300 ms (C1).

Run:
  locust -f performance/locustfile.py --headless -u 50 -r 10 --run-time 60s --host http://localhost:8000
"""

from __future__ import annotations

import random

from locust import HttpUser, between, task


class CarbonCalculatorUser(HttpUser):
    wait_time = between(0.2, 1.0)

    @task(5)
    def calculate_anonymous(self) -> None:
        payload = {
            "transport": {
                "car_fuel_type": random.choice(["petrol", "diesel", "lpg", "hybrid", "ev"]),
                "car_km_per_month": random.randint(100, 1500),
                "car_occupancy": random.choice([1.0, 1.5, 2.0]),
                "bus_km_per_month": random.randint(0, 300),
                "metro_tram_km_per_month": random.randint(0, 400),
                "flight_domestic_km_per_year": random.choice([0, 700, 1400, 3000]),
            },
            "electricity": {
                "input_mode": "kwh",
                "monthly_kwh": random.randint(120, 450),
                "household_size": random.randint(1, 5),
                "renewable_share_pct": random.choice([0, 20, 50]),
                "grid_accounting_mode": "consumption_lv",
            },
            "heating": {
                "natural_gas_input_mode": "m3",
                "natural_gas_m3_per_month": random.randint(30, 160),
                "household_size": random.randint(1, 5),
            },
            "diet": {
                "mode": "profile",
                "diet_profile": random.choice(["heavy_meat", "medium_meat", "low_meat", "vegetarian", "vegan"]),
            },
            "waste": {
                "weekly_waste_kg_household": random.randint(5, 25),
                "household_size": random.randint(1, 5),
                "recycling_rate_pct": random.choice([0, 15, 30, 50]),
            },
            "options": {"factor_version": "v2024.1", "uncertainty_setting": "central"},
        }
        with self.client.post("/api/v1/calculate", json=payload, catch_response=True) as resp:
            if resp.status_code != 200:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:120]}")

    @task(2)
    def list_factors(self) -> None:
        self.client.get("/api/v1/factors?version=v2024.1")

    @task(1)
    def health(self) -> None:
        self.client.get("/api/v1/health")
