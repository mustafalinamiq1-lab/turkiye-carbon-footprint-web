# Personal Carbon Footprint Calculation Web System (Türkiye)
**Kişisel Karbon Ayak İzi Hesaplama Web Sistemi — Graduation Project**

- **Student:** Namig Mustafayev (`B2105.010145`) — `namigmustafayev@stu.aydin.edu.tr`
- **Advisor:** Dr. Öğr. Üyesi Selçuk Şener — `selcuksener@aydin.edu.tr`
- **License:** Code (MIT) · Emission-Factor Registry (`factors/`, CC BY 4.0)

---

## Key Contributions Implemented (C1–C7)

1. **C1 — End-to-End Bilingual Web System:** FastAPI REST API + React 18 / TypeScript / Tailwind / Recharts SPA + PostgreSQL + Redis + Docker Compose + Nginx + GitHub Actions CI/CD covering **Transport, Electricity, Heating (Natural Gas/LPG/Coal/Fuel Oil/Wood), Diet, and Waste**.
2. **C2 — Versioned Türkiye Emission-Factor Registry (`factors/`):** 40 source-documented factors in `v2024.1` (EVÇED 2022 data) and `v2023.1` (EVÇED 2021 data) validated against JSON Schema (`factors/schema/emission_factors.schema.json`), each carrying source, citation, year, unit, and uncertainty class.
3. **C3 — Isolated Transparent Calculation Engine (`backend/app/engine/`):** Pure-Python engine decoupled from web/DB layers; emits per-item formulas, sources, and both RSS (quadrature) and linear low/central/high uncertainty bounds; verified against **55 hand-calculated reference cases** (`data/reference_cases.csv`) within ±1%.
4. **C4 — Savings-Ranked Recommendations & What-If Simulator:** Quantifies and strictly ranks personalized reduction actions by `tCO₂e/year` saved (grounded in Wynes & Nicholas, 2017) with live full recalculation.
5. **C5 — Reproducible Cross-Calculator Benchmark (`benchmarks/`):** 5 standard Türkiye personas compared against 3 established calculators (Carbon Footprint Ltd., WWF-UK, CoolClimate/EPA) with MAD reporting and factor-version / grid-accounting / uncertainty ablations.
6. **C6 — Bilingual (TR/EN) & Accessible UI + SUS Protocol:** Full `react-i18next` Turkish/English support, WCAG AA keyboard/focus accessibility, and SUS study kit (`docs/USER_STUDY_PROTOCOL.md`, `benchmarks/analyze_sus.py`).
7. **C7 — Privacy-by-Design under KVKK (Law No. 6698):** Stateless Anonymous Mode by default (zero data stored), explicit consent on optional account registration, KVKK Art. 11 JSON data export, permanent right-to-erasure account deletion, and OWASP ZAP baseline security job in CI.

---

## Repository Layout

```text
.
├── factors/                  # Versioned Türkiye emission factors (v2024.1, v2023.1) + JSON Schema
├── backend/
│   ├── app/engine/           # Isolated pure-Python calculation, uncertainty & what-if engine
│   ├── app/api/              # FastAPI v1 routes (anonymous calc, factors, exports, auth, KVKK)
│   ├── app/db/               # SQLAlchemy 2.0 ORM models + Alembic migrations
│   ├── app/services/         # CSV/PDF exporters & optional OSRM routing helper
│   ├── scripts/              # CI factor schema validator
│   └── tests/                # 55 reference cases, Hypothesis properties, schema & API tests
├── frontend/                 # React 18 + Vite + TypeScript + Tailwind + Recharts + TR/EN i18n
│   └── e2e/                  # Playwright end-to-end tests
├── benchmarks/               # 5 Türkiye personas, benchmark runner, ablation & SUS analyzer
├── data/                     # 55 hand-calculated reference cases CSV
├── performance/              # Locust load test (50 concurrent users, p95 < 300 ms)
├── infra/nginx/              # Reverse proxy + OWASP headers + HTTPS template
├── docs/                     # Project plan & notes, SRS, Methodology, KVKK, SUS protocol
├── docker-compose.yml        # PostgreSQL + Redis + FastAPI + Nginx/React
└── .github/workflows/ci.yml  # Automated lint, schema, pytest, build, Docker & ZAP scan
```

---

## Quick Start

### Option 1: Docker Compose (Recommended — Full Stack)
```bash
cp .env.example .env
docker compose up --build
```
- Web UI: `http://localhost:8080`
- OpenAPI / Swagger Docs: `http://localhost:8000/docs`

### Option 2: Local Development (No Docker Required)
**Backend (Python 3.12+):**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
*(Automatically falls back to SQLite `carbon_footprint.db` if PostgreSQL `DATABASE_URL` is not set.)*

**Frontend (Node 20+):**
```bash
cd frontend
npm install
npm run dev
```

### Running Validation, Tests & Benchmarks
```bash
# 1. Validate emission-factor registries against JSON Schema
python backend/scripts/validate_factors.py

# 2. Run 55 reference cases + schema + property + API tests with coverage
cd backend && pytest --cov=app/engine --cov-report=term-missing

# 3. Run 5-persona cross-calculator benchmark & ablation suite
python benchmarks/run_benchmark.py

# 4. Run Locust load test (against running backend on :8000)
locust -f performance/locustfile.py --headless -u 50 -r 10 --run-time 60s --host http://localhost:8000
```

## Documentation Index
- [Project Plan, WBS & Study Notes (TR)](file:///c:/Users/Namık/Desktop/Bitirme%20Projesi/docs/PROJECT_PLAN_AND_NOTES.md)
- [Software Requirements Specification (SRS v1)](file:///c:/Users/Namık/Desktop/Bitirme%20Projesi/docs/SRS.md)
- [Calculation & Uncertainty Methodology](file:///c:/Users/Namık/Desktop/Bitirme%20Projesi/docs/METHODOLOGY.md)
- [KVKK Privacy Notice & Data-Flow Diagram](file:///c:/Users/Namık/Desktop/Bitirme%20Projesi/docs/PRIVACY_KVKK.md)
- [SUS Usability Study Protocol (n ≥ 15)](file:///c:/Users/Namık/Desktop/Bitirme%20Projesi/docs/USER_STUDY_PROTOCOL.md)
