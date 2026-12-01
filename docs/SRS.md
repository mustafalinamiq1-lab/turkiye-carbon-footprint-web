# Software Requirements Specification (SRS v1)

**Project:** Personal Carbon Footprint Calculation Web System for Türkiye-Specific Lifestyle Emissions  
**Milestone:** Milestone 1 — Requirements & Scope Freeze

---

## 1. User Stories & MoSCoW Prioritization

### Must Have (M — Frozen MVP & Core Thesis Scope)
- **M1:** As a user in Türkiye, I can enter my transport (car fuel type including LPG/EV, bus, dolmuş, metro/Marmaray, YHT, flights), electricity (kWh or TL bill), heating (natural gas m³/TL, LPG, coal, fuel oil, wood), diet (profile or weekly servings), and waste habits to compute my monthly and annual CO₂e footprint.
- **M2:** As a user, I can inspect the exact formula, emission factor, year, source citation, and uncertainty range (Low / Central / High) for every line item in my result.
- **M3:** As a user, I can view personalized mitigation recommendations ranked strictly by estimated annual `tCO₂e` savings and test them interactively via a What-If simulator that recalculates my footprint.
- **M4:** As a privacy-conscious user, I can use the entire calculator and export CSV/PDF reports in **Anonymous Mode** without creating an account or persisting personal data (KVKK Law No. 6698).
- **M5:** As a Turkish or English speaker, I can switch the entire interface and reports seamlessly between Turkish (`TR`) and English (`EN`).
- **M6:** As an authenticated user, I can save historical snapshots, export all my personal data as JSON (KVKK Art. 11), and permanently delete my account and records (KVKK Art. 7).
- **M7:** As a researcher/reviewer, I can switch between factor registry versions (`v2024.1` vs `v2023.1`) and grid accounting modes (EVÇED consumption-point vs production-based vs EU reference) and verify all factors against a JSON Schema.

### Should Have (S)
- **S1:** One-click standard Türkiye persona loader to explore realistic profiles immediately.
- **S2:** Optional OSRM route-distance lookup API with automatic Haversine/manual fallback.
- **S3:** Automated CI/CD running schema validation, lint, ≥80% engine test coverage, Docker build, and OWASP ZAP baseline scan.

### Could Have (C)
- **C1:** Redis caching of emission-factor lookups and distributed API rate limiting in production deployment.
- **C2:** Historical trend chart across multiple saved user snapshots.

### Won't Have (W — Explicit Non-Goals)
- Native iOS/Android mobile apps, corporate Scope 1–3 / ISO 14064 reporting, carbon-offset payments, bank/IoT auto-imports, ML footprint prediction, or purchased-goods LCA.

---

## 2. Non-Functional Requirements

| Category | Requirement | Verification Method |
| :--- | :--- | :--- |
| **Correctness** | 100% of ≥ 50 hand-calculated reference cases within ±1% tolerance | `pytest backend/tests/test_reference_cases.py` |
| **Test Coverage** | ≥ 80% line/branch coverage on isolated calculation engine | `pytest --cov=app/engine --cov-fail-under=80` |
| **Performance** | `p95 < 300 ms` latency for `POST /api/v1/calculate` at 50 concurrent users | `locust -f performance/locustfile.py` |
| **Usability** | System Usability Scale (SUS) mean ≥ 68 (n ≥ 15); ≥ 70% rate recommendations 4–5/5 | `docs/USER_STUDY_PROTOCOL.md` + `benchmarks/analyze_sus.py` |
| **Accessibility** | Lighthouse Accessibility score ≥ 90 (WCAG AA contrast, keyboard navigation, semantic HTML) | Chrome Lighthouse audit |
| **Security & Privacy** | 0 High-severity OWASP ZAP baseline findings; KVKK Law No. 6698 compliance | GitHub Actions ZAP baseline + KVKK API tests |
