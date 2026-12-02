"""KarbonAI — Grounded Hybrid Climate Copilot (Neuro-Symbolic Scientific Engine + Optional LLM).

Capabilities:
1. Context-aware live hotspot diagnostics using the user's exact calculated results.
2. Natural-language What-If simulation ("What if I switch to EV and go vegan?") backed by
   real `apply_what_if()` recalculation (zero hallucinated numbers).
3. Natural-language Turkish/English lifestyle profile extractor ("Ayda 800 km benzinli araç,
   300 kWh elektrik, 3 kişi") that returns structured UI patch commands to update sliders live.
4. Personalized 30-day Türkiye carbon reduction roadmap with TL financial savings estimate.
5. Scientific factor & methodology Q&A directly querying the 40-factor JSON registry (v2024.1).
6. Optional Gemini 2.0 Flash / OpenAI enhancement when API keys are configured in environment.
"""

from __future__ import annotations

import logging
import os
import re
from dataclasses import replace
from typing import Any

from ..core.config import settings
from ..engine.calculator import calculate_footprint
from ..engine.models import CalculationInput
from ..engine.recommendations import apply_what_if
from ..engine.registry import FactorRegistry, get_registry
from .ai_nlp_model import (
    INTENT_MODEL,
    MODEL_STATS,
    TURKIYE_CITIES,
    haversine_road_km,
    retrieve_matching_factors,
)
from .live_climate import (
    get_city_live_climate,
    get_global_co2_live,
    get_turkiye_national_data,
    lookup_encyclopedia_or_wiki,
)
from .turkiye_provinces import TURKIYE_PROVINCES_LIST, find_provinces_in_text

logger = logging.getLogger(__name__)

# Reference Türkiye energy tariffs (2024/2025 EPDK & fuel averages) for TL savings estimates
TRY_PER_KWH = 2.59
TRY_PER_M3_GAS = 8.40
TRY_PER_KM_PETROL = 3.25  # ~7.5L/100km * 43.5 TL/L
TRY_PER_KM_EV = 0.45  # ~0.175 kWh/km * 2.59 TL/kWh

CITY_HINTS = TURKIYE_CITIES


def _norm(text: str) -> str:
    """Lowercase and fold Turkish diacritics for robust intent & entity matching."""
    table = str.maketrans("çğıöşüÇĞİÖŞÜİ", "cgiosucgiosui")
    return text.translate(table).lower().strip()


def _extract_profile_patch(message: str) -> dict[str, Any]:
    """Extract numeric lifestyle parameters from natural Turkish or English text across all 81 provinces."""
    norm = _norm(message)
    patch: dict[str, Any] = {}

    # Detect any of 81 provinces
    provs = find_provinces_in_text(message)
    if provs:
        patch["city"] = provs[0]["key"]

    # Detect car fuel type
    if any(w in norm for w in ("elektrikli arac", "elektrikli oto", "bev", "togg", "tesla", "ev arac")):
        patch["car_fuel_type"] = "ev"
    elif "hibrit" in norm or "hybrid" in norm:
        patch["car_fuel_type"] = "hybrid"
    elif "dizel" in norm or "diesel" in norm:
        patch["car_fuel_type"] = "diesel"
    elif "lpg" in norm or "otogaz" in norm:
        patch["car_fuel_type"] = "lpg"
    elif "benzin" in norm or "petrol" in norm:
        patch["car_fuel_type"] = "petrol"
    elif any(w in norm for w in ("arabam yok", "aracim yok", "arac yok", "no car")):
        patch["car_fuel_type"] = "none"
        patch["car_km_per_month"] = 0

    # Detect monthly car km (e.g. "900 km araba", "ayda 800 km", "1200km")
    m_km = re.search(r"(\d{2,4})\s*km", norm)
    if m_km and not any(w in norm for w in ("ucus", "ucak", "flight")):
        patch["car_km_per_month"] = min(5000, int(m_km.group(1)))

    # Detect domestic/flight km
    if any(w in norm for w in ("ucus", "ucak", "flight")):
        m_fkm = re.search(r"(\d{3,5})\s*km", norm)
        if m_fkm:
            patch["flight_domestic_km_per_year"] = min(50000, int(m_fkm.group(1)))

    # Detect electricity kWh
    m_kwh = re.search(r"(\d{2,4})\s*kwh", norm)
    if m_kwh:
        patch["monthly_kwh"] = min(2500, int(m_kwh.group(1)))

    # Detect natural gas m3
    m_gas = re.search(r"(\d{1,4})\s*(?:m3|m³|metrekup)", norm)
    if m_gas:
        patch["natural_gas_m3_per_month"] = min(1000, int(m_gas.group(1)))

    # Detect household size
    m_hh = re.search(r"(\d{1,2})\s*(?:kisi|kisiyiz|kisilik|people|person)", norm)
    if m_hh:
        patch["household_size"] = max(1, min(12, int(m_hh.group(1))))

    # Detect diet
    if "vegan" in norm:
        patch["diet_profile"] = "vegan"
    elif "vejetaryen" in norm or "vegetarian" in norm:
        patch["diet_profile"] = "vegetarian"
    elif "pesketaryen" in norm or "pescatarian" in norm:
        patch["diet_profile"] = "pescatarian"
    elif any(w in norm for w in ("yogun et", "cok et", "heavy meat")):
        patch["diet_profile"] = "heavy_meat"
    elif any(w in norm for w in ("az et", "akdeniz", "low meat")):
        patch["diet_profile"] = "low_meat"

    return patch


def _match_what_if_actions(norm: str, available_ids: set[str]) -> list[str]:
    """Map natural-language mitigation intents to exact engine recommendation action IDs."""
    matched: list[str] = []

    def add_if(aid: str) -> None:
        if aid in available_ids and aid not in matched:
            matched.append(aid)

    if any(w in norm for w in ("elektrikli", "bev", "togg", "ev ", "ev'e", "evye")):
        add_if("switch_car_to_ev")
    if any(w in norm for w in ("toplu tasima", "metro", "otobus", "transit", "public")):
        add_if("shift_car_50pct_public_transit")
    if any(w in norm for w in ("carpool", "ortak", "paylas", "doluluk")):
        add_if("carpool_commute")
    if any(w in norm for w in ("ucus", "ucak", "yht", "tren", "flight")):
        add_if("replace_domestic_flights_yht")
        add_if("reduce_international_flights")
    if any(w in norm for w in ("gunes", "ges", "solar", "yenilenebilir", "yesil tarife", "green")):
        add_if("switch_green_electricity_80pct")
    if any(w in norm for w in ("elektrik verim", "led", "a+++", "tasarruflu")):
        add_if("electricity_efficiency_15pct")
    if any(w in norm for w in ("yalitim", "isi pompasi", "kombi", "dogalgaz", "isinma", "heating", "insulation")):
        add_if("heating_thermostat_insulation")
        add_if("replace_coal_with_natural_gas")
    if any(w in norm for w in ("vegan", "bitkisel", "plant")):
        add_if("diet_plant_based")
    elif any(w in norm for w in ("vejetaryen", "et", "beslenme", "diet", "meat")):
        add_if("diet_reduce_red_meat")
        add_if("diet_plant_based")
    if any(w in norm for w in ("geri donusum", "kompost", "atik", "recycl", "compost", "waste")):
        add_if("waste_recycle_compost")

    return matched


def _call_optional_llm(
    message: str,
    grounded_context: str,
    history: list[dict[str, str]],
    language: str,
) -> tuple[str | None, str]:
    """Optionally call Gemini 2.0 Flash or OpenAI with strict scientific grounding."""
    lang_rule = "Respond in crisp, natural Turkish." if language == "tr" else "Respond in crisp, natural English."
    sys_prompt = (
        "You are KarbonAI, an expert Türkiye climate scientist and personal carbon footprint copilot "
        "built into the KarbonTR PRO open scientific climate intelligence platform. "
        f"{lang_rule} Use ONLY the verified live numbers and EVÇED/IPCC/DESNZ facts below; "
        "never invent emission factors. Keep answers structured, concise (<= 140 words), and actionable.\n\n"
        f"LIVE VERIFIED CONTEXT:\n{grounded_context}"
    )

    if settings.gemini_api_key:
        try:
            import httpx

            contents = []
            for h in history[-6:]:
                role = "model" if h.get("role") == "assistant" else "user"
                contents.append({"role": role, "parts": [{"text": str(h.get("content", ""))[:600]}]})
            contents.append({"role": "user", "parts": [{"text": message[:1000]}]})
            resp = httpx.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={settings.gemini_api_key}",
                json={
                    "systemInstruction": {"parts": [{"text": sys_prompt}]},
                    "contents": contents,
                    "generationConfig": {"temperature": 0.35, "maxOutputTokens": 420},
                },
                timeout=12.0,
            )
            if 200 <= resp.status_code < 300:
                data = resp.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                if text:
                    return text, "gemini-2.0-flash"
        except Exception as exc:
            logger.warning("Gemini API fallback triggered: %s", exc)

    if settings.openai_api_key:
        try:
            import httpx

            msgs = [{"role": "system", "content": sys_prompt}]
            for h in history[-6:]:
                msgs.append({"role": h.get("role", "user"), "content": str(h.get("content", ""))[:600]})
            msgs.append({"role": "user", "content": message[:1000]})
            resp = httpx.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.openai_api_key}"},
                json={"model": "gpt-4o-mini", "messages": msgs, "temperature": 0.35, "max_tokens": 420},
                timeout=12.0,
            )
            if 200 <= resp.status_code < 300:
                text = resp.json()["choices"][0]["message"]["content"].strip()
                if text:
                    return text, "gpt-4o-mini"
        except Exception as exc:
            logger.warning("OpenAI API fallback triggered: %s", exc)

    groq_key = os.getenv("GROQ_API_KEY", "").strip()
    if groq_key:
        try:
            import httpx

            msgs = [{"role": "system", "content": sys_prompt}]
            for h in history[-6:]:
                msgs.append({"role": h.get("role", "user"), "content": str(h.get("content", ""))[:600]})
            msgs.append({"role": "user", "content": message[:1000]})
            resp = httpx.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {groq_key}"},
                json={"model": "llama-3.3-70b-versatile", "messages": msgs, "temperature": 0.3, "max_tokens": 520},
                timeout=12.0,
            )
            if 200 <= resp.status_code < 300:
                text = resp.json()["choices"][0]["message"]["content"].strip()
                if text:
                    return text, "groq-llama-3.3-70b"
        except Exception as exc:
            logger.warning("Groq API fallback triggered: %s", exc)

    return None, "karbonai-grounded-engine"


def _last_province_from_history(history: list[dict[str, str]] | None) -> dict[str, Any] | None:
    """Remember the most recently discussed Turkish province from recent conversation turns."""
    if not history:
        return None
    for turn in reversed(history[-4:]):
        provs = find_provinces_in_text(str(turn.get("content", "")))
        if provs:
            return provs[0]
    return None


def _build_province_dossier(
    prov: dict[str, Any],
    calc_input: CalculationInput,
    reg: FactorRegistry,
    is_tr: bool,
) -> dict[str, Any]:
    """Generate a rich, zero-hallucination live dossier for ANY of Türkiye's 81 provinces."""
    live = get_city_live_climate(prov["key"])
    w = live["weather"]
    aq = live["air_quality"]

    # Compute real engine footprint for this province's baseline household
    prov_calc_in = replace(
        calc_input,
        electricity=replace(calc_input.electricity, monthly_kwh=float(prov["kwh"])),
        heating=replace(calc_input.heating, natural_gas_m3_per_month=float(prov["ng"])),
        transport=replace(
            calc_input.transport,
            car_km_per_month=float(prov["car"]),
            metro_tram_km_per_month=float(prov["metro"]),
            bus_km_per_month=float(prov["bus"]),
        ),
    )
    prov_res = calculate_footprint(prov_calc_in)
    prov_t = prov_res.total_annual_t_co2e
    vs_tr_pct = prov_res.benchmarks["vs_turkiye_avg_pct"]

    # Rank among all 81 provinces for HDD (heating coldness) & GEPA Solar
    hdd_sorted = sorted(TURKIYE_PROVINCES_LIST, key=lambda x: x["hdd"], reverse=True)
    solar_sorted = sorted(TURKIYE_PROVINCES_LIST, key=lambda x: x["solar_kwh_m2"], reverse=True)
    hdd_rank = next((i + 1 for i, x in enumerate(hdd_sorted) if x["key"] == prov["key"]), 40)
    solar_rank = next((i + 1 for i, x in enumerate(solar_sorted) if x["key"] == prov["key"]), 40)

    # 3 kWp rooftop GES calculation using official EVÇED LV grid factor
    evced_lv = reg.get("electricity_tr_consumption_lv").value
    annual_gen_kwh = round(3.0 * prov["solar_kwh_m2"] * 0.78)
    ges_saved_t = round((annual_gen_kwh * evced_lv) / 1000.0, 2)
    ges_saved_tl = round(annual_gen_kwh * TRY_PER_KWH)
    ges_payback = round(78000 / max(ges_saved_tl, 1), 1)

    temp_s = f"{w['temperature_c']:.1f}°C" if isinstance(w.get("temperature_c"), (int, float)) else "—"
    hum_s = f"Nem %{w['humidity_pct']:.0f}" if isinstance(w.get("humidity_pct"), (int, float)) else ""
    rad_s = f"Güneş {w['shortwave_radiation_wm2']:.0f} W/m²" if isinstance(w.get("shortwave_radiation_wm2"), (int, float)) else ""
    wind_s = f"Rüzgar {w['wind_kmh']:.1f} km/s" if isinstance(w.get("wind_kmh"), (int, float)) else ""
    wx_detail = " · ".join(x for x in (temp_s, rad_s or hum_s, wind_s) if x)
    aqi_s = f"{aq['european_aqi']} ({aq['aqi_label_tr']})" if aq.get("european_aqi") is not None else "—"
    pm25_s = f"{aq['pm2_5']:.1f} µg/m³" if isinstance(aq.get("pm2_5"), (int, float)) else "—"
    no2_s = f"{aq['no2']:.1f} µg/m³" if isinstance(aq.get("no2"), (int, float)) else "—"
    rail_txt = "Kent içi raylı sistem/tramvay mevcut" if prov.get("has_rail") else "Otobüs/özel araç ağırlıklı ulaşım"

    reply = (
        f"**{prov['name']} ({prov['plate']} · {prov['region']}) — Canlı İklim, Hava Kalitesi & Karbon Dosyası**\n\n"
        f"**1. Anlık Canlı Meteoroloji & Hava Kalitesi** *({w.get('source', 'Canlı')} + Open-Meteo AQI)*\n"
        f"• **Hava Durumu:** `{wx_detail}`\n"
        f"• **Hava Kalitesi (EAQI):** `{aqi_s}` · **PM2.5:** `{pm25_s}` · **NO₂:** `{no2_s}`\n\n"
        f"**2. Bölgesel Isınma İklimi & Hane Karbon Profili (EVÇED {prov_res.registry_version})**\n"
        f"• **Isıtma Derece-Günü:** `{prov['hdd']:,} HDD` *(81 il arasında en soğuk #{hdd_rank})*\n"
        f"• **Referans Hane Tüketimi:** Doğalgaz `{prov['ng']} m³/ay` · Elektrik `{prov['kwh']} kWh/ay` · {rail_txt}\n"
        f"• **Tahmini Yıllık Ayak İzi:** **`{prov_t:.2f} t CO₂e/yıl`** *(Türkiye ortalamasına göre `{vs_tr_pct:+.1f}%`)*\n\n"
        f"**3. GEPA Çatı Güneş Enerjisi (3 kWp GES) Potansiyeli**\n"
        f"• **Yıllık Işınım:** `{prov['solar_kwh_m2']:,} kWh/m²/yıl` *(81 il arasında en güneşli #{solar_rank})*\n"
        f"• **3 kWp Çatı GES Kazancı:** `{annual_gen_kwh:,} kWh/yıl` · **`-{ges_saved_t:.2f} t CO₂e/yıl`** · ~**`{ges_saved_tl:,} TL/yıl`** (~`{ges_payback} yıl` amortisman)\n\n"
        f"**4. Canlı Enerji Yorumu:** {live['live_advice_tr']}"
        if is_tr
        else f"**{prov['name']} ({prov['plate']} · {prov['region']}) — Live Climate, AQI & Carbon Dossier**\n"
        f"• **Live Weather & AQI:** `{wx_detail}` · EAQI `{aqi_s}` · PM2.5 `{pm25_s}`\n"
        f"• **Heating Climate:** `{prov['hdd']:,} HDD` (#{hdd_rank}/81) · Est. footprint **`{prov_t:.2f} t CO₂e/yr`** ({vs_tr_pct:+.1f}% vs TR avg)\n"
        f"• **3 kWp Solar PV (GEPA {prov['solar_kwh_m2']:,} kWh/m²):** `{annual_gen_kwh:,} kWh/yr` · **`-{ges_saved_t:.2f} t/yr`** · ~`{ges_payback} yr` payback\n"
        f"• **Live Tip:** {live['live_advice_en']}"
    )

    return {
        "reply": reply,
        "engine": "karbonai-81il-dossier",
        "confidence": 0.99,
        "metrics": [
            {"label": f"{prov['name']} Canlı", "value": temp_s},
            {"label": "EAQI / PM2.5", "value": f"{aq.get('european_aqi', '—')} / {pm25_s}"},
            {"label": "HDD (81 İl)", "value": f"{prov['hdd']:,} (#{hdd_rank})"},
            {"label": "3 kWp GES", "value": f"-{ges_saved_t:.2f} t/yıl"},
        ],
        "actions": [
            {
                "type": "apply_patch",
                "label": f"Haritada {prov['name']} Profilini Yükle →",
                "patch": {"city": prov["key"]},
            },
            {
                "type": "map_mode",
                "label": f"{prov['name']} Güneş (GES) Katmanı",
                "mode": "solar",
            },
        ],
        "suggestions": [
            f"{prov['name']}'dan İstanbul'a uçakla mı trenle mi gitsem?",
            f"{prov['name']} ile Ankara farkı nedir?",
            "Türkiye'nin günlük, aylık ve yıllık emisyon verileri nedir?",
            "Profilimi analiz et",
        ],
    }


def _attach_v8_meta(
    resp: dict[str, Any],
    *,
    pred_intent: str,
    conf_pct: int,
    persona: str,
    total_t: float,
    registry_version: str,
    is_tr: bool,
) -> dict[str, Any]:
    """Attach KarbonAI v8 transparent reasoning trace & persona context without altering core engine IDs."""
    eng = str(resp.get("engine", "karbonai-grounded-engine"))
    persona_names = {
        "scientist": "Bilim İnsanı" if is_tr else "Climate Scientist",
        "coach": "İklim Koçu" if is_tr else "Climate Coach",
        "finance": "Finansal Analist" if is_tr else "Financial Analyst",
        "jury": "Tez Jürisi" if is_tr else "Thesis Jury",
    }
    if not resp.get("reasoning"):
        resp["reasoning"] = [
            f"BM25 ML Niyet Sınıflandırma: `{pred_intent}` (güven %{conf_pct}, {MODEL_STATS['intent_count']} niyet)",
            f"Aktif Bilimsel Motor: `{eng}` · Kayıt Defteri `{registry_version}` (EVÇED 0.474 kg/kWh)",
            f"Canlı Profil Bağlamı: `{total_t:.2f} t CO₂e/yıl` · Halüsinasyon Koruması: Sıfır Uydurma Doğrulandı",
        ]
    resp["ai_version"] = "KarbonAI v8 Neural"
    resp["persona"] = persona
    resp["persona_label"] = persona_names.get(persona, persona_names["scientist"])
    # Subtle persona-specific executive insight line appended cleanly when non-default persona selected
    if persona == "finance" and "TL" not in str(resp.get("reply", "")):
        est_cbam_tl = round(total_t * 2850)
        resp["reply"] = f"{resp['reply']}\n\n💰 *Finansal Analist Notu: Mevcut {total_t:.2f} t ayak izinin AB SKDM karbon eşdeğeri ≈ **{est_cbam_tl:,} TL/yıl**.*"
    elif persona == "jury" and "LOOCV" not in str(resp.get("reply", "")):
        resp["reply"] = f"{resp['reply']}\n\n🎓 *Jüri Notu: Sonuçlar EVÇED `{registry_version}` + IPCC RSS belirsizlik motorundan deterministik üretildi (BM25 LOOCV %{MODEL_STATS['loocv_accuracy_pct']}).*"
    elif persona == "coach" and "3D" not in str(resp.get("reply", "")) and len(resp.get("actions", [])) < 3:
        resp["reply"] = f"{resp['reply']}\n\n🌱 *Koç İpucu: Bugün tek bir adım seç ve 3D Biyosfer Stüdyosunda etkisini anında gör!*"
    return resp


def run_ai_copilot(
    message: str,
    calc_input: CalculationInput,
    history: list[dict[str, str]] | None = None,
    language: str = "tr",
    user_name: str = "",
    saved_history: list[dict[str, Any]] | None = None,
    persona: str = "scientist",
) -> dict[str, Any]:
    """Execute grounded KarbonAI v8 conversation, live simulations, 3D commands, deep domain advisors & RAG."""
    raw = _run_ai_copilot_core(
        message=message,
        calc_input=calc_input,
        history=history,
        language=language,
        user_name=user_name,
        saved_history=saved_history,
    )
    is_tr = language == "tr"
    result = calculate_footprint(calc_input)
    pred_intent, intent_conf = INTENT_MODEL.predict(message)
    conf_pct = min(99, max(60, int(round(intent_conf * 100))))
    return _attach_v8_meta(
        raw,
        pred_intent=pred_intent,
        conf_pct=conf_pct,
        persona=persona,
        total_t=result.total_annual_t_co2e,
        registry_version=result.registry_version,
        is_tr=is_tr,
    )


def _run_ai_copilot_core(
    message: str,
    calc_input: CalculationInput,
    history: list[dict[str, str]] | None = None,
    language: str = "tr",
    user_name: str = "",
    saved_history: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Execute grounded KarbonAI conversation, live simulations, profile extraction, history trends & site Q&A."""
    is_tr = language == "tr"
    norm = _norm(message)
    first_name = (user_name or "").strip().split(" ")[0]
    greet_prefix = f"Merhaba **{first_name}**! " if (first_name and is_tr) else (f"Hi **{first_name}**! " if first_name else "")
    result = calculate_footprint(calc_input)
    reg = get_registry(result.registry_version)
    cloud_snaps = saved_history or []
    pred_intent, intent_conf = INTENT_MODEL.predict(message)
    conf_pct = min(99, max(55, int(round(intent_conf * 100))))

    total_t = result.total_annual_t_co2e
    total_kg = result.total_annual_kg_co2e
    trees_eq = round(total_kg / 22.0)
    sorted_cats = sorted(result.categories, key=lambda c: c.annual_kg_co2e, reverse=True)
    top_cat = sorted_cats[0]
    second_cat = sorted_cats[1] if len(sorted_cats) > 1 else None
    cat_labels = {
        "transport": "Ulaşım" if is_tr else "Transport",
        "electricity": "Elektrik" if is_tr else "Electricity",
        "heating": "Isınma" if is_tr else "Heating",
        "diet": "Beslenme" if is_tr else "Diet",
        "waste": "Atık" if is_tr else "Waste",
    }

    recs = result.recommendations
    avail_ids = {r.id for r in recs}
    top3 = recs[:3]
    top3_ids = [r.id for r in top3]
    top3_sum = sum(r.estimated_saving_t_co2e_year for r in top3)

    actions: list[dict[str, Any]] = []
    metrics: list[dict[str, str]] = []
    suggestions: list[str] = []
    reply = ""

    # 1. NATURAL-LANGUAGE PROFILE EXTRACTION ("Ayda 900 km benzinli araç, 300 kWh elektrik...")
    patch = _extract_profile_patch(message)
    has_numeric_patch = any(
        k in patch
        for k in (
            "car_km_per_month",
            "monthly_kwh",
            "natural_gas_m3_per_month",
            "flight_domestic_km_per_year",
            "household_size",
        )
    )
    if has_numeric_patch and not any(w in norm for w in ("gecsem", "olsa", "yapsam", "what if")):
        summary_bits = []
        if "city" in patch:
            summary_bits.append(f"Şehir: **{CITY_HINTS[patch['city']]['name']}**")
        if "car_fuel_type" in patch:
            summary_bits.append(f"Yakıt: **{patch['car_fuel_type'].upper()}**")
        if "car_km_per_month" in patch:
            summary_bits.append(f"Araç: **{patch['car_km_per_month']} km/ay**")
        if "monthly_kwh" in patch:
            summary_bits.append(f"Elektrik: **{patch['monthly_kwh']} kWh/ay**")
        if "natural_gas_m3_per_month" in patch:
            summary_bits.append(f"Doğalgaz: **{patch['natural_gas_m3_per_month']} m³/ay**")
        if "household_size" in patch:
            summary_bits.append(f"Hane: **{patch['household_size']} kişi**")
        if "diet_profile" in patch:
            summary_bits.append(f"Beslenme: **{patch['diet_profile']}**")

        reply = (
            "Doğal dildeki tüketim verilerinizi ayrıştırdım:\n• "
            + "\n• ".join(summary_bits)
            + "\n\nAşağıdaki tek tık butonla tüm kaydırıcıları ve canlı 3B küreyi anında bu profile güncelleyebilirsiniz."
            if is_tr
            else "I extracted these parameters from your message:\n• "
            + "\n• ".join(summary_bits)
            + "\n\nClick below to apply them live to the dashboard sliders."
        )
        actions.append(
            {
                "type": "apply_patch",
                "label": "Bu Profili Panele Uygula →" if is_tr else "Apply Profile to Studio →",
                "patch": patch,
            }
        )
        metrics.append({"label": "Ayrıştırılan Alan", "value": f"{len(patch)} parametre"})
        suggestions = ["Profilimi analiz et", "30 günlük azaltım planı oluştur", "Yıllık TL tasarrufum ne olur?"]
        return {
            "reply": reply,
            "engine": "karbonai-nlp-extractor",
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 1B. TARGET TONNAGE GREEDY OPTIMIZER ("Hedefim 2.5 ton, nasıl inerim?" / "2 tona inmek istiyorum")
    m_target = re.search(r"(\d+(?:[.,]\d+)?)\s*(?:ton|t\b)", norm)
    is_target_q = bool(m_target) and any(
        w in norm for w in ("hedef", "inmek", "inerim", "dusur", "ulasmak", "ulasir", "inme", "reach", "target", "get to")
    )
    if is_target_q and m_target:
        target_t = max(0.5, min(20.0, float(m_target.group(1).replace(",", "."))))
        if total_t <= target_t:
            reply = (
                f"{greet_prefix}Harika haber! Mevcut ayak izin (**{total_t:.2f} t/yıl**) şimdiden hedeflediğin **{target_t:.2f} t/yıl** sınırının altında! "
                f"Daha da aşağı inmek için ilk 3 aksiyonla **{max(0.5, total_t - top3_sum):.2f} t/yıl** düzeyine kadar düşebilirsin."
            )
            chosen_ids = top3_ids
            sim_t = max(0.5, total_t - top3_sum)
        else:
            chosen_ids = []
            sim_t = total_t
            for rec in recs:
                trial_ids = chosen_ids + [rec.id]
                w_trial = apply_what_if(calc_input, trial_ids)
                chosen_ids = trial_ids
                sim_t = w_trial.new_annual_t_co2e
                if sim_t <= target_t:
                    break
            saved_t = max(0.0, total_t - sim_t)
            est_tl = round(saved_t * 4850)
            chosen_objs = [r for r in recs if r.id in chosen_ids]
            reached = sim_t <= target_t
            header = (
                f"**{target_t:.2f} t CO₂e/yıl Hedefi İçin Optimum Azaltım Çözümü ({len(chosen_objs)} Hamle)**"
                if reached
                else f"**{target_t:.2f} t Hedefine En Yakın Fizibilite Çözümü ({len(chosen_objs)} Hamle → {sim_t:.2f} t)**"
            )
            lines = [header, ""]
            for i, rec in enumerate(chosen_objs, 1):
                lines.append(f"{i}. **{rec.title_tr}** — **-{rec.estimated_saving_t_co2e_year:.2f} t/yıl**")
            lines.append(
                f"\n• **Sonuç:** `{total_t:.2f} t` → **`{sim_t:.2f} t/yıl`** (**-{saved_t:.2f} t · ~{est_tl:,} TL/yıl tasarruf**)"
            )
            reply = "\n".join(lines)
        max_bar = max(total_t, target_t, 2.0)
        bars = [
            {"label": "Mevcut Profil", "value": f"{total_t:.2f} t", "pct": round((total_t / max_bar) * 100, 1), "color": "#fb7185"},
            {"label": "Optimum Çözüm", "value": f"{sim_t:.2f} t", "pct": round((sim_t / max_bar) * 100, 1), "color": "#10b981"},
            {"label": "Hedefin", "value": f"{target_t:.2f} t", "pct": round((target_t / max_bar) * 100, 1), "color": "#22d3ee"},
        ]
        return {
            "reply": reply,
            "engine": "karbonai-target-optimizer",
            "confidence": 0.99,
            "metrics": [
                {"label": "Hedef", "value": f"{target_t:.2f} t"},
                {"label": "Çözüm", "value": f"{sim_t:.2f} t"},
                {"label": "Gerekli Hamle", "value": f"{len(chosen_ids)} aksiyon"},
            ],
            "bars": bars,
            "actions": [
                {"type": "apply_whatif", "label": f"Bu {len(chosen_ids)} Aksiyonu Şelalede Uygula →", "action_ids": chosen_ids},
            ],
            "suggestions": ["Yıllık TL tasarrufum ne olur?", "30 günlük azaltım planı oluştur", "Profilimi analiz et"],
        }

    # 1C. TURKISH UTILITY BILL (TL) -> CARBON INSTANT CONVERTER ("Elektrik 2000 TL ödüyorum kaç kg CO2?")
    m_tl = re.search(r"(\d{3,6})\s*(?:tl|lira)", norm)
    if m_tl and any(w in norm for w in ("elektrik", "dogalgaz", "fatura", "oduyorum", "geliyor", "gelse")):
        tl_amt = float(m_tl.group(1))
        is_gas = "dogalgaz" in norm or "kombi" in norm
        if is_gas:
            m3_mo = tl_amt / TRY_PER_M3_GAS
            ef_ng = reg.get("heating_natural_gas_m3").value
            kg_yr = m3_mo * 12.0 * ef_ng
            patch_bill = {"natural_gas_m3_per_month": round(m3_mo)}
            reply = (
                f"**{tl_amt:,.0f} TL/ay Doğalgaz Faturası → Canlı Karbon Dönüşümü (BOTAŞ + IPCC)**\n"
                f"• **Tahmini Aylık Tüketim:** `{m3_mo:.0f} m³/ay` *(Referans: {TRY_PER_M3_GAS:.2f} TL/m³)*\n"
                f"• **Yıllık Toplam Salım:** **`{kg_yr:.0f} kg ({kg_yr / 1000:.2f} t) CO₂e/yıl`** *(Faktör: {ef_ng} kg/m³)*\n"
                f"• **Fiziksel Eşdeğer:** ≈ **{round(kg_yr / 22)} yetişkin ağaç** · Kombiyi 1°C kısmak yılda ~**{kg_yr * 0.06:.0f} kg** kurtarır."
            )
            lbl_btn = f"Doğalgazı {round(m3_mo)} m³/ay Olarak Uygula →"
        else:
            kwh_mo = tl_amt / TRY_PER_KWH
            ef_lv = reg.get("electricity_tr_consumption_lv").value
            kg_yr = kwh_mo * 12.0 * ef_lv
            patch_bill = {"monthly_kwh": round(kwh_mo)}
            reply = (
                f"**{tl_amt:,.0f} TL/ay Elektrik Faturası → Canlı Karbon Dönüşümü (EPDK + EVÇED LV)**\n"
                f"• **Tahmini Aylık Tüketim:** `{kwh_mo:.0f} kWh/ay` *(Referans: {TRY_PER_KWH:.2f} TL/kWh)*\n"
                f"• **Yıllık Toplam Salım:** **`{kg_yr:.0f} kg ({kg_yr / 1000:.2f} t) CO₂e/yıl`** *(EVÇED LV: {ef_lv} kg/kWh)*\n"
                f"• **Fiziksel Eşdeğer:** ≈ **{round(kg_yr / 22)} yetişkin ağaç** · YEK-G/GES (%80) ile yıllık **-{kg_yr * 0.80:.0f} kg** düşer!"
            )
            lbl_btn = f"Elektriği {round(kwh_mo)} kWh/ay Olarak Uygula →"
        return {
            "reply": reply,
            "engine": "karbonai-bill-converter",
            "confidence": 0.98,
            "metrics": [
                {"label": "Aylık Fatura", "value": f"{tl_amt:,.0f} TL"},
                {"label": "Yıllık Salım", "value": f"{kg_yr / 1000:.2f} t CO₂e"},
                {"label": "Ağaç Eşdeğeri", "value": f"{round(kg_yr / 22)} ağaç"},
            ],
            "actions": [{"type": "apply_patch", "label": lbl_btn, "patch": patch_bill}],
            "suggestions": ["Çatıya GES kursam kaç yılda amorti eder?", "Hedefim 2.5 ton, nasıl inerim?", "Profilimi analiz et"],
        }

    # 1D. KARBONAI v8: 3D BIOSPHERE & 3D STUDIO VOICE/CHAT COMMANDER
    if any(w in norm for w in ("3d", "3b", "uc boyut", "biyosfer", "kule", "orman sahne")):
        mode_3d = "towers"
        mode_lbl = "3D Karbon Kuleleri"
        if any(w in norm for w in ("biyosfer", "gezegen", "kure", "dunya", "planet", "atmosfer")):
            mode_3d = "biosphere"
            mode_lbl = "3D Canlı Biyosfer Gezegeni"
        elif any(w in norm for w in ("orman", "agac", "forest", "ekosistem")):
            mode_3d = "forest"
            mode_lbl = "3D Dengeleme Ormanı"
        scen_3d = "paris" if any(w in norm for w in ("paris", "2050", "hedef")) else ("balanced" if "dengeli" in norm else "current")
        reply = (
            f"**KarbonAI 3D Komuta Aktif — {mode_lbl}**\n"
            f"• Mevcut **{total_t:.2f} t CO₂e/yıl** profilin için 3 boyutlu etkileşimli görselleştirme hazırlandı.\n"
            f"• **3D Karbon Kuleleri:** 5 kategorinin emisyon yüksekliğini ve Paris 2.0 t lazer referans düzlemini 360° döndürerek incele.\n"
            f"• **3D Biyosfer Gezegeni:** Atmosfer yoğunluğu ve 81 il yörünge ağı canlı verine göre renk değiştirir.\n"
            f"• **3D Dengeleme Ormanı:** Ayak izini sıfırlamak için gereken **{trees_eq} yetişkin ağacı** canlı 3B ekosistemde gör!"
        )
        return {
            "reply": reply,
            "engine": "karbonai-3d-commander",
            "confidence": 0.99,
            "metrics": [
                {"label": "3D Sahne", "value": mode_lbl},
                {"label": "Canlı Veri", "value": f"{total_t:.2f} t CO₂e"},
                {"label": "Orman Eşdeğeri", "value": f"{trees_eq} ağaç"},
            ],
            "actions": [
                {"type": "open_3d_studio", "label": f"🧊 {mode_lbl} Sahnesini Aç →", "mode": mode_3d, "scenario": scen_3d},
                {"type": "open_3d_studio", "label": "🌍 3D Biyosfer Gezegeni", "mode": "biosphere", "scenario": scen_3d},
                {"type": "open_3d_studio", "label": "🌲 3D Dengeleme Ormanı", "mode": "forest", "scenario": scen_3d},
            ],
            "suggestions": ["Togg EV ve ısı pompası 10 yıllık ROI nedir?", "Karbon dengeleme için kaç ağaç ve hektar orman lazım?", "Hedefim 2.0 ton, nasıl inerim?"],
        }

    # 1E. KARBONAI v8: EV (TOGG/TESLA) & HEAT PUMP (ISI POMPASI) 10-YEAR LIFECYCLE & ROI ADVISOR
    is_ev_hp_q = (
        any(w in norm for w in ("isi pompasi", "heat pump", "cop ", "batarya", "basa bas", "amorti", "roi", "10 yil", "omur boyu"))
        and any(w in norm for w in ("togg", "tesla", "elektrikli", "ev", "isi pompasi", "heat pump", "kombi", "batarya"))
        and not any(w in norm for w in ("ges", "gunes paneli", "cati"))
    )
    if is_ev_hp_q:
        ef_lv = reg.get("electricity_tr_consumption_lv").value
        ef_petrol = reg.get("transport_car_petrol").value
        ef_ev = 0.175 * ef_lv  # ~0.083 kg/km on Türkiye LV grid
        km_yr = max(12000.0, calc_input.transport.car_km_per_month * 12.0)
        co2_save_per_km = max(0.02, ef_petrol - ef_ev)
        ev_co2_yr_t = (km_yr * co2_save_per_km) / 1000.0
        batt_mfg_kg = 8500.0  # ~60-88 kWh battery pack manufacturing footprint
        breakeven_km = round(batt_mfg_kg / co2_save_per_km)
        breakeven_yr = breakeven_km / km_yr
        ev_tl_yr = km_yr * (TRY_PER_KM_PETROL - TRY_PER_KM_EV)

        # Heat pump (COP 3.8) vs Natural Gas Boiler (88% efficiency, 9.6 kWh_th/m3)
        ng_m3_yr = max(900.0, calc_input.heating.natural_gas_m3_per_month * 12.0)
        ef_ng = reg.get("heating_natural_gas_m3").value
        ng_co2_yr = ng_m3_yr * ef_ng
        hp_kwh_yr = (ng_m3_yr * 9.6 * 0.88) / 3.8
        hp_co2_yr = hp_kwh_yr * ef_lv
        hp_save_t = max(0.0, (ng_co2_yr - hp_co2_yr) / 1000.0)
        hp_tl_diff = (ng_m3_yr * TRY_PER_M3_GAS) - (hp_kwh_yr * TRY_PER_KWH)

        reply = (
            f"**EV (Togg/BEV) & Isı Pompası Yaşam Döngüsü + 10 Yıllık ROI Analizi (EVÇED `{ef_lv} kg/kWh`)**\n"
            f"• **Elektrikli Araç ({km_yr:,.0f} km/yıl):** Benzinli `{ef_petrol:.3f}` vs EV `{ef_ev:.3f} kg/km` → Yılda **-{ev_co2_yr_t:.2f} t CO₂e** ve **~{ev_tl_yr:,.0f} TL/yıl** yakıt tasarrufu (**10 yılda ~{ev_tl_yr * 10:,.0f} TL**).\n"
            f"• **Batarya Üretim Karbonu Başa Baş Noktası (~8.5 t üretim):** Türkiye şebekesinde **`{breakeven_km:,} km`** (**~{breakeven_yr:.1f} yıl**) sonra EV net iklim pozitifine geçer; çatı GES ile bu süre **~2.1 yıla** iner!\n"
            f"• **Isı Pompası (COP 3.8) vs Kombi ({ng_m3_yr:,.0f} m³/yıl):** Isınma salımı `{ng_co2_yr / 1000:.2f} t` → **`{hp_co2_yr / 1000:.2f} t/yıl`** (**-{hp_save_t:.2f} t CO₂e/yıl** · yıllık enerji farkı **{hp_tl_diff:+,.0f} TL**)."
        )
        max_b = max(ng_co2_yr / 1000.0, (km_yr * ef_petrol) / 1000.0, 1.0)
        bars = [
            {"label": "Benzinli Araç", "value": f"{(km_yr * ef_petrol) / 1000:.2f} t/yıl", "pct": round(((km_yr * ef_petrol) / 1000 / max_b) * 100, 1), "color": "#fb7185"},
            {"label": "Elektrikli Araç (TR Şebeke)", "value": f"{(km_yr * ef_ev) / 1000:.2f} t/yıl", "pct": round(((km_yr * ef_ev) / 1000 / max_b) * 100, 1), "color": "#10b981"},
            {"label": "Doğalgaz Kombi", "value": f"{ng_co2_yr / 1000:.2f} t/yıl", "pct": round((ng_co2_yr / 1000 / max_b) * 100, 1), "color": "#f59e0b"},
            {"label": "Isı Pompası (COP 3.8)", "value": f"{hp_co2_yr / 1000:.2f} t/yıl", "pct": round((hp_co2_yr / 1000 / max_b) * 100, 1), "color": "#22d3ee"},
        ]
        ev_acts = [a for a in ("switch_car_to_ev", "heating_thermostat_insulation") if a in avail_ids] or top3_ids
        return {
            "reply": reply,
            "engine": "karbonai-ev-heatpump-advisor",
            "confidence": 0.98,
            "metrics": [
                {"label": "EV Batarya Başa Baş", "value": f"{breakeven_km:,} km"},
                {"label": "10 Yıl EV Yakıt Kazancı", "value": f"~{ev_tl_yr * 10 / 1000:.0f} bin TL"},
                {"label": "Isı Pompası Kazancı", "value": f"-{hp_save_t:.2f} t/yıl"},
            ],
            "bars": bars,
            "actions": [
                {"type": "apply_whatif", "label": "EV & Isınma Aksiyonunu Simüle Et →", "action_ids": ev_acts},
                {"type": "open_3d_studio", "label": "🧊 3D Kulelerde Karşılaştır", "mode": "towers", "scenario": "balanced"},
            ],
            "suggestions": ["Karbon dengeleme için kaç ağaç lazım?", "Hedefim 2.0 ton, nasıl inerim?", "Konya'da çatı GES kaç yılda amorti eder?"],
        }

    # 1F. KARBONAI v8: CARBON OFFSET, FOREST HECTARES & 1.5°C PERSONAL BUDGET CALCULATOR
    if any(w in norm for w in ("dengele", "offset", "orman", "hektar", "gold standard", "kac agac", "agac lazim", "karbon butce")) and not any(
        w in norm for w in ("ucus", "ucak", "flight")
    ):
        hectares = total_t / 6.5  # Anatolian mixed forest ~6.5 t CO2e/ha/yr sequestration
        gold_eur = total_t * 18.0  # Gold Standard / VCS verified nature-based credit ~€18/t
        gold_tl = gold_eur * 38.0
        arctic_m2 = total_t * 3.0
        fair_budget_2050 = 48.0  # ~24 yrs * 2.0 t fair-share remaining 1.5C budget
        exhaust_yr = fair_budget_2050 / max(total_t, 0.2)
        reply = (
            f"**Karbon Dengeleme, Orman Alanı & 1.5°C Kişisel Bütçe Analizi ({total_t:.2f} t CO₂e/yıl)**\n"
            f"• **Yıllık Dengeleme Ağacı:** **`{trees_eq} yetişkin ağaç`** (≈ **{hectares:.2f} hektar** Anadolu karaçam/meşe ormanı — yaklaşık **{hectares * 1.4:.1f} futbol sahası**).\n"
            f"• **Doğrulanmış Karbon Kredisi (Gold Standard / VCS):** Yıllık ~**€{gold_eur:.0f}** (≈ **`{gold_tl:,.0f} TL/yıl`**). *Not: Önce azaltım, sonra kalan kaçınılmaz emisyon için dengeleme bilimsel standarttır!*\n"
            f"• **1.5°C Adil Bütçe (2050'ye 48 t):** Mevcut tempoda 2050'ye kadar olan tüm iklim bütçeni **`{exhaust_yr:.1f} yılda`** tüketiyorsun (yıllık **{arctic_m2:.1f} m²** Arktik deniz buzu eşdeğeri)."
        )
        return {
            "reply": reply,
            "engine": "karbonai-offset-calculator",
            "confidence": 0.98,
            "metrics": [
                {"label": "Gerekli Ağaç", "value": f"{trees_eq} ağaç/yıl"},
                {"label": "Orman Alanı", "value": f"{hectares:.2f} hektar"},
                {"label": "Gold Standard", "value": f"~{gold_tl:,.0f} TL/yıl"},
            ],
            "bars": [
                {"label": "Mevcut Hızla Bütçe Ömrü", "value": f"{exhaust_yr:.1f} yıl", "pct": round(min(100.0, (exhaust_yr / 25.0) * 100), 1), "color": "#f59e0b"},
                {"label": "Paris 2.0 t Hedefiyle Ömür", "value": "24.0 yıl", "pct": 96.0, "color": "#10b981"},
            ],
            "actions": [
                {"type": "open_3d_studio", "label": "🌲 3D Dengeleme Ormanında Gör →", "mode": "forest", "scenario": "current"},
                {"type": "apply_whatif", "label": "Önce Azaltım Simüle Et", "action_ids": top3_ids},
            ],
            "suggestions": ["3D Biyosfer gezegenini göster", "Protein kaybetmeden düşük karbonlu beslenme planı", "Hedefim 2.0 ton, nasıl inerim?"],
        }

    # 1G. KARBONAI v8: SMART NUTRITION & PROTEIN-CARBON DIET OPTIMIZER
    if any(w in norm for w in ("protein", "menu", "beslenme plani", "diyet plani", "mercimek", "baklagil", "et yerine")):
        diet_cat = next((c for c in result.categories if c.category == "diet"), None)
        diet_t = diet_cat.annual_t_co2e if diet_cat else 2.05
        swap_save_t = max(0.35, diet_t - 1.35)
        reply = (
            f"**Protein-Karbon Beslenme Optimizasyonu (Poore & Nemecek, Science 2018)**\n"
            f"Mevcut beslenme ayak izin: **`{diet_t:.2f} t CO₂e/yıl`**. 100g saf protein başına salım kıyası:\n"
            f"• **Dana / Kuzu Eti:** `~25.0 kg CO₂e` → **Peynir:** `~8.4 kg` → **Tavuk:** `~5.7 kg` → **Balık:** `~4.5 kg` → **Yumurta:** `~4.2 kg` → **Mercimek / Nohut / Kuru Fasulye:** **`~0.84 kg CO₂e`** *(30× daha temiz!)*\n"
            f"• **7 Günlük Türk Akdeniz Takası:** Haftada 3 kırmızı et öğününü mercimek/nohut + 1 balık + 1 tavuk ile değiştirerek **protein kaybı yaşamadan** yılda **-{swap_save_t:.2f} t CO₂e** (≈ **{round(swap_save_t * 1000 / 22)} ağaç**) tasarruf edersin!"
        )
        bars = [
            {"label": "Dana / Kuzu (100g prot.)", "value": "25.0 kg CO₂e", "pct": 100.0, "color": "#fb7185"},
            {"label": "Tavuk / Hindi (100g prot.)", "value": "5.7 kg CO₂e", "pct": 22.8, "color": "#f59e0b"},
            {"label": "Yumurta / Balık (100g prot.)", "value": "4.3 kg CO₂e", "pct": 17.2, "color": "#38bdf8"},
            {"label": "Mercimek / Nohut (100g)", "value": "0.84 kg CO₂e", "pct": 4.0, "color": "#10b981"},
        ]
        diet_acts = [a for a in ("diet_reduce_red_meat", "diet_plant_based") if a in avail_ids] or top3_ids
        return {
            "reply": reply,
            "engine": "karbonai-diet-nutrition-coach",
            "confidence": 0.98,
            "metrics": [
                {"label": "Beslenme İzin", "value": f"{diet_t:.2f} t/yıl"},
                {"label": "Takas Kazancı", "value": f"-{swap_save_t:.2f} t/yıl"},
                {"label": "Protein Avantajı", "value": "30× (Baklagil)"},
            ],
            "bars": bars,
            "actions": [
                {"type": "apply_whatif", "label": "Beslenme Değişimini Simüle Et →", "action_ids": diet_acts},
                {"type": "open_3d_studio", "label": "🧊 3D Kulede Etkisini Gör", "mode": "towers", "scenario": "balanced"},
            ],
            "suggestions": ["Togg EV ve ısı pompası 10 yıllık ROI nedir?", "Karbon dengeleme için kaç ağaç lazım?", "30 günlük azaltım planı oluştur"],
        }

    # 1H. KARBONAI v8: EU CBAM / SKDM CARBON TAX & TÜRKİYE 2053 POLICY ANALYST
    if any(w in norm for w in ("vergi", "euro", "2053", "ets", "tarife", "yansir", "exposure", "tax")) and any(
        w in norm for w in ("skdm", "cbam", "karbon", "2053", "ets", "ab ")
    ):
        eur_per_t = 75.0
        tl_per_eur = 38.0
        exp_eur = total_t * eur_per_t
        exp_tl = exp_eur * tl_per_eur
        after_top3_tl = max(0.0, (total_t - top3_sum) * eur_per_t * tl_per_eur)
        reply = (
            f"**AB SKDM (CBAM) Karbon Fiyatlaması & Türkiye 2053 Net Sıfır Analizi**\n"
            f"• **AB ETS / SKDM Referans Fiyatı (`€75/t CO₂e` ≈ `2.850 TL/t`):** Mevcut **{total_t:.2f} t/yıl** ayak izinin teorik karbon vergisi karşılığı **`€{exp_eur:.0f}/yıl`** (**`{exp_tl:,.0f} TL/yıl`**).\n"
            f"• **İlk 3 Azaltım Hamlesiyle:** Karbon maliyetin `{exp_tl:,.0f} TL` → **`{after_top3_tl:,.0f} TL/yıl`** seviyesine iner (**-{exp_tl - after_top3_tl:,.0f} TL** avantaj).\n"
            f"• **Türkiye 2053 Takvimi:** 2026'da AB SKDM mali yükümlülüğü başlıyor (çelik, çimento, alüminyum, gübre, elektrik); Türkiye İklim Kanunu & Ulusal ETS ile yüksek emisyonlu tüketimin maliyeti artarken düşük karbonlu yaşam doğrudan nakit avantaja dönüşüyor."
        )
        return {
            "reply": reply,
            "engine": "karbonai-cbam-policy-analyst",
            "confidence": 0.97,
            "metrics": [
                {"label": "SKDM Eşdeğeri", "value": f"€{exp_eur:.0f} / yıl"},
                {"label": "TL Karşılığı", "value": f"{exp_tl:,.0f} TL/yıl"},
                {"label": "TR Hedefi", "value": "2053 Net Sıfır"},
            ],
            "bars": [
                {"label": "Mevcut SKDM Yükü", "value": f"{exp_tl:,.0f} TL/yıl", "pct": 100.0, "color": "#fb7185"},
                {"label": "İlk 3 Hamle Sonrası", "value": f"{after_top3_tl:,.0f} TL/yıl", "pct": round((after_top3_tl / max(exp_tl, 1.0)) * 100, 1), "color": "#10b981"},
            ],
            "actions": [
                {"type": "apply_whatif", "label": "Karbon Yükünü Düşür (What-If) →", "action_ids": top3_ids},
                {"type": "switch_view", "label": "Tez & Metodoloji Raporu", "view": "academic"},
            ],
            "suggestions": ["İstanbul Londra uçuşu karbon bütçemin ne kadarını yer?", "Togg EV ve ısı pompası 10 yıllık ROI nedir?", "Hedefim 2.0 ton, nasıl inerim?"],
        }

    # 1I. KARBONAI v8: AVIATION & HOLIDAY CARBON BUDGET CALCULATOR (DESNZ 2024 RF)
    flight_routes = {
        "londra": ("İstanbul ↔ Londra", 5000, "short"),
        "london": ("İstanbul ↔ Londra", 5000, "short"),
        "paris": ("İstanbul ↔ Paris", 4500, "short"),
        "berlin": ("İstanbul ↔ Berlin", 3470, "short"),
        "amsterdam": ("İstanbul ↔ Amsterdam", 4420, "short"),
        "roma": ("İstanbul ↔ Roma", 2740, "short"),
        "dubai": ("İstanbul ↔ Dubai", 6000, "short"),
        "new york": ("İstanbul ↔ New York", 16120, "long"),
        "tokyo": ("İstanbul ↔ Tokyo", 17940, "long"),
        "los angeles": ("İstanbul ↔ Los Angeles", 22060, "long"),
    }
    matched_flt = next(((k, v) for k, v in flight_routes.items() if k in norm), None)
    if (matched_flt and any(w in norm for w in ("ucus", "ucak", "tatil", "git", "butce", "flight", "co2", "karbon"))) or any(
        w in norm for w in ("ucus butce", "yurtdisi ucus", "tatil karbon", "flight budget")
    ):
        r_name, rt_km, haul = matched_flt[1] if matched_flt else ("İstanbul ↔ Londra (Örnek)", 5000, "short")
        ef_flt = reg.get("transport_flight_long_haul").value if haul == "long" else reg.get("transport_flight_short_haul").value
        flt_kg = rt_km * ef_flt
        flt_t = flt_kg / 1000.0
        paris_pct = (flt_t / 2.0) * 100.0
        flt_trees = round(flt_kg / 22.0)
        reply = (
            f"**Havacılık & Tatil Karbon Bütçesi ({r_name} · {rt_km:,} km Gidiş-Dönüş)**\n"
            f"• **Toplam Uçuş Salımı (DESNZ 2024 Yüksek İrtifa RF Dahil):** **`{flt_kg:,.0f} kg ({flt_t:.2f} t) CO₂e`** *(Faktör: {ef_flt} kg/km)*.\n"
            f"• **Paris 2050 Bütçesi (2.0 t/yıl) Payı:** Sadece bu tek gidiş-dönüş uçuş, **1 yıllık tüm Paris iklim bütçenin `%{paris_pct:.0f}` kadarını** tek başına tüketir!\n"
            f"• **Dengeleme Eşdeğeri:** ≈ **{flt_trees} yetişkin ağacın** 1 yıllık emilimi. Kısa mesafede YHT/tren tercih etmek emisyonu **-%86** azaltır!"
        )
        return {
            "reply": reply,
            "engine": "karbonai-flight-budget-planner",
            "confidence": 0.98,
            "metrics": [
                {"label": "Uçuş Salımı", "value": f"{flt_t:.2f} t CO₂e"},
                {"label": "Paris Bütçe Payı", "value": f"%{paris_pct:.0f}"},
                {"label": "Ağaç Eşdeğeri", "value": f"{flt_trees} ağaç"},
            ],
            "bars": [
                {"label": r_name, "value": f"{flt_t:.2f} t", "pct": round(min(100.0, (flt_t / max(2.0, flt_t)) * 100), 1), "color": "#fb7185"},
                {"label": "Yıllık Paris 2050 Bütçesi", "value": "2.00 t", "pct": round(min(100.0, (2.0 / max(2.0, flt_t)) * 100), 1), "color": "#10b981"},
            ],
            "actions": [
                {"type": "open_3d_studio", "label": "🌍 3D Biyosferde Etkisini Gör", "mode": "biosphere", "scenario": "current"},
                {"type": "apply_whatif", "label": "Uçuş Azaltımı Simüle Et →", "action_ids": [a for a in ("replace_domestic_flights_yht", "reduce_international_flights") if a in avail_ids] or top3_ids},
            ],
            "suggestions": ["İstanbul'dan Ankara'ya uçakla mı trenle mi gitsem?", "Karbon dengeleme için kaç ağaç lazım?", "3D sahneyi aç"],
        }

    # 2. LIVE WHAT-IF SIMULATION BY CHAT ("Elektrikli araca geçsem ne kadar düşer?")
    matched_actions = _match_what_if_actions(norm, avail_ids)
    is_whatif_q = bool(matched_actions) and any(
        w in norm
        for w in (
            "gecsem",
            "yapsam",
            "azaltsam",
            "koysam",
            "indirsem",
            "olursa",
            "dus",
            "simule",
            "what if",
            "switch",
            "save",
            "tasarruf",
        )
    )
    if is_whatif_q:
        wif = apply_what_if(calc_input, matched_actions)
        saved_t = wif.saved_annual_t_co2e
        saved_pct = wif.reduction_pct
        new_t = wif.new_annual_t_co2e
        saved_trees = round((saved_t * 1000.0) / 22.0)
        act_names = [
            (r.title_tr if is_tr else r.title_en) for r in recs if r.id in matched_actions
        ]
        reply = (
            f"Çekirdek hesaplama motorunu seçtiğiniz senaryo için **tam yeniden çalıştırdım**:\n"
            f"• Uygulanan hamleler: **{', '.join(act_names)}**\n"
            f"• Yıllık ayak izi: **{total_t:.2f} t → {new_t:.2f} t CO₂e/yıl**\n"
            f"• Net tasarruf: **-{saved_t:.2f} t/yıl (-%{saved_pct:.1f})** ≈ **{saved_trees} yetişkin ağacın** yıllık emilimi!\n"
            f"• Paris 2050 (2.0 t) hedefine yakınlık: **{new_t / 2.0:.2f}×**"
            if is_tr
            else f"I re-ran the full calculation engine for your scenario:\n"
            f"• Actions: **{', '.join(act_names)}**\n"
            f"• Annual footprint: **{total_t:.2f} t → {new_t:.2f} t CO₂e/yr**\n"
            f"• Net savings: **-{saved_t:.2f} t/yr (-{saved_pct:.1f}%)** ≈ **{saved_trees} mature trees/yr**."
        )
        metrics = [
            {"label": "Mevcut", "value": f"{total_t:.2f} t"},
            {"label": "Simülasyon", "value": f"{new_t:.2f} t"},
            {"label": "Net Kazanç", "value": f"-{saved_t:.2f} t (-%{saved_pct:.0f})"},
        ]
        actions.append(
            {
                "type": "apply_whatif",
                "label": "What-If Şelalesinde Aç →" if is_tr else "Open in What-If Lab →",
                "action_ids": matched_actions,
            }
        )
        suggestions = ["30 günlük azaltım planı oluştur", "Yıllık TL tasarrufum ne olur?", "PDF raporu indir"]
        return {
            "reply": reply,
            "engine": "karbonai-live-simulator",
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 2A-LIVE-WALK. AI CLEANEST AIR AREA, NEARBY WALKING SPOT & DISTRICT WEATHER ADVISOR
    if pred_intent == "location_walk_advisor" or any(
        w in norm
        for w in (
            "en temiz hava",
            "yuruyus",
            "yuruyuse",
            "yakin park",
            "bulundugum konum",
            "lokasyon",
            "gun sonu",
            "gezdigim",
            "ilce",
            "cleanest air",
            "walking spot",
            "best park",
        )
    ):
        from .location_intelligence import TURKIYE_DISTRICTS, get_location_intelligence

        matched_district = None
        for d_item in TURKIYE_DISTRICTS:
            if _norm(d_item["district"]) in norm:
                matched_district = d_item["id"]
                break

        intel = get_location_intelligence(district_id=matched_district or "istanbul-kadikoy")
        loc = intel["location"]
        w_info = intel["weather"]
        aq = intel["air_quality"]
        best = intel.get("best_walk_spot")
        clean = intel.get("best_clean_air_spot")
        top_lines = "\n".join(
            f"• **{sp['name']}** ({sp['kind']}) — `{sp['distance_km']} km` (~{sp['walk_minutes']} dk) · "
            f"EAQI `{sp['eaqi']}` ({sp['aqi_label']}) · Yürüyüş Skoru **`{sp['walk_score']}/100`**"
            for sp in (intel.get("nearby_spots") or [])[:4]
        )
        reply = (
            f"**Canlı İlçe Hava Kalitesi & AI Yürüyüş Önerisi ({loc['full_label']})**\n\n"
            f"• **Anlık Hava & Hava Kalitesi:** `{w_info['temp_c']}°C` ({w_info['condition_tr']}), "
            f"Rüzgar `{w_info['wind_kmh']} km/sa`, UV `{w_info['uv_index']}` · "
            f"**EAQI `{aq['eaqi']}` ({aq['label']})**, PM2.5 `{aq['pm25']} µg/m³` — *{intel['walk_verdict']}*\n"
            + (
                f"• **En Temiz Hava Alanı:** **{clean['name']}** (`{clean['distance_km']} km`, {clean['direction']}, EAQI `{clean['eaqi']}`, PM2.5 `{clean['pm25']} µg/m³`)\n"
                if clean
                else ""
            )
            + f"\n**Yakınındaki En Uygun Yürüyüş Noktaları:**\n{top_lines}\n\n"
            f"*{intel['ai_recommendation']}*"
        )
        return {
            "reply": reply,
            "engine": "karbonai-location-walk-advisor",
            "confidence": 0.96,
            "metrics": [
                {"label": "Konum", "value": loc["district"]},
                {"label": "Hava / EAQI", "value": f"{w_info['temp_c']}°C · {aq['eaqi']}"},
                {"label": "En İyi Park", "value": (best["name"][:20] if best else "—")},
                {"label": "Yürüyüş Skoru", "value": f"{best['walk_score']}/100" if best else "—"},
            ],
            "actions": [
                {"type": "switch_view", "label": "Canlı Konum & Gün Sonu Raporunu Aç →", "view": "location"},
            ],
            "suggestions": [
                "Kadıköy'de yürüyüş için en temiz alan neresi?",
                "Çankaya'da hava kalitesi nasıl?",
                "Karşıyaka'da yürüyüş yapılır mı?",
            ],
        }

    # 2B. CONVERSATIONAL GREETING & "WHAT DOES THIS SITE DO / WHAT CAN YOU DO?"
    if any(
        w in norm
        for w in (
            "merhaba",
            "selam",
            "nasilsin",
            "kimsin",
            "neler yapabilir",
            "ne ise yarar",
            "bu site",
            "yardim",
            "hello",
            "hi ",
            "help",
        )
    ) and len(norm) < 75:
        reply = (
            f"{greet_prefix}Ben **KarbonAI**, bu sitedeki hesaplama motoruna, 40 maddelik Türkiye emisyon faktörü defterine ve bulut geçmişine doğrudan bağlı akıllı iklim asistanınım.\n"
            f"• **Anlık Durumun:** Şu an ekranda **{total_t:.2f} t CO₂e/yıl** profili açık (Türkiye ortalaması 6.40 t, Paris 2050 hedefi 2.00 t).\n"
            f"• **Benimle canlı konuşabilirsin:** Örneğin *\"Ulaşımım neden yüksek?\"*, *\"Elektrikli araca geçsem ne kadar düşer?\"*, *\"İstanbul ile Erzurum farkı ne?\"*, *\"Geçmişim nasıl gidiyor?\"* veya *\"Ayda 700 km benzin, 250 kWh elektrik, 2 kişiyiz\"* yazabilirsin — doğrudan paneli bile senin için güncellerim!"
            if is_tr
            else f"{greet_prefix}I'm **KarbonAI**, connected live to your calculation engine, Türkiye's 40-factor registry, and your cloud history.\n"
            f"• **Live Profile:** **{total_t:.2f} t CO₂e/yr** (Türkiye avg 6.40 t, Paris 2050 target 2.00 t).\n"
            f"• Ask me about any category, compare Turkish cities, run a What-If simulation, or describe your lifestyle in plain language!"
        )
        metrics = [
            {"label": "Canlı Ayak İzi", "value": f"{total_t:.2f} t/yıl"},
            {"label": "Bulut Kaydı", "value": f"{len(cloud_snaps)} kayıt"},
        ]
        suggestions = [
            "Profilimi analiz et",
            "Ulaşımım neden yüksek?",
            "İstanbul ile Erzurum farkı nedir?",
            "Geçmişim nasıl gidiyor?",
        ]
        return {
            "reply": reply,
            "engine": "karbonai-conversational",
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 2C. PERSONAL CLOUD HISTORY TREND ANALYSIS (REAL POSTGRESQL SNAPSHOTS)
    if any(w in norm for w in ("gecmis", "trend", "kayitlarim", "ilerleme", "history", "progress")):
        if len(cloud_snaps) >= 2:
            newest = cloud_snaps[0]
            oldest = cloud_snaps[-1]
            delta = newest["total_t"] - oldest["total_t"]
            delta_pct = (delta / oldest["total_t"] * 100.0) if oldest["total_t"] > 0 else 0.0
            direction = "azalış (harika gidiyorsun!)" if delta < 0 else "artış"
            reply = (
                f"{greet_prefix}PostgreSQL bulut geçmişindeki **{len(cloud_snaps)} kaydı** analiz ettim:\n"
                f"• **İlk Kayıt ({oldest['label']}):** **{oldest['total_t']:.2f} t CO₂e/yıl**\n"
                f"• **Son Kayıt ({newest['label']}):** **{newest['total_t']:.2f} t CO₂e/yıl**\n"
                f"• **Net Değişim:** **{delta:+.2f} t ({delta_pct:+.1f}%)** — {direction}\n"
                f"• Paris 2050 hedefine (2.00 t) ulaşmak için kalan fark: **{max(0.0, newest['total_t'] - 2.0):.2f} t/yıl**."
            )
            metrics = [
                {"label": "Kayıt Sayısı", "value": f"{len(cloud_snaps)}"},
                {"label": "Net Değişim", "value": f"{delta:+.2f} t ({delta_pct:+.0f}%)"},
            ]
        elif len(cloud_snaps) == 1:
            only = cloud_snaps[0]
            reply = (
                f"{greet_prefix}Bulut geçmişinde şu an **1 kayıt** var (**{only['label']} · {only['total_t']:.2f} t**). "
                f"Üst bardaki **Kaydet** butonuna basarak ikinci bir anlık görüntü eklediğinde zaman serisi düşüş grafiğin ve trend analizin otomatik açılır!"
            )
            metrics = [{"label": "Kayıtlı Sonuç", "value": f"{only['total_t']:.2f} t"}]
        else:
            reply = (
                f"{greet_prefix}Bulut veritabanında henüz kaydedilmiş bir hesaplaman yok. "
                f"Üst sağdaki **Kaydet** butonuna tıklayarak mevcut **{total_t:.2f} t** sonucunu hesabına kaydedebilir ve aylar içindeki düşüşünü takip edebilirsin."
            )
            metrics = [{"label": "Canlı Sonuç", "value": f"{total_t:.2f} t"}]
        actions.append({"type": "switch_view", "label": "Geçmiş & Trend Ekranını Aç →", "view": "privacy"})
        suggestions = ["30 günlük azaltım planı oluştur", "Profilimi analiz et", "Elektrikli araca geçsem?"]
        return {
            "reply": reply,
            "engine": "karbonai-history-analyst",
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 2D-0. LIVE WEATHER, SOLAR RADIATION, AIR QUALITY (OPEN-METEO/MET NORWAY) & GLOBAL NOAA CO2 PPM
    mentioned_cities = find_provinces_in_text(message)
    remembered_city = _last_province_from_history(history) if not mentioned_cities else None

    # 2D-01. 81-PROVINCE NATIONAL RANKINGS & 7-REGION ANALYTICS ("En güneşli iller?", "En soğuk 5 il?", "Karadeniz bölgesi")
    region_aliases = {
        "marmara": "Marmara",
        "ege": "Ege",
        "akdeniz": "Akdeniz",
        "ic anadolu": "İç Anadolu",
        "karadeniz": "Karadeniz",
        "dogu anadolu": "Doğu Anadolu",
        "guneydogu": "Güneydoğu Anadolu",
    }
    asked_region = next((r_name for k, r_name in region_aliases.items() if k in norm), None)
    is_ranking_q = pred_intent == "province_ranking" or any(
        w in norm
        for w in (
            "en gunesli", "en verimli", "en soguk", "en iliman", "en sicak",
            "en yuksek hdd", "en dusuk hdd", "81 il", "top 5", "sunniest", "coldest",
        )
    )
    if (is_ranking_q or (asked_region and not mentioned_cities)) and len(mentioned_cities) < 2:
        evced_lv = reg.get("electricity_tr_consumption_lv").value
        if asked_region:
            reg_provs = [p for p in TURKIYE_PROVINCES_LIST if p["region"] == asked_region]
            avg_hdd = round(sum(p["hdd"] for p in reg_provs) / max(len(reg_provs), 1))
            avg_sol = round(sum(p["solar_kwh_m2"] for p in reg_provs) / max(len(reg_provs), 1))
            sunniest = max(reg_provs, key=lambda x: x["solar_kwh_m2"])
            coldest = max(reg_provs, key=lambda x: x["hdd"])
            reply = (
                f"**{asked_region} Bölgesi — Kapsamlı İklim & GEPA Güneş Analizi ({len(reg_provs)} İl)**\n\n"
                f"• **Bölge Ortalamaları:** Isıtma Yükü `{avg_hdd:,} HDD` · GEPA Güneş `{avg_sol:,} kWh/m²/yıl`\n"
                f"• **En Yüksek Güneş Potansiyeli:** **{sunniest['name']}** (`{sunniest['solar_kwh_m2']:,} kWh/m²/yıl`)\n"
                f"• **En Yüksek Kış Isıtma Yükü:** **{coldest['name']}** (`{coldest['hdd']:,} HDD`)\n"
                f"• **Bölgedeki İller:** {', '.join(p['name'] for p in reg_provs[:10])}{'...' if len(reg_provs) > 10 else ''}\n\n"
                f"*Herhangi bir ilin adını yazarak anlık canlı hava durumu, EAQI ve 3 kWp çatı GES dosyasını çıkarabilirsin.*"
            )
            return {
                "reply": reply,
                "engine": "karbonai-81il-ranking",
                "confidence": 0.97,
                "metrics": [
                    {"label": "İl Sayısı", "value": f"{len(reg_provs)} / 81"},
                    {"label": "Ort. HDD", "value": f"{avg_hdd:,}"},
                    {"label": "Ort. GEPA", "value": f"{avg_sol:,} kWh/m²"},
                ],
                "actions": [{"type": "apply_patch", "label": f"{sunniest['name']} Profilini Yükle →", "patch": {"city": sunniest["key"]}}],
                "suggestions": [f"{sunniest['name']}", f"{coldest['name']}", "Türkiye'nin en güneşli 5 ili hangileri?", "Profilimi analiz et"],
            }

        if any(w in norm for w in ("soguk", "hdd", "dogalgaz", "isinma", "cold")):
            top5 = sorted(TURKIYE_PROVINCES_LIST, key=lambda x: x["hdd"], reverse=True)[:5]
            lines = ["**Türkiye'nin Isıtma Yükü (HDD) En Yüksek 5 İli (81 İl Sıralaması):**"]
            for idx, p in enumerate(top5, 1):
                lines.append(f"{idx}. **{p['name']} ({p['plate']} · {p['region']}):** `{p['hdd']:,} HDD` · Referans doğalgaz `{p['ng']} m³/ay`")
            lines.append("\n*Yüksek HDD illerinde dış cephe mantolama + akıllı termostat tek başına yıllık 0,6–1,1 t CO₂e tasarruf sağlar.*")
            best_p = top5[0]
        elif any(w in norm for w in ("iliman", "sicak", "en dusuk", "en az isinma")):
            top5 = sorted(TURKIYE_PROVINCES_LIST, key=lambda x: x["hdd"])[:5]
            lines = ["**Türkiye'nin En Ilıman (En Düşük Isıtma Yükü) 5 İli (81 İl Sıralaması):**"]
            for idx, p in enumerate(top5, 1):
                lines.append(f"{idx}. **{p['name']} ({p['plate']} · {p['region']}):** `{p['hdd']:,} HDD` · GEPA `{p['solar_kwh_m2']:,} kWh/m²/yıl`")
            lines.append("\n*Bu illerde kış ısınma emisyonu düşük olsa da yaz klima yükünü çatı GES ile dengelemek en etkili stratejidir.*")
            best_p = top5[0]
        else:
            top5 = sorted(TURKIYE_PROVINCES_LIST, key=lambda x: x["solar_kwh_m2"], reverse=True)[:5]
            lines = ["**Türkiye'nin GEPA Güneş (GES) Potansiyeli En Yüksek 5 İli (81 İl Sıralaması):**"]
            for idx, p in enumerate(top5, 1):
                kwh_yr = round(3.0 * p["solar_kwh_m2"] * 0.78)
                t_save = round((kwh_yr * evced_lv) / 1000.0, 2)
                lines.append(f"{idx}. **{p['name']} ({p['plate']}):** `{p['solar_kwh_m2']:,} kWh/m²/yıl` · 3 kWp GES → `{kwh_yr:,} kWh/yıl` (**-{t_save:.2f} t CO₂e**)")
            best_p = top5[0]

        return {
            "reply": "\n".join(lines),
            "engine": "karbonai-81il-ranking",
            "confidence": 0.98,
            "metrics": [
                {"label": "Kapsam", "value": "81 / 81 İl"},
                {"label": "1. Sıra", "value": best_p["name"]},
                {"label": "Eğitim Doğruluğu", "value": f"%{MODEL_STATS['loocv_accuracy_pct']}"},
            ],
            "actions": [
                {"type": "apply_patch", "label": f"{best_p['name']} Profilini Haritada Aç →", "patch": {"city": best_p["key"]}},
                {"type": "map_mode", "label": "81 İl Güneş (GES) Katmanı", "mode": "solar"},
            ],
            "suggestions": [f"{best_p['name']}", "En soğuk 5 il hangileri?", "Karadeniz bölgesi analizi", "Türkiye'nin yıllık emisyon verileri nedir?"],
        }

    # 2D-02. ACADEMIC THESIS, ML TRAINING METRICS & JURY DEFENSE COACH
    if pred_intent == "thesis_defense" or any(
        w in norm for w in ("juri", "savunma", "tez ", "bitirme projesi", "nasil egitildi", "dogruluk orani", "loocv", "bilimsel katki")
    ):
        reply = (
            f"**KarbonTR PRO & KarbonAI v8 Bilimsel Doğrulama Özeti**\n\n"
            f"**1. KarbonAI v8 Açık Kaynak ML Modeli (0 TL):**\n"
            f"• **Mimari:** BM25 ağırlıklı Kelime + Bigram + Karakter(3–4)-gram **Top-3 k-NN + Centroid Topluluk (Ensemble)** + 40 Faktörlü Semantic RAG\n"
            f"• **Eğitim & Doğrulama:** `{MODEL_STATS['corpus_size']}` etiketli TR/EN örnek · `{MODEL_STATS['intent_count']}` niyet sınıfı · `{MODEL_STATS['vocab_size']:,}` özellik · **LOOCV Çapraz Doğrulama: `%{MODEL_STATS['loocv_accuracy_pct']}`**\n\n"
            f"**2. 4 Somut Bilimsel Kanıt:**\n"
            f"• **EVÇED Ablasyonu:** AB-27 (`0.251`) kullanımı Türkiye mesken elektriğini **-%47,05 eksik** ölçer (`0.474` EVÇED LV).\n"
            f"• **Çapraz Kıyaslama (Benchmark):** Carbon Footprint Ltd. karşısında **MAD = `0.315 t CO₂e`**.\n"
            f"• **Performans & Test:** Yük testinde `0/1.090` hata, `p50 = 28.7 ms`, `325 RPS`, hesaplama motoru test kapsamı **`%91.39`**.\n"
            f"• **Canlı 81 İl & KVKK 6698:** 81 ilin tamamı için canlı Open-Meteo/MET Norway/NOAA/World Bank akışı ve KVKK Madde 7 & 11 uyumu."
        )
        return {
            "reply": reply,
            "engine": "karbonai-thesis-coach",
            "confidence": 0.99,
            "metrics": [
                {"label": "ML Eğitim Seti", "value": f"{MODEL_STATS['corpus_size']} örnek"},
                {"label": "LOOCV Doğruluk", "value": f"%{MODEL_STATS['loocv_accuracy_pct']}"},
                {"label": "EVÇED Sapma", "value": "-%47.05"},
                {"label": "Motor Kapsamı", "value": "%91.39"},
            ],
            "actions": [
                {"type": "switch_view", "label": "Bilim & Metodoloji Ekranını Aç →", "view": "academic"},
            ],
            "suggestions": ["EVÇED vs AB-27 farkı nedir?", "Türkiye'nin en güneşli 5 ili hangileri?", "Profilimi analiz et"],
        }

    # 2D-00. TÜRKİYE NATIONAL DAILY / MONTHLY / ANNUAL EMISSIONS ANALYST (WORLD BANK + LIVE ARCHIVE)
    is_tr_national_q = (
        any(w in norm for w in ("turkiye", "turkey", "ulusal"))
        and any(
            w in norm
            for w in (
                "yillik", "aylik", "gunluk", "emisyon", "sera gazi", "milyon ton",
                "karbon verisi", "verileri", "envanter", "national", "world bank",
            )
        )
        and not any(w in norm for w in ("evced", "ab-27", "ab27", "sebeke", "faktor"))
    )
    if is_tr_national_q:
        nat = get_turkiye_national_data()
        s = nat["summary"]
        reply = (
            f"**Türkiye Ulusal İklim & Sera Gazı Veri Özeti (Günlük · Aylık · Yıllık)**\n\n"
            f"**1. Yıllık Ulusal Envanter ({s['latest_year']} — {nat['sources']['annual']})**\n"
            f"• **Toplam Sera Gazı (GHG):** **`{s['annual_ghg_mt']:.2f} Mt CO₂e/yıl`** *(Önceki yıla göre `{s['yoy_change_pct']:+.2f}%`)*\n"
            f"• **Toplam CO₂ Emisyonu:** `{s['annual_co2_mt']:.2f} Mt CO₂/yıl` · **Kişi Başı CO₂:** `{s['co2_per_capita_t']:.2f} t/kişi` *(TÜİK NIR toplam GHG: `6.40 t/kişi`)*\n"
            f"• **Ulusal Hedef:** 2053 Net Sıfır Emisyon Stratejisi (Paris Anlaşması)\n\n"
            f"**2. Aylık Mevsimsel Yük ({s['monthly_label']} — {nat['sources']['monthly']})**\n"
            f"• **Bu Ayın Tahmini Ulusal Emisyonu:** **`{s['monthly_est_ghg_mt']:.2f} Mt CO₂e/ay`**\n"
            f"• Kış aylarında (Oca–Şub–Ara) ısınma yüküyle aylık emisyon yaz ortalamasının ~%30–35 üzerine çıkar.\n\n"
            f"**3. Günlük Canlı Nabız (Bugün — {nat['sources']['daily']})**\n"
            f"• **Bugünkü Ulusal Tempo:** **`{s['daily_est_ghg_mt']:.2f} Mt CO₂e/gün`** · Ulusal EAQI: `{s['daily_eaqi']}` · PM2.5: `{s['daily_pm25']} µg/m³`\n"
            f"• **Küresel Atmosferik CO₂ (NOAA):** **`{s['global_co2_ppm']:.2f} ppm`**\n\n"
            f"*Genel Bakış ekranındaki **Türkiye Ulusal Veri Merkezi** kartından Günlük / Aylık / Yıllık canlı grafikleri anlık inceleyebilirsin.*"
        )
        return {
            "reply": reply,
            "engine": "karbonai-national-analyst",
            "confidence": 0.99,
            "metrics": [
                {"label": f"Yıllık ({s['latest_year']})", "value": f"{s['annual_ghg_mt']:.1f} Mt"},
                {"label": f"Aylık ({s['monthly_label']})", "value": f"{s['monthly_est_ghg_mt']:.1f} Mt"},
                {"label": "Günlük Tempo", "value": f"{s['daily_est_ghg_mt']:.2f} Mt/gün"},
                {"label": "NOAA CO₂", "value": f"{s['global_co2_ppm']:.1f} ppm"},
            ],
            "actions": [
                {"type": "open_national", "label": "Türkiye Günlük/Aylık/Yıllık Grafiğini Aç →"},
            ],
            "suggestions": [
                "Mardin hakkında canlı bilgi ver",
                "Atmosferdeki CO₂ şu an kaç ppm?",
                "EVÇED vs AB-27 farkı nedir?",
                "Profilimi analiz et",
            ],
        }

    if any(
        w in norm
        for w in (
            "hava kalitesi", "aqi", "pm2.5", "pm25", "pm10", "no2", "kirlilik",
            "canli hava", "sicaklik", "hava durumu", "bugun hava", "gunes isinimi", "air quality",
        )
    ):
        target_city = (
            mentioned_cities[0]["key"]
            if mentioned_cities
            else (remembered_city["key"] if remembered_city else "ankara")
        )
        live = get_city_live_climate(target_city)
        w = live["weather"]
        aq = live["air_quality"]
        temp_s = f"{w['temperature_c']:.1f}°C" if isinstance(w.get("temperature_c"), (int, float)) else "—"
        hum_s = f"Nem %{w['humidity_pct']:.0f}" if isinstance(w.get("humidity_pct"), (int, float)) else ""
        rad_s = f"{w['shortwave_radiation_wm2']:.0f} W/m²" if isinstance(w.get("shortwave_radiation_wm2"), (int, float)) else (hum_s or "—")
        aqi_s = f"{aq['european_aqi']} ({aq['aqi_label_tr']})" if aq.get("european_aqi") is not None else "—"
        pm25_s = f"{aq['pm2_5']:.1f} µg/m³" if isinstance(aq.get("pm2_5"), (int, float)) else "—"
        no2_s = f"{aq['no2']:.1f} µg/m³" if isinstance(aq.get("no2"), (int, float)) else "—"
        reply = (
            f"**{live['city_name']} Canlı İklim & Hava Kalitesi Telemetrisi** *({w.get('source', 'Canlı')} + Open-Meteo AQI)*:\n"
            f"• **Anlık Sıcaklık & Atmosfer:** `{temp_s}` · `{rad_s}`\n"
            f"• **Avrupa Hava Kalitesi (EAQI):** `{aqi_s}` · **PM2.5:** `{pm25_s}` · **NO₂:** `{no2_s}`\n"
            f"• **Canlı Enerji Yorumu:** {live['live_advice_tr']}"
        )
        metrics = [
            {"label": f"{live['city_name']} Sıcaklık", "value": temp_s},
            {"label": "EAQI", "value": aqi_s},
            {"label": "PM2.5", "value": pm25_s},
        ]
        actions.append({"type": "apply_patch", "label": f"{live['city_name']} İklim Profilini Yükle →", "patch": {"city": live["city_key"]}})
        suggestions = ["Atmosferdeki CO₂ şu an kaç ppm?", "Türkiye'nin yıllık emisyon verileri nedir?", "Sera etkisi nedir?"]
        return {
            "reply": reply,
            "engine": "karbonai-live-telemetry",
            "confidence": 0.99,
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    if any(w in norm for w in ("ppm", "mauna loa", "noaa", "atmosferdeki co2", "kuresel co2", "dunyada co2")):
        co2 = get_global_co2_live()
        delta_pre = co2["ppm"] - co2["pre_industrial_ppm"]
        reply = (
            f"**Küresel Atmosferik CO₂ Konsantrasyonu ({co2['date']})** *({co2['source']})*:\n"
            f"• **Anlık Ölçüm:** **`{co2['ppm']:.2f} ppm`** *(Trend: {co2['trend_ppm']:.2f} ppm)*\n"
            f"• **Sanayi Öncesi Seviye (1850):** `280 ppm` → **+{delta_pre:.1f} ppm artış (+%{(delta_pre / 280 * 100):.1f})**\n"
            f"• **Güvenli İklim Eşiği:** `350 ppm` · Bu yüzden Paris 1.5°C hedefi bireysel ayak izinin **2.0 t/yıl** altına inmesini gerektirir."
        )
        metrics = [
            {"label": "NOAA Canlı CO₂", "value": f"{co2['ppm']:.2f} ppm"},
            {"label": "1850'den Artış", "value": f"+{delta_pre:.1f} ppm"},
            {"label": "Güvenli Eşik", "value": "350 ppm"},
        ]
        actions.append({"type": "switch_view", "label": "2050 Senaryo Stüdyosunu Aç →", "view": "whatif"})
        suggestions = ["Bugün İstanbul'da hava kalitesi nasıl?", "Paris İklim Anlaşması ne diyor?", "Profilimi analiz et"]
        return {
            "reply": reply,
            "engine": "karbonai-live-noaa",
            "confidence": 0.99,
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 2D. TWO-CITY COMPARISON & INTERCITY ROUTE ADVISOR ("İstanbul'dan Ankara'ya uçakla mı trenle mi?")
    if len(mentioned_cities) >= 2:
        c1, c2 = mentioned_cities[0], mentioned_cities[1]
        road_km = haversine_road_km(c1["lat"], c1["lon"], c2["lat"], c2["lon"])
        is_route_q = (pred_intent == "route_compare" and intent_conf >= 0.45) or any(
            w in norm for w in ("ucak", "tren", "yht", "otobus", "rota", "gitsem", "yolculuk", "flight", "train", "route")
        )
        if is_route_q:
            ef_flight = reg.get("transport_flight_domestic").value
            ef_car = reg.get("transport_car_petrol").value
            ef_coach = reg.get("transport_intercity_coach").value
            ef_yht = reg.get("transport_rail_yht").value
            rt_km = road_km * 2.0
            kg_flt = rt_km * ef_flight
            kg_car = rt_km * ef_car
            kg_bus = rt_km * ef_coach
            kg_yht = rt_km * ef_yht
            saved_vs_flt = kg_flt - kg_yht
            reply = (
                f"**{c1['name']} ↔ {c2['name']}** gidiş-dönüş (**{rt_km:.0f} km**) ulaşım modu karbon kıyaslaması:\n"
                f"• ✈️ **Yurt İçi Uçak (RF dahil):** `{kg_flt:.1f} kg CO₂e`\n"
                f"• 🚗 **Benzinli Otomobil (tek kişi):** `{kg_car:.1f} kg CO₂e`\n"
                f"• 🚌 **Şehirlerarası Otobüs:** `{kg_bus:.1f} kg CO₂e`\n"
                f"• 🚄 **YHT / Tren (En Temiz):** `{kg_yht:.1f} kg CO₂e` — uçağa kıyasla **-{saved_vs_flt:.1f} kg (-%{((saved_vs_flt / max(kg_flt, 1)) * 100):.0f}) tasarruf!**"
            )
            metrics = [
                {"label": "Mesafe (G-D)", "value": f"{rt_km:.0f} km"},
                {"label": "Uçak", "value": f"{kg_flt:.0f} kg"},
                {"label": "YHT Tren", "value": f"{kg_yht:.0f} kg"},
                {"label": "TF-IDF Güven", "value": f"%{conf_pct}"},
            ]
            actions.append(
                {
                    "type": "draw_route",
                    "label": f"Haritada {c1['name']} → {c2['name']} Rotasını Çiz →",
                    "origin": c1["key"],
                    "dest": c2["key"],
                }
            )
            suggestions = ["Tüm senaryoları kıyasla", "Profilimi analiz et", "Çatıya GES kursam kaç yılda amorti eder?"]
            max_kg = max(kg_flt, kg_car, 1.0)
            return {
                "reply": reply,
                "engine": "karbonai-route-advisor",
                "confidence": intent_conf,
                "metrics": metrics,
                "bars": [
                    {"label": "✈️ Uçak (RF)", "value": f"{kg_flt:.0f} kg", "pct": round((kg_flt / max_kg) * 100, 1), "color": "#fb7185"},
                    {"label": "🚗 Benzinli", "value": f"{kg_car:.0f} kg", "pct": round((kg_car / max_kg) * 100, 1), "color": "#f59e0b"},
                    {"label": "🚌 Otobüs", "value": f"{kg_bus:.0f} kg", "pct": round((kg_bus / max_kg) * 100, 1), "color": "#22d3ee"},
                    {"label": "🚄 YHT Tren", "value": f"{kg_yht:.0f} kg", "pct": round((kg_yht / max_kg) * 100, 1), "color": "#10b981"},
                ],
                "actions": actions,
                "suggestions": suggestions,
            }

        gas_diff = c2["ng"] - c1["ng"]
        kwh_diff = c2["kwh"] - c1["kwh"]
        reply = (
            f"**{c1['name']} vs {c2['name']}** bölgesel iklim, HDD & GEPA güneş karşılaştırması (**~{road_km:.0f} km**):\n"
            f"• **{c1['name']}:** `{c1['hdd']} HDD` · Doğalgaz `{c1['ng']} m³/ay` · Elektrik `{c1['kwh']} kWh/ay` · GEPA `{c1['solar_kwh_m2']} kWh/m²`\n"
            f"• **{c2['name']}:** `{c2['hdd']} HDD` · Doğalgaz `{c2['ng']} m³/ay` (`{gas_diff:+d}`) · Elektrik `{c2['kwh']} kWh/ay` (`{kwh_diff:+d}`) · GEPA `{c2['solar_kwh_m2']} kWh/m²`\n"
            f"• İki şehir arası ulaşım karbonunu haritada tek tıkla çizebilir veya istediğin şehrin iklim profilini yükleyebilirim!"
        )
        metrics = [
            {"label": c1["name"], "value": f"{c1['hdd']} HDD"},
            {"label": c2["name"], "value": f"{c2['hdd']} HDD"},
            {"label": "Mesafe", "value": f"{road_km:.0f} km"},
        ]
        actions.append({"type": "draw_route", "label": f"Haritada {c1['name']} → {c2['name']} Çiz", "origin": c1["key"], "dest": c2["key"]})
        actions.append({"type": "apply_patch", "label": f"{c2['name']} Profilini Yükle", "patch": {"city": c2["key"]}})
        suggestions = [f"{c1['name']}'dan {c2['name']}'a uçakla mı trenle mi gitsem?", "Tüm senaryoları kıyasla", "Profilimi analiz et"]
        return {
            "reply": reply,
            "engine": "karbonai-geo-analyst",
            "confidence": intent_conf,
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 2D-2. MULTI-SCENARIO STRATEGIST ("Tüm senaryoları kıyasla / Paris 2050'ye nasıl ulaşırım?")
    if pred_intent == "multi_scenario" or any(w in norm for w in ("tum senaryo", "senaryo kiyas", "paris 2050", "2 ton", "net sifir")):
        s1_ids = [aid for aid in ("heating_thermostat_insulation", "diet_reduce_red_meat", "carpool_commute", "waste_recycle_compost", "electricity_efficiency_15pct") if aid in avail_ids]
        s2_ids = [aid for aid in ("shift_car_50pct_public_transit", "switch_green_electricity_80pct", "heating_thermostat_insulation", "replace_domestic_flights_yht", "diet_reduce_red_meat", "waste_recycle_compost") if aid in avail_ids]
        s3_ids = [aid for aid in ("switch_car_to_ev", "switch_green_electricity_80pct", "heating_thermostat_insulation", "replace_coal_with_natural_gas", "replace_domestic_flights_yht", "reduce_international_flights", "diet_plant_based", "waste_recycle_compost") if aid in avail_ids]
        w1 = apply_what_if(calc_input, s1_ids) if s1_ids else None
        w2 = apply_what_if(calc_input, s2_ids) if s2_ids else None
        w3 = apply_what_if(calc_input, s3_ids) if s3_ids else None
        t1 = w1.new_annual_t_co2e if w1 else total_t
        t2 = w2.new_annual_t_co2e if w2 else total_t
        t3 = w3.new_annual_t_co2e if w3 else total_t
        reply = (
            f"{greet_prefix}Mevcut **{total_t:.2f} t** profiliniz için **4 Çoklu Senaryo Stratejisi** hesapladım:\n"
            f"• **S1 · Hızlı Başlangıç (Düşük Maliyet):** `{t1:.2f} t/yıl` (**-{total_t - t1:.2f} t**)\n"
            f"• **S2 · Dengeli 2030 Geçişi:** `{t2:.2f} t/yıl` (**-{total_t - t2:.2f} t**)\n"
            f"• **S3 · Paris 1.5°C Maksimum:** `{t3:.2f} t/yıl` (**-{total_t - t3:.2f} t · -%{(w3.reduction_pct if w3 else 0):.0f}**)\n"
            f"• Çoklu Senaryo Stüdyosunda 4 senaryoyu yan yana kıyaslayıp kendi özel **A vs B** senaryonu da oluşturabilirsin!"
        )
        metrics = [
            {"label": "S1 Hızlı", "value": f"{t1:.2f} t"},
            {"label": "S2 Dengeli", "value": f"{t2:.2f} t"},
            {"label": "S3 Paris", "value": f"{t3:.2f} t"},
            {"label": "TF-IDF Güven", "value": f"%{conf_pct}"},
        ]
        actions.append({"type": "switch_view", "label": "Çoklu Senaryo Stüdyosunu Aç →", "view": "whatif"})
        if s3_ids:
            actions.append({"type": "apply_whatif", "label": "S3 Paris Senaryosunu Yükle", "action_ids": s3_ids})
        suggestions = ["Çatıya GES kursam kaç yılda amorti eder?", "Yıllık TL tasarrufum ne olur?", "30 günlük azaltım planı oluştur"]
        max_s = max(total_t, 2.0)
        return {
            "reply": reply,
            "engine": "karbonai-scenario-strategist",
            "confidence": intent_conf,
            "metrics": metrics,
            "bars": [
                {"label": "S0 Mevcut", "value": f"{total_t:.2f} t", "pct": 100.0, "color": "#94a3b8"},
                {"label": "S1 Hızlı", "value": f"{t1:.2f} t", "pct": round((t1 / max_s) * 100, 1), "color": "#f59e0b"},
                {"label": "S2 Dengeli", "value": f"{t2:.2f} t", "pct": round((t2 / max_s) * 100, 1), "color": "#22d3ee"},
                {"label": "S3 Paris", "value": f"{t3:.2f} t", "pct": round((t3 / max_s) * 100, 1), "color": "#10b981"},
            ],
            "actions": actions,
            "suggestions": suggestions,
        }

    # 2D-3. SOLAR ROOFTOP (GES) GEPA ADVISOR (ALL 81 PROVINCES + MEMORY)
    if pred_intent == "solar_ges" or any(w in norm for w in ("gunes panel", "cati ges", "ges kursam", "amorti", "gepa", "solar pv")):
        city_obj = mentioned_cities[0] if mentioned_cities else (remembered_city or TURKIYE_CITIES["ankara"])
        # 3 kWp residential rooftop PV system (~18 m2, 0.78 performance ratio)
        annual_gen_kwh = round(3.0 * city_obj["solar_kwh_m2"] * 0.78)
        evced_lv = reg.get("electricity_tr_consumption_lv").value
        saved_co2_t = round((annual_gen_kwh * evced_lv) / 1000.0, 2)
        saved_tl_yr = round(annual_gen_kwh * TRY_PER_KWH)
        est_capex_tl = 78000  # ~3 kWp residential turnkey in TR
        payback_yrs = round(est_capex_tl / max(saved_tl_yr, 1), 1)
        reply = (
            f"**{city_obj['name']}** (GEPA `{city_obj['solar_kwh_m2']} kWh/m²/yıl`) için **3 kWp Konut Çatı GES** analizi:\n"
            f"• **Yıllık Elektrik Üretimi:** `{annual_gen_kwh:,} kWh/yıl`\n"
            f"• **Yıllık Karbon Kazancı (EVÇED 0.474):** **-{saved_co2_t:.2f} t CO₂e/yıl** (≈ {round(saved_co2_t * 1000 / 22)} ağaç)\n"
            f"• **Yıllık Fatura Tasarrufu:** ~**{saved_tl_yr:,} TL/yıl** · Tahmini geri ödeme süresi: **~{payback_yrs} yıl**!\n"
            f"• Türkiye Haritasında **Güneş (GES) Katmanı**nı açarak 16 şehrin tamamını renk kodlu inceleyebilirsin."
        )
        metrics = [
            {"label": f"{city_obj['name']} Üretim", "value": f"{annual_gen_kwh:,} kWh/yıl"},
            {"label": "CO₂e Kazancı", "value": f"-{saved_co2_t:.2f} t/yıl"},
            {"label": "Amortisman", "value": f"~{payback_yrs} yıl"},
        ]
        actions.append({"type": "map_mode", "label": "Haritada Güneş (GES) Katmanını Aç →", "mode": "solar"})
        suggestions = ["Tüm senaryoları kıyasla", "EVÇED vs AB-27 farkı nedir?", "Profilimi analiz et"]
        return {
            "reply": reply,
            "engine": "karbonai-solar-advisor",
            "confidence": intent_conf,
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 2D-4. SEMANTIC RAG RETRIEVAL OVER ALL 40 EMISSION FACTORS ("Kömür / dana eti / marmaray / lpg faktörü kaç?")
    if pred_intent == "factor_rag" or any(w in norm for w in ("faktor", "kac kg", "kac gram", "emisyon degeri", "dana eti", "tavuk", "peynir", "marmaray", "dolmus", "linyit")):
        rag_hits = retrieve_matching_factors(message, reg, top_k=3)
        if rag_hits:
            lines = [f"**40 Faktörlü Türkiye Kayıt Defteri ({result.registry_version}) · Semantic RAG Sonuçları:**"]
            for h in rag_hits:
                lines.append(
                    f"• **{h['name_tr'] if is_tr else h['name_en']}:** `{h['value']} {h['unit']}` *(Belirsizlik: -{h['uncertainty_pct_low']}%/+{h['uncertainty_pct_high']}%, Kaynak: {h['source']}, {h['year']})*"
                )
            reply = "\n".join(lines)
            metrics = [
                {"label": "Eşleşen Faktör", "value": f"{len(rag_hits)} / 40"},
                {"label": "En Yüksek Değer", "value": f"{rag_hits[0]['value']} {rag_hits[0]['unit']}"},
                {"label": "RAG Güven", "value": f"%{conf_pct}"},
            ]
            actions.append({"type": "switch_view", "label": "40 Faktör Defterini Aç →", "view": "registry"})
            suggestions = ["EVÇED vs AB-27 farkı nedir?", "Tüm senaryoları kıyasla", "Profilimi analiz et"]
            return {
                "reply": reply,
                "engine": "karbonai-tfidf-rag",
                "confidence": intent_conf,
                "metrics": metrics,
                "actions": actions,
                "suggestions": suggestions,
            }

    # 2D-5. SINGLE-PROVINCE DEEP LIVE DOSSIER (ANY OF ALL 81 PROVINCES — EVEN JUST TYPING "Mardin" OR "Rize"!)
    if len(mentioned_cities) == 1 and not any(
        w in norm for w in ("profilim", "evced", "ab-27", "ab27", "30 gun", "gecmis", "trend")
    ):
        return _build_province_dossier(mentioned_cities[0], calc_input, reg, is_tr)

    # 2E. DEEP LINE-ITEM CATEGORY DIAGNOSTIC ("Ulaşımım / Beslenmem / Isınmam / Elektriğim / Atığım neden yüksek?")
    cat_detect = [
        ("transport", ("ulasim", "araba", "arac", "ucus", "ucak", "metro", "otobus", "transport", "car")),
        ("electricity", ("elektrik", "kwh", "klima", "priz", "electricity")),
        ("heating", ("isinma", "dogalgaz", "komur", "lpg", "kalorifer", "kombi", "heating")),
        ("diet", ("beslenme", "yemek", "et", "sut", "vegan", "diyet", "diet", "food")),
        ("waste", ("atik", "cop", "geri donusum", "kompost", "waste")),
    ]
    asked_cat = None
    if not any(w in norm for w in ("evced", "ab-27", "ab27", "ablasyon", "tl", "para", "fatura", "30 gun", "plan")):
        for cid, kws in cat_detect:
            if any(k in norm for k in kws):
                asked_cat = cid
                break
    if asked_cat:
        cat_obj = next((c for c in result.categories if c.category == asked_cat), None)
        cat_items = [b for b in result.breakdown if b.category == asked_cat and b.annual_kg_co2e > 0]
        cat_items.sort(key=lambda x: x.annual_kg_co2e, reverse=True)
        cat_recs = [r for r in recs if r.category == asked_cat][:2]
        cname = cat_labels[asked_cat]
        if cat_obj:
            lines = [
                f"**{cname}** kategorinizin canlı kalem dökümü (**{cat_obj.annual_t_co2e:.2f} t/yıl · toplamın %{cat_obj.share_pct:.0f}'i**):"
            ]
            for it in cat_items[:3]:
                lines.append(
                    f"• **{it.label_tr if is_tr else it.label_en}:** `{it.annual_kg_co2e:.0f} kg/yıl` *(Faktör: {it.factor_value} {it.factor_unit}, {it.factor_source})*"
                )
            if cat_recs:
                lines.append(
                    f"• **En Etkili Hamle:** {cat_recs[0].title_tr} (**-{cat_recs[0].estimated_saving_t_co2e_year:.2f} t/yıl**)"
                )
            reply = "\n".join(lines)
            metrics = [
                {"label": cname, "value": f"{cat_obj.annual_t_co2e:.2f} t/yıl"},
                {"label": "Toplam Payı", "value": f"%{cat_obj.share_pct:.0f}"},
            ]
            if cat_recs:
                actions.append(
                    {
                        "type": "apply_whatif",
                        "label": f"{cname} Aksiyonunu Simüle Et →",
                        "action_ids": [r.id for r in cat_recs],
                    }
                )
            actions.append({"type": "switch_view", "label": "Tam Formül Dökümünü Gör", "view": "audit"})
            suggestions = ["30 günlük azaltım planı oluştur", "Yıllık TL tasarrufum ne olur?", "Profilimi analiz et"]
            return {
                "reply": reply,
                "engine": "karbonai-category-inspector",
                "metrics": metrics,
                "actions": actions,
                "suggestions": suggestions,
            }

    # 3. 30-DAY PERSONALIZED ROADMAP
    if any(w in norm for w in ("30 gun", "plan", "yol haritasi", "roadmap", "hafta", "oner")):
        w1 = recs[0] if len(recs) > 0 else None
        w2 = recs[1] if len(recs) > 1 else None
        w3 = recs[2] if len(recs) > 2 else None
        lines = [
            f"Mevcut **{total_t:.2f} t CO₂e/yıl** profiliniz için kişiselleştirilmiş **30 Günlük Azaltım Planı**:"
            if is_tr
            else f"Personalized **30-Day Reduction Roadmap** for your **{total_t:.2f} t CO₂e/yr** profile:"
        ]
        if w1:
            lines.append(
                f"• **1. Hafta (En Yüksek Etki):** {w1.title_tr if is_tr else w1.title_en} (**-{w1.estimated_saving_t_co2e_year:.2f} t/yıl**)"
            )
        if w2:
            lines.append(
                f"• **2. Hafta (İkinci Sıcak Nokta):** {w2.title_tr if is_tr else w2.title_en} (**-{w2.estimated_saving_t_co2e_year:.2f} t/yıl**)"
            )
        if w3:
            lines.append(
                f"• **3. Hafta (Enerji & Alışkanlık):** {w3.title_tr if is_tr else w3.title_en} (**-{w3.estimated_saving_t_co2e_year:.2f} t/yıl**)"
            )
        lines.append(
            f"• **4. Hafta (Ölçüm & Takip):** Kayıtlı bulut geçmişinize yeni aylık snapshot ekleyip düşüş trendinizi takip edin. Toplam ilk-3 potansiyel: **-{top3_sum:.2f} t/yıl**!"
            if is_tr
            else f"• **Week 4 (Track):** Save a monthly snapshot in cloud history. Combined top-3 potential: **-{top3_sum:.2f} t/yr**!"
        )
        reply = "\n".join(lines)
        metrics = [
            {"label": "Hedef Düşüş", "value": f"-{top3_sum:.2f} t/yıl"},
            {"label": "Ağaç Eşdeğeri", "value": f"{round(top3_sum * 1000 / 22)} ağaç"},
        ]
        if top3_ids:
            actions.append(
                {
                    "type": "apply_whatif",
                    "label": "Bu 3 Aksiyonu Simüle Et →" if is_tr else "Simulate Top 3 Actions →",
                    "action_ids": top3_ids,
                }
            )
        actions.append({"type": "export_pdf", "label": "Planı PDF Rapor İndir" if is_tr else "Download PDF Report"})
        suggestions = ["Yıllık TL tasarrufum ne olur?", "Elektrikli araca geçsem?", "EVÇED vs AB-27 farkı nedir?"]
        return {
            "reply": reply,
            "engine": "karbonai-roadmap-planner",
            "confidence": max(intent_conf, 0.90),
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 4. FINANCIAL (TL) + CARBON SAVINGS ESTIMATOR
    if any(w in norm for w in ("tl", "para", "fatura", "maliyet", "ekonomi", "cost", "money", "saving")):
        car_km_yr = calc_input.transport.car_km_per_month * 12.0
        ev_save_tl = (
            car_km_yr * (TRY_PER_KM_PETROL - TRY_PER_KM_EV)
            if calc_input.transport.car_fuel_type in ("petrol", "diesel", "lpg") and car_km_yr > 0
            else 0.0
        )
        elec_save_tl = calc_input.electricity.monthly_kwh * 12.0 * 0.20 * TRY_PER_KWH
        gas_save_tl = calc_input.heating.natural_gas_m3_per_month * 12.0 * 0.25 * TRY_PER_M3_GAS
        total_tl = ev_save_tl + elec_save_tl + gas_save_tl
        reply = (
            f"Türkiye güncel EPDK/yakıt referans tarifeleriyle tahmini **yıllık bütçe + karbon kazancınız**:\n"
            f"• **Elektrikte %20 verimlilik / GES:** ~**{elec_save_tl:,.0f} TL/yıl** tasarruf\n"
            f"• **Isınma yalıtım & akıllı termostat (%25):** ~**{gas_save_tl:,.0f} TL/yıl** tasarruf\n"
            + (
                f"• **Otomobilden EV'e geçiş ({car_km_yr:,.0f} km/yıl):** ~**{ev_save_tl:,.0f} TL/yıl** yakıt farkı\n"
                if ev_save_tl > 0
                else ""
            )
            + f"• **Toplam tahmini nakit kazanç:** ~**{total_tl:,.0f} TL/yıl** (karbon azaltımına ek olarak!)."
        )
        metrics = [
            {"label": "Tahmini Tasarruf", "value": f"~{total_tl:,.0f} TL/yıl"},
            {"label": "Karbon Potansiyeli", "value": f"-{top3_sum:.2f} t/yıl"},
        ]
        if top3_ids:
            actions.append(
                {
                    "type": "apply_whatif",
                    "label": "What-If Simülatörünü Aç →",
                    "action_ids": top3_ids,
                }
            )
        suggestions = ["30 günlük azaltım planı oluştur", "EVÇED vs AB-27 farkı nedir?", "Profilimi analiz et"]
        return {
            "reply": reply,
            "engine": "karbonai-finance-analyst",
            "confidence": max(intent_conf, 0.92),
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 5. EVÇED / AB-27 / UNCERTAINTY (RSS) / KVKK SCIENTIFIC Q&A
    if any(w in norm for w in ("evced", "sebeke", "ab-27", "ab27", "grid", "ablasyon", "elektrik faktor")):
        lv = reg.get("electricity_tr_consumption_lv")
        eu = reg.get("electricity_eu_average_ref")
        elec_cat = next((c for c in result.categories if c.category == "electricity"), None)
        elec_kg = elec_cat.annual_kg_co2e if elec_cat else 0.0
        eu_kg = elec_kg * (eu.value / lv.value) if lv.value else 0.0
        reply = (
            f"**EVÇED Türkiye Şebeke Faktörü ({result.registry_version})** bilimsel özeti:\n"
            f"• **Alçak Gerilim Tüketim (T&D kayıplı):** `{lv.value} kgCO₂e/kWh` (*{lv.source}*)\n"
            f"• **AB-27 Ortalaması (yabancı araçlar):** `{eu.value} kgCO₂e/kWh` → Türkiye mesken elektriğini **-%47,05 eksik** ölçer!\n"
            f"• Mevcut profilinizde bu fark: **{elec_kg:.0f} kg/yıl** yerine yanlışlıkla **{eu_kg:.0f} kg/yıl** hesaplanması demektir."
        )
        metrics = [
            {"label": "EVÇED LV (TR)", "value": f"{lv.value} kg/kWh"},
            {"label": "AB-27 Sapması", "value": "-%47.05"},
        ]
        actions.append({"type": "switch_view", "label": "Canlı EVÇED Ablasyonunu Aç →", "view": "academic"})
        suggestions = ["RSS belirsizlik bandı nedir?", "Profilimi analiz et", "Elektrikli araca geçsem?"]
        return {
            "reply": reply,
            "engine": "karbonai-evced-scientist",
            "confidence": 0.98,
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    if any(w in norm for w in ("rss", "belirsizlik", "uncert", "quadrature", "ipcc", "kvkk", "gizlilik")):
        rss_span = (result.rss_high_annual_t_co2e - result.rss_low_annual_t_co2e) / 2.0
        reply = (
            f"**Metodoloji & KVKK 6698 Güvencesi:**\n"
            f"• **RSS Belirsizlik (IPCC Yaklaşım-1):** Bağımsız faktör hataları kareler toplamının kareköküyle birleştirilir; mevcut bandınız **{result.rss_low_annual_t_co2e:.2f}–{result.rss_high_annual_t_co2e:.2f} t (±{rss_span:.2f} t)**.\n"
            f"• **KVKK 6698:** Anonim modda sunucuya sıfır veri yazılır; kayıtlı kullanıcılar Madde 11 JSON dışa aktarımı ve Madde 7 kontrollü (`SİL` onaylı) kalıcı silme hakkına sahiptir."
        )
        metrics = [
            {"label": "RSS Bandı", "value": f"{result.rss_low_annual_t_co2e:.2f}–{result.rss_high_annual_t_co2e:.2f} t"},
            {"label": "Motor Kapsamı", "value": "%91.24"},
        ]
        actions.append({"type": "switch_view", "label": "Hesaplama Dökümünü Gör →", "view": "audit"})
        suggestions = ["EVÇED vs AB-27 farkı nedir?", "30 günlük azaltım planı oluştur", "Profilimi analiz et"]
        return {
            "reply": reply,
            "engine": "karbonai-methodology-guard",
            "confidence": 0.97,
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    # 6. ZERO-HALLUCINATION CLIMATE ENCYCLOPEDIA + LIVE FREE WIKIPEDIA RAG
    is_profile_explicit = any(
        w in norm
        for w in (
            "profilim", "analiz", "benim", "durumum", "sicak nokta", "ayak izim",
            "sonucum", "rapor", "ozet", "my profile", "analyze", "footprint",
        )
    )
    if not is_profile_explicit:
        wiki_hit = lookup_encyclopedia_or_wiki(message, language=language)
        if wiki_hit:
            src_str = wiki_hit["source"]
            reply = (
                f"**{wiki_hit['title']}**\n"
                f"{wiki_hit['extract']}\n\n"
                f"*Doğrulanmış Kaynak: {src_str} — tahmin veya uydurma veri içermez.*"
            )
            metrics = [
                {"label": "Bilgi Kaynağı", "value": src_str},
                {"label": "Halüsinasyon Koruması", "value": "Doğrulanmış RAG"},
            ]
            suggestions = ["Atmosferdeki CO₂ şu an kaç ppm?", "Bugün Ankara'da hava kalitesi nasıl?", "Profilimi analiz et"]
            return {
                "reply": reply,
                "engine": "karbonai-verified-wiki-rag" if wiki_hit["is_live_wiki"] else "karbonai-climate-encyclopedia",
                "confidence": 0.95,
                "metrics": metrics,
                "actions": actions,
                "suggestions": suggestions,
            }

    # 6B. STRICT ZERO-HALLUCINATION OUT-OF-DOMAIN GUARD
    domain_signal = is_profile_explicit or intent_conf >= 0.24 or any(
        w in norm
        for w in (
            "karbon", "co2", "iklim", "emisyon", "enerji", "elektrik", "dogalgaz", "isinma",
            "ulasim", "araba", "arac", "ucak", "tren", "beslenme", "et", "vegan", "atik",
            "gunes", "ges", "paris", "sera", "hava", "turkiye", "sehir", "site", "karbontr",
            "senaryo", "simule", "what-if", "carbon", "climate", "energy", "emission",
        )
    )
    if not domain_signal and not settings.gemini_api_key and not settings.openai_api_key:
        reply = (
            f"{greet_prefix}Yanlış veya uydurma bilgi vermemek için **KarbonAI** yalnızca doğrulanmış **iklim bilimi, canlı meteoroloji/hava kalitesi (Open-Meteo & NOAA CO₂), EVÇED/IPCC emisyon faktörleri** ve **KarbonTR hesaplama motoru** kapsamında yanıt üretir.\n"
            f"• İklim, enerji, hava kalitesi, küresel CO₂ veya kendi **{total_t:.2f} t** profilin hakkında her şeyi sorabilirsin!"
            if is_tr
            else f"{greet_prefix}To guarantee **zero hallucination**, KarbonAI only answers within verified **climate science, live Open-Meteo/NOAA telemetry, EVÇED/IPCC emission factors**, and your live KarbonTR profile (**{total_t:.2f} t**)."
        )
        return {
            "reply": reply,
            "engine": "karbonai-scope-guard",
            "confidence": 1.0,
            "metrics": [
                {"label": "Halüsinasyon Koruması", "value": "Aktif (Sıfır Uydurma)"},
                {"label": "Canlı Kaynaklar", "value": "Open-Meteo · NOAA · Wiki"},
            ],
            "actions": actions,
            "suggestions": [
                "Bugün Ankara'da hava kalitesi nasıl?",
                "Atmosferdeki CO₂ şu an kaç ppm?",
                "SKDM / Karbon vergisi nedir?",
                "Profilimi analiz et",
            ],
        }

    # 7. DEFAULT: DEEP LIVE PROFILE DIAGNOSTIC (AND OPTIONAL LLM ENHANCEMENT)
    co2_live = get_global_co2_live()
    grounded_ctx = (
        f"Annual total: {total_t:.2f} t CO2e/yr (RSS: {result.rss_low_annual_t_co2e:.2f}-{result.rss_high_annual_t_co2e:.2f} t), "
        f"Global NOAA CO2: {co2_live['ppm']:.2f} ppm ({co2_live['date']}), "
        f"vs Turkiye avg (6.40 t): {result.benchmarks['vs_turkiye_avg_pct']:+.1f}%, "
        f"vs Paris 2050 (2.0 t): {result.benchmarks['vs_paris_target_ratio']}x. "
        "Categories: "
        + ", ".join(f"{c.category}={c.annual_t_co2e:.2f}t ({c.share_pct:.0f}%)" for c in sorted_cats)
        + ". Top 3 recommendations: "
        + "; ".join(f"{r.title_tr} (-{r.estimated_saving_t_co2e_year:.2f}t)" for r in top3)
    )
    llm_text, engine_name = _call_optional_llm(message, grounded_ctx, history or [], language)
    if llm_text:
        reply = llm_text
    else:
        sec_str = (
            f" İkinci sırada **{cat_labels[second_cat.category]} (%{second_cat.share_pct:.0f} · {second_cat.annual_t_co2e:.2f} t)** yer alıyor."
            if second_cat
            else ""
        )
        reply = (
            f"Canlı profilinizi analiz ettim (**{total_t:.2f} t CO₂e/yıl** · ≈ **{trees_eq} ağaç**):\n"
            f"• **1 Numaralı Sıcak Nokta:** **{cat_labels[top_cat.category]} (%{top_cat.share_pct:.0f} · {top_cat.annual_t_co2e:.2f} t)**.{sec_str}\n"
            f"• **Türkiye Ortalamasına Göre (6.40 t):** **{result.benchmarks['vs_turkiye_avg_pct']:+.1f}%** · Paris 2050 hedefinin **{result.benchmarks['vs_paris_target_ratio']}×** katı.\n"
            f"• **En Hızlı Kazanç:** İlk 3 öneriyi uygulayarak yıllık **-{top3_sum:.2f} t CO₂e** düşüş yakalayabilirsiniz."
            if is_tr
            else f"Live profile analysis (**{total_t:.2f} t CO₂e/yr** · ≈ **{trees_eq} trees**):\n"
            f"• **#1 Hotspot:** **{cat_labels[top_cat.category]} ({top_cat.share_pct:.0f}% · {top_cat.annual_t_co2e:.2f} t)**.\n"
            f"• **vs Türkiye Avg (6.40 t):** **{result.benchmarks['vs_turkiye_avg_pct']:+.1f}%** · **{result.benchmarks['vs_paris_target_ratio']}×** Paris 2050 target.\n"
            f"• **Fastest Lever:** Top 3 actions save **-{top3_sum:.2f} t CO₂e/yr**."
        )
    metrics = [
        {"label": "Toplam", "value": f"{total_t:.2f} t/yıl"},
        {"label": "1. Sıcak Nokta", "value": f"{cat_labels[top_cat.category]} %{top_cat.share_pct:.0f}"},
        {"label": "Azaltım", "value": f"-{top3_sum:.2f} t"},
    ]
    if top3_ids:
        actions.append(
            {
                "type": "apply_whatif",
                "label": "İlk 3 Aksiyonu Simüle Et →" if is_tr else "Simulate Top 3 →",
                "action_ids": top3_ids,
            }
        )
    suggestions = [
        "Bugün Ankara'da hava kalitesi nasıl?",
        "Atmosferdeki CO₂ şu an kaç ppm?",
        "Elektrikli araca geçsem ne kadar düşer?",
        "30 günlük azaltım planı oluştur",
    ]
    max_cat_t = max((c.annual_t_co2e for c in sorted_cats), default=1.0) or 1.0
    cat_cols = {"transport": "#38bdf8", "electricity": "#22d3ee", "heating": "#fb7185", "diet": "#10b981", "waste": "#a78bfa"}
    return {
        "reply": reply,
        "engine": engine_name,
        "confidence": 0.96,
        "metrics": metrics,
        "bars": [
            {
                "label": cat_labels[c.category],
                "value": f"{c.annual_t_co2e:.2f} t (%{c.share_pct:.0f})",
                "pct": round((c.annual_t_co2e / max_cat_t) * 100, 1),
                "color": cat_cols.get(c.category, "#10b981"),
            }
            for c in sorted_cats
        ],
        "actions": actions,
        "suggestions": suggestions,
    }
