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
import re
from typing import Any

from ..core.config import settings
from ..engine.calculator import calculate_footprint
from ..engine.models import CalculationInput
from ..engine.recommendations import apply_what_if
from ..engine.registry import get_registry

logger = logging.getLogger(__name__)

# Reference Türkiye energy tariffs (2024/2025 EPDK & fuel averages) for TL savings estimates
TRY_PER_KWH = 2.59
TRY_PER_M3_GAS = 8.40
TRY_PER_KM_PETROL = 3.25  # ~7.5L/100km * 43.5 TL/L
TRY_PER_KM_EV = 0.45  # ~0.175 kWh/km * 2.59 TL/kWh

CITY_HINTS: dict[str, dict[str, Any]] = {
    "istanbul": {"key": "istanbul", "name": "İstanbul", "ng": 78, "kwh": 265},
    "ankara": {"key": "ankara", "name": "Ankara", "ng": 95, "kwh": 260},
    "izmir": {"key": "izmir", "name": "İzmir", "ng": 52, "kwh": 320},
    "antalya": {"key": "antalya", "name": "Antalya", "ng": 24, "kwh": 370},
    "bursa": {"key": "bursa", "name": "Bursa", "ng": 88, "kwh": 255},
    "konya": {"key": "konya", "name": "Konya", "ng": 108, "kwh": 240},
    "gaziantep": {"key": "gaziantep", "name": "Gaziantep", "ng": 82, "kwh": 295},
    "erzurum": {"key": "erzurum", "name": "Erzurum", "ng": 165, "kwh": 245},
}


def _norm(text: str) -> str:
    """Lowercase and fold Turkish diacritics for robust intent & entity matching."""
    table = str.maketrans("çğıöşüÇĞİÖŞÜİ", "cgiosucgiosui")
    return text.translate(table).lower().strip()


def _extract_profile_patch(message: str) -> dict[str, Any]:
    """Extract numeric lifestyle parameters from natural Turkish or English text."""
    norm = _norm(message)
    patch: dict[str, Any] = {}

    # Detect city mention
    for key, info in CITY_HINTS.items():
        if re.search(rf"\b{key}", norm):
            patch["city"] = info["key"]
            break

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
        "built into the KarbonTR graduation project (Istanbul Aydın University). "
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

    return None, "karbonai-grounded-engine"


def run_ai_copilot(
    message: str,
    calc_input: CalculationInput,
    history: list[dict[str, str]] | None = None,
    language: str = "tr",
) -> dict[str, Any]:
    """Execute grounded KarbonAI analysis, live simulations, profile extraction, and actions."""
    is_tr = language == "tr"
    norm = _norm(message)
    result = calculate_footprint(calc_input)
    reg = get_registry(result.registry_version)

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

    # 4. FINANCIAL (TL) + CARBON SAVINGS ESTIMATOR
    elif any(w in norm for w in ("tl", "para", "fatura", "maliyet", "ekonomi", "cost", "money", "saving")):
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

    # 5. EVÇED / AB-27 / UNCERTAINTY (RSS) / KVKK SCIENTIFIC Q&A
    elif any(w in norm for w in ("evced", "sebeke", "ab-27", "ab27", "grid", "ablasyon", "elektrik faktor")):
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

    elif any(w in norm for w in ("rss", "belirsizlik", "uncert", "quadrature", "ipcc", "kvkk", "gizlilik")):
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

    # 6. DEFAULT: DEEP LIVE PROFILE DIAGNOSTIC (AND OPTIONAL LLM ENHANCEMENT)
    else:
        grounded_ctx = (
            f"Annual total: {total_t:.2f} t CO2e/yr (RSS: {result.rss_low_annual_t_co2e:.2f}-{result.rss_high_annual_t_co2e:.2f} t), "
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
            "Elektrikli araca geçsem ne kadar düşer?",
            "30 günlük azaltım planı oluştur",
            "Yıllık TL tasarrufum ne olur?",
            "EVÇED vs AB-27 farkı nedir?",
        ]
        return {
            "reply": reply,
            "engine": engine_name,
            "metrics": metrics,
            "actions": actions,
            "suggestions": suggestions,
        }

    return {
        "reply": reply,
        "engine": "karbonai-grounded-engine",
        "metrics": metrics,
        "actions": actions,
        "suggestions": suggestions,
    }
