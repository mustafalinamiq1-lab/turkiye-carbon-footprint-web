"""FastAPI REST API integration tests covering anonymous mode, exports, auth, and KVKK.

Uses pure in-memory `httpx.ASGITransport` (zero network sockets) so tests run fast
and reliably in both CI and restricted sandbox environments.
"""

from __future__ import annotations

import asyncio
import os
import tempfile
import unittest
import uuid

try:
    import httpx

    HAS_API_DEPS = True
except ImportError:
    HAS_API_DEPS = False

if not HAS_API_DEPS:
    raise unittest.SkipTest("pytest and httpx/fastapi are required for API integration tests")

# Isolated temporary SQLite database for integration tests
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.name}"

from app.db.database import init_db  # noqa: E402
from app.main import app  # noqa: E402

init_db()

SAMPLE_PAYLOAD = {
    "transport": {
        "car_fuel_type": "petrol",
        "car_km_per_month": 600,
        "car_occupancy": 1.5,
        "flight_domestic_km_per_year": 1400,
    },
    "electricity": {"input_mode": "kwh", "monthly_kwh": 260, "household_size": 3},
    "heating": {"natural_gas_input_mode": "m3", "natural_gas_m3_per_month": 95, "household_size": 3},
    "diet": {"mode": "profile", "diet_profile": "medium_meat"},
    "waste": {"weekly_waste_kg_household": 14, "household_size": 3, "recycling_rate_pct": 15},
    "options": {"factor_version": "v2024.1", "uncertainty_setting": "central"},
}


def _request(method: str, path: str, **kwargs) -> httpx.Response:
    async def _run() -> httpx.Response:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            return await client.request(method, path, **kwargs)

    return asyncio.run(_run())


def test_health_and_factors() -> None:
    r = _request("GET", "/api/v1/health")
    assert r.status_code == 200
    body = r.json()
    assert body["anonymous_mode_supported"] is True
    assert body["cache_backend"] in {"in_memory", "redis"}

    rf = _request("GET", "/api/v1/factors?version=v2024.1")
    assert rf.status_code == 200
    assert len(rf.json()["factors"]) >= 30


def test_anonymous_calculation_and_what_if() -> None:
    res = _request("POST", "/api/v1/calculate", json=SAMPLE_PAYLOAD)
    assert res.status_code == 200
    data = res.json()
    assert data["total_annual_t_co2e"] > 4.0
    assert len(data["recommendations"]) > 0

    top_action = data["recommendations"][0]["id"]
    wif = _request(
        "POST",
        "/api/v1/calculate/what-if",
        json={"calculation": SAMPLE_PAYLOAD, "action_ids": [top_action]},
    )
    assert wif.status_code == 200
    assert wif.json()["saved_annual_kg_co2e"] > 0


def test_csv_and_turkish_pdf_exports() -> None:
    r_csv = _request(
        "POST", "/api/v1/exports/csv", json={"calculation": SAMPLE_PAYLOAD, "language": "tr"}
    )
    assert r_csv.status_code == 200
    assert "text/csv" in r_csv.headers["content-type"]
    assert "Karbon" in r_csv.text

    r_pdf = _request(
        "POST", "/api/v1/exports/pdf", json={"calculation": SAMPLE_PAYLOAD, "language": "tr"}
    )
    assert r_pdf.status_code == 200
    assert r_pdf.headers["content-type"] == "application/pdf"
    assert r_pdf.content.startswith(b"%PDF")
    assert len(r_pdf.content) > 1500


def test_auth_history_and_kvkk_export_delete() -> None:
    # Register requires explicit KVKK acceptance
    r_fail = _request(
        "POST",
        "/api/v1/auth/register",
        json={
            "email": "testuser@aydin.edu.tr",
            "password": "StrongPassword123",
            "display_name": "Test Student",
            "preferred_language": "tr",
            "kvkk_accepted": False,
        },
    )
    assert r_fail.status_code == 400

    r_reg = _request(
        "POST",
        "/api/v1/auth/register",
        json={
            "email": "testuser@aydin.edu.tr",
            "password": "StrongPassword123",
            "display_name": "Test Student",
            "preferred_language": "tr",
            "kvkk_accepted": True,
        },
    )
    assert r_reg.status_code == 201
    reg_body = r_reg.json()
    token = reg_body["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    assert reg_body["user"]["email_verified"] is False
    code = reg_body["preview_verification_code"]
    assert code and len(code) == 6

    # Resend generates a fresh 6-digit code
    r_resend = _request("POST", "/api/v1/auth/resend-verification", headers=headers)
    assert r_resend.status_code == 200
    code = r_resend.json()["preview_verification_code"]
    assert code and len(code) == 6

    # Verify email with fresh 6-digit code
    r_ver = _request("POST", "/api/v1/auth/verify-email", json={"code": code}, headers=headers)
    assert r_ver.status_code == 200
    assert r_ver.json()["email_verified"] is True

    # Forgot-password & reset-password flow
    r_fp = _request("POST", "/api/v1/auth/forgot-password", json={"email": "testuser@aydin.edu.tr"})
    assert r_fp.status_code == 200
    reset_code = r_fp.json()["preview_reset_code"]
    assert reset_code and len(reset_code) == 6
    r_rp = _request(
        "POST",
        "/api/v1/auth/reset-password",
        json={
            "email": "testuser@aydin.edu.tr",
            "code": reset_code,
            "new_password": "NewStrongPassword456",
        },
    )
    assert r_rp.status_code == 200
    r_login = _request(
        "POST",
        "/api/v1/auth/login",
        json={"email": "testuser@aydin.edu.tr", "password": "NewStrongPassword456"},
    )
    assert r_login.status_code == 200

    # Save a calculation
    r_save = _request(
        "POST",
        "/api/v1/calculations",
        json={"label": "Spring 2026", "calculation": SAMPLE_PAYLOAD},
        headers=headers,
    )
    assert r_save.status_code == 201

    # List saved calculations
    r_list = _request("GET", "/api/v1/calculations", headers=headers)
    assert r_list.status_code == 200
    assert len(r_list.json()) == 1

    # KVKK Art. 11 Export
    r_exp = _request("GET", "/api/v1/privacy/export", headers=headers)
    assert r_exp.status_code == 200
    assert len(r_exp.json()["calculations"]) == 1

    # KVKK Art. 7 Permanent Account Deletion
    r_del = _request("DELETE", "/api/v1/privacy/account", headers=headers)
    assert r_del.status_code == 200

    # Token invalid after account erasure
    r_me = _request("GET", "/api/v1/auth/me", headers=headers)
    assert r_me.status_code == 401


def test_live_grid_ablation_endpoint() -> None:
    resp = _request("POST", "/api/v1/calculate/ablation", json=SAMPLE_PAYLOAD)
    assert resp.status_code == 200
    data = resp.json()
    scenarios = {s["mode"]: s for s in data["scenarios"]}
    assert set(scenarios.keys()) == {"consumption_lv", "consumption_mv", "production", "eu_reference"}
    assert scenarios["consumption_lv"]["electricity_kg"] > scenarios["consumption_mv"]["electricity_kg"]
    assert scenarios["consumption_mv"]["electricity_kg"] > scenarios["production"]["electricity_kg"]
    assert scenarios["production"]["electricity_kg"] > scenarios["eu_reference"]["electricity_kg"]
    # Using EU-27 average underestimates Türkiye LV household electricity emissions by ~47%
    assert -50.0 < scenarios["eu_reference"]["delta_electricity_pct"] < -44.0


def test_sus_user_study_submit_summary_and_csv() -> None:
    payload = {
        "role_group": "student",
        "language": "tr",
        "q1": 5,
        "q2": 1,
        "q3": 5,
        "q4": 1,
        "q5": 5,
        "q6": 2,
        "q7": 5,
        "q8": 1,
        "q9": 5,
        "q10": 1,
        "recommendation_usefulness": 5,
        "transparency_rating": 5,
        "kvkk_comfort": 5,
        "comment": "Cok akici ve seffaf.",
    }
    r_sub = _request("POST", "/api/v1/study/sus", json=payload)
    assert r_sub.status_code == 201
    body = r_sub.json()
    assert body["sus_score"] == 97.5
    assert body["summary"]["count"] >= 1
    assert body["summary"]["meets_sus_target"] is True
    assert body["summary"]["meets_c4_target"] is True

    r_sum = _request("GET", "/api/v1/study/summary")
    assert r_sum.status_code == 200
    assert r_sum.json()["mean_sus"] >= 68.0

    r_csv = _request("GET", "/api/v1/study/export.csv")
    assert r_csv.status_code == 200
    assert "participant_id,role_group,language,q1" in r_csv.text


def test_security_headers_and_auth_no_store() -> None:
    r = _request("GET", "/api/v1/health")
    assert r.status_code == 200
    assert r.headers.get("x-frame-options") == "DENY"
    assert r.headers.get("x-content-type-options") == "nosniff"
    assert "max-age=" in (r.headers.get("strict-transport-security") or "")
    assert "frame-ancestors 'none'" in (r.headers.get("content-security-policy") or "")
    assert r.headers.get("cross-origin-opener-policy") == "same-origin"

    r_auth = _request("GET", "/api/v1/auth/me")
    assert r_auth.status_code == 401
    assert "no-store" in (r_auth.headers.get("cache-control") or "")


def test_karbonai_copilot_capabilities() -> None:
    # 0. Must work seamlessly WITHOUT login (anonymous mode)
    r_unauth = _request(
        "POST",
        "/api/v1/ai/chat",
        json={"message": "Profilimi analiz et", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_unauth.status_code == 200
    assert len(r_unauth.json()["reply"]) > 20

    # Register temp authenticated user to test signed-in KarbonAI
    email = f"ai_user_{uuid.uuid4().hex[:8]}@example.com"
    r_reg = _request(
        "POST",
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "display_name": "Namig Test",
            "preferred_language": "tr",
            "kvkk_accepted": True,
        },
    )
    assert r_reg.status_code == 201
    headers = {"Authorization": f"Bearer {r_reg.json()['access_token']}"}

    # 1. Conversational greeting uses user's name
    r_hi = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Merhaba neler yapabilirsin?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_hi.status_code == 200
    assert "Namig" in r_hi.json()["reply"]

    # 2. Live What-If simulation by natural language
    r2 = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={
            "message": "Elektrikli araca geçsem ve et yemeyi azaltsam ne kadar düşer?",
            "calculation": SAMPLE_PAYLOAD,
            "language": "tr",
        },
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["engine"] == "karbonai-live-simulator"
    assert any(a["type"] == "apply_whatif" for a in d2["actions"])

    # 3. Natural-language Turkish lifestyle profile extractor
    r3 = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={
            "message": "İstanbul'da yaşıyorum, ayda 900 km benzinli araç, 320 kWh elektrik, 2 kişiyiz",
            "calculation": SAMPLE_PAYLOAD,
            "language": "tr",
        },
    )
    assert r3.status_code == 200
    d3 = r3.json()
    assert d3["engine"] == "karbonai-nlp-extractor"
    patch = d3["actions"][0]["patch"]
    assert patch["city"] == "istanbul"
    assert patch["car_km_per_month"] == 900
    assert patch["monthly_kwh"] == 320
    assert patch["household_size"] == 2

    # 4. Deep category line-item diagnostic + two-city comparison + EVÇED Q&A
    r_cat = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Ulaşımım neden yüksek?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_cat.status_code == 200
    assert r_cat.json()["engine"] == "karbonai-category-inspector"

    r_city = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "İstanbul ile Erzurum farkı nedir?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_city.status_code == 200
    assert r_city.json()["engine"] == "karbonai-geo-analyst"

    r4 = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "EVÇED vs AB-27 farkı nedir?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r4.status_code == 200
    assert "0.474" in r4.json()["reply"]

    # 5. Trained TF-IDF Route Advisor, Multi-Scenario Strategist, Solar GES & 40-Factor RAG
    r_route = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "İstanbul'dan Ankara'ya uçakla mı trenle mi gitsem?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_route.status_code == 200
    assert r_route.json()["engine"] == "karbonai-route-advisor"
    assert any(a["type"] == "draw_route" for a in r_route.json()["actions"])

    r_scen = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Tüm senaryoları kıyasla Paris 2050 hedefine nasıl ulaşırım?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_scen.status_code == 200
    assert r_scen.json()["engine"] == "karbonai-scenario-strategist"

    r_ges = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Konya'da çatıya güneş paneli GES kursam kaç yılda amorti eder?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_ges.status_code == 200
    assert r_ges.json()["engine"] == "karbonai-solar-advisor"

    r_rag = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Dana eti ve kömür emisyon faktörü kaç kg?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_rag.status_code == 200
    assert r_rag.json()["engine"] == "karbonai-tfidf-rag"

    # 6. Live Open-Meteo Telemetry, NOAA CO2, Climate Encyclopedia & Zero-Hallucination Scope Guard
    r_aqi = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Bugün Ankara'da hava kalitesi nasıl?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_aqi.status_code == 200
    assert r_aqi.json()["engine"] == "karbonai-live-telemetry"

    r_noaa = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Atmosferdeki CO2 şu an kaç ppm?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_noaa.status_code == 200
    assert r_noaa.json()["engine"] == "karbonai-live-noaa"
    assert "ppm" in r_noaa.json()["reply"]

    r_enc = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "SKDM sınırda karbon düzenleme mekanizması nedir?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_enc.status_code == 200
    assert r_enc.json()["engine"] == "karbonai-climate-encyclopedia"
    assert "SKDM" in r_enc.json()["reply"]

    r_guard = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Yarın borsa ve dolar kuru ne olur?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_guard.status_code == 200
    assert r_guard.json()["engine"] == "karbonai-scope-guard"

    # 7. Single-province bare query across ANY of 81 provinces ("Mardin", "Urfa") + Türkiye National Data
    r_mardin = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Mardin", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_mardin.status_code == 200
    assert r_mardin.json()["engine"] == "karbonai-81il-dossier"
    assert "Mardin" in r_mardin.json()["reply"]
    assert "47" in r_mardin.json()["reply"]

    r_urfa = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Urfa", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_urfa.status_code == 200
    assert r_urfa.json()["engine"] == "karbonai-81il-dossier"
    assert "Şanlıurfa" in r_urfa.json()["reply"]

    r_nat_ai = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Türkiye'nin günlük, aylık ve yıllık emisyon verileri nedir?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_nat_ai.status_code == 200
    assert r_nat_ai.json()["engine"] == "karbonai-national-analyst"
    assert any(a["type"] == "open_national" for a in r_nat_ai.json()["actions"])

    # 8. KarbonAI v5: Fuzzy typo recovery, 81-il national rankings, regional analytics & thesis defense coach
    r_fuzzy = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Erzrum", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_fuzzy.status_code == 200
    assert r_fuzzy.json()["engine"] == "karbonai-81il-dossier"
    assert "Erzurum" in r_fuzzy.json()["reply"]

    r_rank = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Türkiye'nin en güneşli illeri hangileri?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_rank.status_code == 200
    assert r_rank.json()["engine"] == "karbonai-81il-ranking"
    assert "Şanlıurfa" in r_rank.json()["reply"]

    r_reg_ai = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Karadeniz bölgesi analizi", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_reg_ai.status_code == 200
    assert r_reg_ai.json()["engine"] == "karbonai-81il-ranking"

    r_thesis = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Yapay zeka modelin nasıl eğitildi doğruluk oranı kaç?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_thesis.status_code == 200
    assert r_thesis.json()["engine"] == "karbonai-thesis-coach"
    assert "LOOCV" in r_thesis.json()["reply"]

    # 9. KarbonAI v6: Target Tonnage Optimizer & Utility Bill (TL) Converter
    r_target = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Hedefim 2.5 ton, nasıl inerim?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_target.status_code == 200
    assert r_target.json()["engine"] == "karbonai-target-optimizer"
    assert len(r_target.json().get("bars", [])) == 3

    r_bill = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Aylık 2000 TL elektrik faturası kaç kg CO2?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_bill.status_code == 200
    assert r_bill.json()["engine"] == "karbonai-bill-converter"

    # 10. KarbonAI v8 Neural: 6 New Expert Engines + 3D Commander + Reasoning Trace + Personas
    r_3d = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "3D biyosfer gezegenini Paris 2050 modunda göster", "calculation": SAMPLE_PAYLOAD, "language": "tr", "persona": "coach"},
    )
    assert r_3d.status_code == 200
    assert r_3d.json()["engine"] == "karbonai-3d-commander"
    assert len(r_3d.json().get("reasoning", [])) >= 3
    assert any(a["type"] == "open_3d_studio" and a["mode"] == "biosphere" for a in r_3d.json()["actions"])

    r_evhp = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Togg elektrikli araç ve ısı pompası 10 yıllık ROI ve batarya başa baş km nedir?", "calculation": SAMPLE_PAYLOAD, "language": "tr", "persona": "finance"},
    )
    assert r_evhp.status_code == 200
    assert r_evhp.json()["engine"] == "karbonai-ev-heatpump-advisor"
    assert len(r_evhp.json().get("bars", [])) == 4

    r_off = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Karbon ayak izimi dengelemek için kaç ağaç ve hektar orman lazım?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_off.status_code == 200
    assert r_off.json()["engine"] == "karbonai-offset-calculator"

    r_diet = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "Protein kaybetmeden kırmızı et yerine 7 günlük düşük karbonlu beslenme planı öner", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_diet.status_code == 200
    assert r_diet.json()["engine"] == "karbonai-diet-nutrition-coach"

    r_cbam = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "AB SKDM CBAM karbon vergisi profilime kaç euro ve TL yansır?", "calculation": SAMPLE_PAYLOAD, "language": "tr", "persona": "jury"},
    )
    assert r_cbam.status_code == 200
    assert r_cbam.json()["engine"] == "karbonai-cbam-policy-analyst"

    r_flt = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=headers,
        json={"message": "İstanbul Londra uçuşu Paris 2050 karbon bütçemin yüzde kaçını yer?", "calculation": SAMPLE_PAYLOAD, "language": "tr"},
    )
    assert r_flt.status_code == 200
    assert r_flt.json()["engine"] == "karbonai-flight-budget-planner"

    # Clean up test user
    _request("DELETE", "/api/v1/privacy/account", headers=headers)


def test_multipage_frontend_routes_return_200() -> None:
    for path in ("/", "/what-if", "/hesaplama-dokumu", "/faktor-defteri", "/kiyaslama-kvkk", "/tez-metodoloji", "/hakkinda", "/karbon-ai", "/canli-konum"):
        resp = _request("GET", path)
        assert resp.status_code == 200, f"Route {path} failed with {resp.status_code}"
        assert "text/html" in (resp.headers.get("content-type") or "")
        assert 'href="/what-if"' in resp.text
        # Admin link starts hidden by default for anonymous visitors
        assert 'id="top-admin-link"' in resp.text
        assert 'class="rl-admin-pill hidden"' in resp.text

    # Both /admin and /yonetim serve the enterprise Admin OS console with noindex & no-store
    for adm_route in ("/admin", "/yonetim"):
        r_adm_page = _request("GET", adm_route)
        assert r_adm_page.status_code == 200
        assert "KarbonTR Admin OS" in r_adm_page.text
        assert "noindex" in (r_adm_page.headers.get("x-robots-tag") or "")
        assert "no-store" in (r_adm_page.headers.get("cache-control") or "")

    r_pwa = _request("GET", "/manifest.webmanifest")
    assert r_pwa.status_code == 200
    assert "KarbonTR" in r_pwa.text


def test_production_never_exposes_verification_or_reset_codes() -> None:
    from app.core.config import settings

    prev_env = settings.environment
    object.__setattr__(settings, "environment", "production")
    try:
        prod_email = f"prod_user_{uuid.uuid4().hex[:8]}@example.com"
        r_reg = _request(
            "POST",
            "/api/v1/auth/register",
            json={
                "email": prod_email,
                "password": "ProdStrongPassword99!",
                "display_name": "Prod User",
                "preferred_language": "tr",
                "kvkk_accepted": True,
            },
        )
        assert r_reg.status_code == 201
        body = r_reg.json()
        assert body["preview_verification_code"] is None
        if settings.active_email_provider() == "in_app_preview":
            assert body["user"]["email_verified"] is True

        r_fp = _request("POST", "/api/v1/auth/forgot-password", json={"email": prod_email})
        assert r_fp.status_code == 200
        assert r_fp.json()["preview_reset_code"] is None

        if settings.active_email_provider() == "in_app_preview":
            r_dr = _request(
                "POST",
                "/api/v1/auth/direct-reset",
                json={"email": prod_email, "new_password": "DirectResetPassword77!"},
            )
            assert r_dr.status_code == 200
            assert r_dr.json()["preview_verification_code"] is None
            r_relogin = _request(
                "POST",
                "/api/v1/auth/login",
                json={"email": prod_email, "password": "DirectResetPassword77!"},
            )
            assert r_relogin.status_code == 200

        hdr = {"Authorization": f"Bearer {body['access_token']}"}
        _request("DELETE", "/api/v1/privacy/account", headers=hdr)
    finally:
        object.__setattr__(settings, "environment", prev_env)


def test_monte_carlo_and_ai_model_card_endpoints() -> None:
    r_mc = _request("POST", "/api/v1/calculate/monte-carlo?iterations=2000", json=SAMPLE_PAYLOAD)
    assert r_mc.status_code == 200
    mc = r_mc.json()
    assert mc["iterations"] == 2000
    assert mc["p5_t"] <= mc["median_t"] <= mc["p95_t"]
    assert len(mc["histogram"]) == 18

    r_card = _request("GET", "/api/v1/ai/model-info")
    assert r_card.status_code == 200
    card = r_card.json()
    assert card["provinces_covered"] == 81
    assert card["cost_try"] == 0
    assert card["loocv_accuracy_pct"] >= 80.0


def test_live_climate_and_turkiye_national_endpoints() -> None:
    r_live = _request("GET", "/api/v1/live/climate?city=mardin")
    assert r_live.status_code == 200
    body = r_live.json()
    assert body["city_key"] == "mardin"
    assert body["city_name"] == "Mardin"
    assert "weather" in body and "air_quality" in body and "global_co2" in body
    assert body["global_co2"]["ppm"] > 380.0
    assert len(body["live_advice_tr"]) > 10

    r_nat = _request("GET", "/api/v1/live/turkiye-national")
    assert r_nat.status_code == 200
    nb = r_nat.json()
    assert nb["provinces_count"] == 81
    assert len(nb["daily"]) >= 7
    assert len(nb["monthly"]) == 12
    assert len(nb["annual"]) >= 5
    assert nb["summary"]["annual_ghg_mt"] > 400.0


def test_multi_scenarios_and_81_provinces_geo_endpoints() -> None:
    r_sc = _request("POST", "/api/v1/calculate/scenarios", json=SAMPLE_PAYLOAD)
    assert r_sc.status_code == 200
    scens = {s["id"]: s for s in r_sc.json()["scenarios"]}
    assert set(scens.keys()) == {"baseline", "quick_wins", "balanced_2030", "paris_netzero"}
    assert scens["baseline"]["annual_t_co2e"] >= scens["quick_wins"]["annual_t_co2e"]
    assert scens["quick_wins"]["annual_t_co2e"] >= scens["paris_netzero"]["annual_t_co2e"]
    assert scens["paris_netzero"]["cumulative_25yr_saved_t"] > 0

    r_geo = _request("GET", "/api/v1/geo/cities")
    assert r_geo.status_code == 200
    assert r_geo.json()["count"] == 81


def test_admin_rbac_users_and_dynamic_feature_flags() -> None:
    from app.db.database import SessionLocal
    from app.db.models import User

    # 1. Public site-config works anonymously; Admin overview rejects anonymous with 401
    r_cfg = _request("GET", "/api/v1/site-config")
    assert r_cfg.status_code == 200
    assert r_cfg.json()["flags"]["karbon_ai"] is True

    r_anon = _request("GET", "/api/v1/admin/overview")
    assert r_anon.status_code == 401
    assert "no-store" in (r_anon.headers.get("cache-control") or "")

    # 2. Normal (non-admin) user must be rejected with 403 Forbidden
    u_email = f"member_{uuid.uuid4().hex[:8]}@example.com"
    r_u = _request(
        "POST",
        "/api/v1/auth/register",
        json={
            "email": u_email,
            "password": "StrongPassword123!",
            "display_name": "Regular Member",
            "preferred_language": "tr",
            "kvkk_accepted": True,
        },
    )
    assert r_u.status_code == 201
    u_id = r_u.json()["user"]["id"]
    u_headers = {"Authorization": f"Bearer {r_u.json()['access_token']}"}
    assert r_u.json()["user"]["is_admin"] is False
    assert _request("GET", "/api/v1/admin/overview", headers=u_headers).status_code == 403
    assert _request("GET", "/api/v1/admin/users", headers=u_headers).status_code == 403

    # 3. Admin user (promoted via DB is_admin=True) gets full access
    adm_email = f"admin_{uuid.uuid4().hex[:8]}@example.com"
    r_a = _request(
        "POST",
        "/api/v1/auth/register",
        json={
            "email": adm_email,
            "password": "StrongPassword123!",
            "display_name": "Site Admin",
            "preferred_language": "tr",
            "kvkk_accepted": True,
        },
    )
    assert r_a.status_code == 201
    adm_id = r_a.json()["user"]["id"]
    adm_headers = {"Authorization": f"Bearer {r_a.json()['access_token']}"}

    db = SessionLocal()
    try:
        row = db.get(User, adm_id)
        assert row is not None
        row.is_admin = True
        db.commit()
    finally:
        db.close()

    try:
        # Overview & User List
        r_ov = _request("GET", "/api/v1/admin/overview", headers=adm_headers)
        assert r_ov.status_code == 200
        assert r_ov.json()["stats"]["total_users"] >= 2

        r_ul = _request("GET", f"/api/v1/admin/users?q={u_email}", headers=adm_headers)
        assert r_ul.status_code == 200
        assert r_ul.json()["count"] == 1

        # Verify member manually + inspect calcs + promote/demote role
        assert _request("POST", f"/api/v1/admin/users/{u_id}/verify", headers=adm_headers).status_code == 200
        assert _request("GET", f"/api/v1/admin/users/{u_id}/calculations", headers=adm_headers).status_code == 200
        r_prom = _request("POST", f"/api/v1/admin/users/{u_id}/toggle-admin", headers=adm_headers)
        assert r_prom.status_code == 200 and r_prom.json()["is_admin"] is True
        r_dem = _request("POST", f"/api/v1/admin/users/{u_id}/toggle-admin", headers=adm_headers)
        assert r_dem.status_code == 200 and r_dem.json()["is_admin"] is False

        # Cannot demote or delete self
        assert _request("POST", f"/api/v1/admin/users/{adm_id}/toggle-admin", headers=adm_headers).status_code == 400
        assert _request("DELETE", f"/api/v1/admin/users/{adm_id}", headers=adm_headers).status_code == 400

        # Live Feature Flag toggle (off -> on) reflected in public /site-config
        r_f1 = _request("PUT", "/api/v1/admin/config/flags", headers=adm_headers, json={"flags": {"radar_chart": False}})
        assert r_f1.status_code == 200 and r_f1.json()["flags"]["radar_chart"] is False
        assert _request("GET", "/api/v1/site-config").json()["flags"]["radar_chart"] is False
        r_f2 = _request("PUT", "/api/v1/admin/config/flags", headers=adm_headers, json={"flags": {"radar_chart": True}})
        assert r_f2.status_code == 200 and r_f2.json()["flags"]["radar_chart"] is True

        # Live Announcement Banner
        r_ann = _request(
            "PUT",
            "/api/v1/admin/config/announcement",
            headers=adm_headers,
            json={"enabled": True, "text": "Test Jüri Duyurusu", "variant": "cyan"},
        )
        assert r_ann.status_code == 200 and r_ann.json()["announcement"]["enabled"] is True

        # Dynamic Custom Module Add & Delete
        r_mod = _request(
            "POST",
            "/api/v1/admin/config/modules",
            headers=adm_headers,
            json={
                "title": "Kampüs Karbon Yarışması",
                "badge": "CANLI",
                "description": "Öğrenciler arası aylık azaltım liderlik tablosu.",
                "metric": "-1.2 t",
                "target_page": "both",
                "link_url": "/what-if",
            },
        )
        assert r_mod.status_code == 201
        mod_id = r_mod.json()["created"]["id"]
        assert any(m["id"] == mod_id for m in _request("GET", "/api/v1/site-config").json()["custom_modules"])

        r_del_mod = _request("DELETE", f"/api/v1/admin/config/modules/{mod_id}", headers=adm_headers)
        assert r_del_mod.status_code == 200
        assert not any(m["id"] == mod_id for m in r_del_mod.json()["custom_modules"])

        # CSV Export & Full JSON Snapshot Backup
        r_csv = _request("GET", "/api/v1/admin/export/users.csv", headers=adm_headers)
        assert r_csv.status_code == 200
        assert "email,display_name" in r_csv.text

        # Enterprise Admin Create User + Patch User + Calculations/SUS/Audit Logs + Snapshot
        created_email = f"adm_created_{uuid.uuid4().hex[:8]}@example.com"
        r_cu = _request(
            "POST",
            "/api/v1/admin/users",
            headers=adm_headers,
            json={
                "email": created_email,
                "password": "StrongPassword123!",
                "display_name": "Created By Admin",
                "preferred_language": "tr",
                "email_verified": True,
                "is_admin": False,
            },
        )
        assert r_cu.status_code == 201
        cu_id = r_cu.json()["user"]["id"]

        r_pu = _request(
            "PATCH",
            f"/api/v1/admin/users/{cu_id}",
            headers=adm_headers,
            json={"display_name": "Updated Name", "preferred_language": "en"},
        )
        assert r_pu.status_code == 200 and r_pu.json()["user"]["display_name"] == "Updated Name"

        # Bootstrap status + non-whitelisted bootstrap 403 + Admin password reset + Deleted user token revocation
        r_bs = _request("GET", "/api/v1/admin/bootstrap-status")
        assert r_bs.status_code == 200 and r_bs.json()["has_admin_in_db"] is True

        r_bs_forbid = _request(
            "POST",
            "/api/v1/admin/bootstrap",
            json={
                "email": "unauthorized_outsider@example.com",
                "password": "OutsiderPassword99!",
                "display_name": "Outsider",
                "preferred_language": "tr",
                "kvkk_accepted": True,
            },
        )
        assert r_bs_forbid.status_code == 403

        r_pw = _request(
            "POST",
            f"/api/v1/admin/users/{cu_id}/reset-password",
            headers=adm_headers,
            json={"new_password": "AdminResetPassword88!"},
        )
        assert r_pw.status_code == 200
        r_cu_login = _request(
            "POST",
            "/api/v1/auth/login",
            json={"email": created_email, "password": "AdminResetPassword88!"},
        )
        assert r_cu_login.status_code == 200
        cu_token = r_cu_login.json()["access_token"]

        assert _request("GET", "/api/v1/admin/calculations", headers=adm_headers).status_code == 200
        assert _request("GET", "/api/v1/admin/sus", headers=adm_headers).status_code == 200
        r_logs = _request("GET", "/api/v1/admin/audit-logs", headers=adm_headers)
        assert r_logs.status_code == 200 and r_logs.json()["count"] >= 4
        r_snap = _request("GET", "/api/v1/admin/export/snapshot.json", headers=adm_headers)
        assert r_snap.status_code == 200 and "audit_logs" in r_snap.json()

        # Delete test members via Admin API and confirm immediate token revocation
        assert _request("DELETE", f"/api/v1/admin/users/{cu_id}", headers=adm_headers).status_code == 200
        assert _request("GET", "/api/v1/auth/me", headers={"Authorization": f"Bearer {cu_token}"}).status_code == 401
        assert _request("DELETE", f"/api/v1/admin/users/{u_id}", headers=adm_headers).status_code == 200
    finally:
        # Restore announcement off & clean up admin test account
        _request(
            "PUT",
            "/api/v1/admin/config/announcement",
            headers=adm_headers,
            json={"enabled": False, "text": "", "variant": "emerald"},
        )
        _request("DELETE", "/api/v1/privacy/account", headers=adm_headers)


def test_live_location_walking_daily_report_and_pwa() -> None:
    # 1. PWA service worker, manifest & /canli-konum route
    assert _request("GET", "/canli-konum").status_code == 200
    r_sw = _request("GET", "/sw.js")
    assert r_sw.status_code == 200
    assert "karbontr-pro" in r_sw.text
    r_mf = _request("GET", "/manifest.webmanifest")
    assert r_mf.status_code == 200
    assert "/static/icons/icon-192.png" in r_mf.text

    # 2. Districts list
    r_dist = _request("GET", "/api/v1/live/districts")
    assert r_dist.status_code == 200
    assert r_dist.json()["count"] >= 40

    # 3. Live location intelligence (district & cleanest walking spot)
    r_intel = _request("GET", "/api/v1/live/location-intel?district=istanbul-kadikoy")
    assert r_intel.status_code == 200
    intel = r_intel.json()
    assert intel["location"]["district"] == "Kadıköy"
    assert "eaqi" in intel["air_quality"]
    assert intel["best_walk_spot"] is not None
    assert len(intel["nearby_spots"]) >= 1

    # 4. Compact Lock-Screen Widget JSON API
    r_wgt = _request("GET", "/api/v1/live/widget-summary?district=ankara-cankaya")
    assert r_wgt.status_code == 200
    wgt = r_wgt.json()
    assert wgt["district"] == "Çankaya"
    assert "eaqi" in wgt and "best_spot_name" in wgt

    # 5. End-of-day visited locations quality report
    r_rep = _request(
        "POST",
        "/api/v1/live/daily-report",
        json={
            "stops": [
                {"lat": 41.0422, "lon": 29.0067, "label": "Beşiktaş", "district": "Beşiktaş", "eaqi": 36, "pm25": 13.0},
                {"lat": 40.9909, "lon": 29.0293, "label": "Kadıköy", "district": "Kadıköy", "eaqi": 22, "pm25": 8.0},
            ]
        },
    )
    assert r_rep.status_code == 200
    rep = r_rep.json()
    assert rep["total_stops"] == 2
    assert rep["total_distance_km"] > 4.0
    assert rep["cleanest_stop"]["district"] == "Kadıköy"
    assert rep["daily_score"] >= 50

    # 6. Regression test: multi-turn AI chat with >1,200-char previous assistant reply in history must return 200 (never 422)
    email = f"hist_user_{uuid.uuid4().hex[:8]}@example.com"
    r_reg = _request(
        "POST",
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "display_name": "Mobile Tester",
            "preferred_language": "tr",
            "kvkk_accepted": True,
        },
    )
    assert r_reg.status_code == 201
    hdr = {"Authorization": f"Bearer {r_reg.json()['access_token']}"}
    long_prev_reply = "A" * 2400
    r_ai = _request(
        "POST",
        "/api/v1/ai/chat",
        headers=hdr,
        json={
            "message": "Kadıköy'de yürüyüş için en temiz alan neresi?",
            "calculation": SAMPLE_PAYLOAD,
            "history": [
                {"role": "user", "content": "İlk soru"},
                {"role": "assistant", "content": long_prev_reply},
            ],
            "language": "tr",
            "persona": "scientist",
        },
    )
    assert r_ai.status_code == 200
    assert "Kadıköy" in r_ai.json()["reply"]
    _request("DELETE", "/api/v1/privacy/account", headers=hdr)
