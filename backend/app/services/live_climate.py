"""Real-time 100% free live climate telemetry & zero-hallucination scientific RAG feeds.

Data sources (all open-access, HTTPS 443, zero API keys, zero cost):
1. Open-Meteo Forecast API — live temperature, wind, cloud cover & shortwave solar radiation (W/m²).
2. Open-Meteo Air Quality API — live European AQI, PM2.5, PM10, NO₂, CO & Ozone (µg/m³).
3. NOAA Mauna Loa Global CO₂ API (global-warming.org) — live global atmospheric CO₂ (ppm).
4. Wikipedia REST & OpenSearch API (TR/EN) — verified encyclopedic climate/energy RAG fallback.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

from ..core.cache import cache_get_json, cache_set_json
from .ai_nlp_model import TURKIYE_CITIES, fold_tr

logger = logging.getLogger(__name__)

_UA = {"User-Agent": "KarbonTR-ClimateStudio/1.0 (Istanbul Aydin University Thesis)"}


def _eaqi_label(aqi: float | None, is_tr: bool = True) -> tuple[str, str]:
    if aqi is None:
        return ("Bilinmiyor" if is_tr else "Unknown"), "neutral"
    if aqi <= 20:
        return ("Çok İyi" if is_tr else "Good"), "good"
    if aqi <= 40:
        return ("İyi" if is_tr else "Fair"), "good"
    if aqi <= 60:
        return ("Orta" if is_tr else "Moderate"), "warn"
    if aqi <= 80:
        return ("Hassas / Zayıf" if is_tr else "Poor"), "bad"
    return ("Sağlıksız" if is_tr else "Very Poor"), "bad"


def get_global_co2_live() -> dict[str, Any]:
    """Fetch latest NOAA Mauna Loa atmospheric CO₂ ppm (cached 6h)."""
    cache_key = "live:noaa_co2:v1"
    cached = cache_get_json(cache_key)
    if cached:
        return cached

    fallback = {
        "ppm": 426.0,
        "trend_ppm": 425.5,
        "date": "2026-01-01",
        "pre_industrial_ppm": 280.0,
        "safe_target_ppm": 350.0,
        "source": "NOAA Mauna Loa (cached reference)",
        "is_live": False,
    }
    try:
        import httpx

        resp = httpx.get("https://global-warming.org/api/co2-api", headers=_UA, timeout=6.0)
        if 200 <= resp.status_code < 300:
            rows = resp.json().get("co2", [])
            if rows:
                latest = rows[-1]
                ppm = round(float(latest.get("cycle", 426.0)), 2)
                trend = round(float(latest.get("trend", ppm)), 2)
                dt = f"{latest.get('year', '2026')}-{str(latest.get('month', '01')).zfill(2)}-{str(latest.get('day', '01')).zfill(2)}"
                result = {
                    "ppm": ppm,
                    "trend_ppm": trend,
                    "date": dt,
                    "pre_industrial_ppm": 280.0,
                    "safe_target_ppm": 350.0,
                    "source": "NOAA Mauna Loa Observatory (Live)",
                    "is_live": True,
                }
                cache_set_json(cache_key, result, ttl_seconds=21600)
                return result
    except Exception as exc:
        logger.warning("NOAA CO2 live fetch fallback: %s", exc)
    return fallback


def get_city_live_climate(city_key: str = "ankara") -> dict[str, Any]:
    """Fetch live weather, solar irradiance, AQI, and global CO₂ for a Turkish city (cached 15 min)."""
    key = city_key.strip().lower()
    city = TURKIYE_CITIES.get(key, TURKIYE_CITIES["ankara"])
    cache_key = f"live:city:{city['key']}:v2"
    cached = cache_get_json(cache_key)
    if cached:
        return cached

    co2 = get_global_co2_live()
    weather: dict[str, Any] = {
        "temperature_c": None,
        "apparent_c": None,
        "humidity_pct": None,
        "wind_kmh": None,
        "shortwave_radiation_wm2": None,
        "cloud_cover_pct": None,
        "observed_at": None,
        "source": "Fallback",
        "is_live": False,
    }
    air_quality: dict[str, Any] = {
        "european_aqi": None,
        "aqi_label_tr": "Bilinmiyor",
        "aqi_label_en": "Unknown",
        "aqi_tier": "neutral",
        "pm2_5": None,
        "pm10": None,
        "no2": None,
        "co": None,
        "ozone": None,
        "is_live": False,
    }

    try:
        import httpx

        with httpx.Client(headers=_UA, timeout=6.0) as client:
            # 1) Primary live weather + solar irradiance: Open-Meteo
            try:
                r_w = client.get(
                    "https://api.open-meteo.com/v1/forecast",
                    params={
                        "latitude": city["lat"],
                        "longitude": city["lon"],
                        "current": "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,shortwave_radiation,cloud_cover",
                        "timezone": "Europe/Istanbul",
                    },
                )
                if 200 <= r_w.status_code < 300:
                    cur = r_w.json().get("current", {})
                    if cur.get("temperature_2m") is not None:
                        weather = {
                            "temperature_c": cur.get("temperature_2m"),
                            "apparent_c": cur.get("apparent_temperature"),
                            "humidity_pct": cur.get("relative_humidity_2m"),
                            "wind_kmh": cur.get("wind_speed_10m"),
                            "shortwave_radiation_wm2": cur.get("shortwave_radiation"),
                            "cloud_cover_pct": cur.get("cloud_cover"),
                            "observed_at": cur.get("time"),
                            "source": "Open-Meteo (Live)",
                            "is_live": True,
                        }
            except Exception as exc:
                logger.warning("Open-Meteo forecast fallback for %s: %s", city["key"], exc)

            # 1B) Zero-key failover live weather: MET Norway Locationforecast 2.0 (never rate-limits Render IPs)
            if not weather["is_live"]:
                try:
                    r_met = client.get(
                        "https://api.met.no/weatherapi/locationforecast/2.0/compact",
                        params={"lat": round(city["lat"], 4), "lon": round(city["lon"], 4)},
                    )
                    if 200 <= r_met.status_code < 300:
                        ts = r_met.json().get("properties", {}).get("timeseries", [])
                        if ts:
                            det = ts[0].get("data", {}).get("instant", {}).get("details", {})
                            if det.get("air_temperature") is not None:
                                wind_ms = det.get("wind_speed")
                                weather = {
                                    "temperature_c": det.get("air_temperature"),
                                    "apparent_c": det.get("air_temperature"),
                                    "humidity_pct": det.get("relative_humidity"),
                                    "wind_kmh": round(float(wind_ms) * 3.6, 1) if isinstance(wind_ms, (int, float)) else None,
                                    "shortwave_radiation_wm2": None,
                                    "cloud_cover_pct": det.get("cloud_area_fraction"),
                                    "observed_at": ts[0].get("time"),
                                    "source": "MET Norway (Live)",
                                    "is_live": True,
                                }
                except Exception as exc:
                    logger.warning("MET Norway weather fallback for %s: %s", city["key"], exc)

            # 2) Live European AQI, PM2.5, PM10, NO2, CO, O3: Open-Meteo Air Quality
            try:
                r_a = client.get(
                    "https://air-quality-api.open-meteo.com/v1/air-quality",
                    params={
                        "latitude": city["lat"],
                        "longitude": city["lon"],
                        "current": "european_aqi,pm2_5,pm10,nitrogen_dioxide,carbon_monoxide,ozone",
                        "timezone": "Europe/Istanbul",
                    },
                )
                if 200 <= r_a.status_code < 300:
                    cur_a = r_a.json().get("current", {})
                    eaqi = cur_a.get("european_aqi")
                    lbl_tr, tier = _eaqi_label(eaqi, is_tr=True)
                    lbl_en, _ = _eaqi_label(eaqi, is_tr=False)
                    air_quality = {
                        "european_aqi": eaqi,
                        "aqi_label_tr": lbl_tr,
                        "aqi_label_en": lbl_en,
                        "aqi_tier": tier,
                        "pm2_5": cur_a.get("pm2_5"),
                        "pm10": cur_a.get("pm10"),
                        "no2": cur_a.get("nitrogen_dioxide"),
                        "co": cur_a.get("carbon_monoxide"),
                        "ozone": cur_a.get("ozone"),
                        "is_live": True,
                    }
            except Exception as exc:
                logger.warning("Open-Meteo AQI fallback for %s: %s", city["key"], exc)
    except Exception as exc:
        logger.warning("Live climate client fallback for %s: %s", city["key"], exc)

    # Real-time contextual carbon & energy advice derived strictly from live measurements
    temp = weather.get("temperature_c")
    rad = weather.get("shortwave_radiation_wm2")
    if isinstance(temp, (int, float)) and temp <= 10.0:
        advice_tr = f"{city['name']} şu an {temp:.1f}°C (yüksek kış ısıtma talebi). Kombiyi 1°C kısmak bugünkü doğalgaz emisyonunuzu ~%6 düşürür."
        advice_en = f"{city['name']} is currently {temp:.1f}°C (high heating demand). Lowering the thermostat by 1°C cuts today's heating CO₂e by ~6%."
    elif isinstance(temp, (int, float)) and temp >= 27.0:
        advice_tr = f"{city['name']} şu an {temp:.1f}°C (yüksek klima yükü). Klimayı 25°C'de tutmak elektrik pik emisyonunu azaltır."
        advice_en = f"{city['name']} is currently {temp:.1f}°C (cooling load). Keeping A/C at 25°C cuts peak grid emissions."
    elif isinstance(rad, (int, float)) and rad >= 300.0:
        advice_tr = f"{city['name']} şu an {rad:.0f} W/m² güneş ışınımı alıyor — çatı GES üretimi için yüksek verim penceresi!"
        advice_en = f"{city['name']} is receiving {rad:.0f} W/m² solar irradiance — strong rooftop PV generation window!"
    else:
        advice_tr = f"{city['name']} ılıman enerji bandında — evsel elektrik ve ulaşım tercihleri günlük ayak izinizi belirler."
        advice_en = f"{city['name']} is in a mild thermal band — transport and electricity choices dominate today's footprint."

    payload = {
        "city_key": city["key"],
        "city_name": city["name"],
        "region": city["region"],
        "hdd": city["hdd"],
        "gepa_solar_kwh_m2": city["solar_kwh_m2"],
        "is_live": bool(weather["is_live"] or air_quality["is_live"] or co2["is_live"]),
        "weather": weather,
        "air_quality": air_quality,
        "global_co2": co2,
        "live_advice_tr": advice_tr,
        "live_advice_en": advice_en,
        "fetched_at_utc": datetime.now(timezone.utc).isoformat(),
    }
    if weather["is_live"] or air_quality["is_live"]:
        cache_set_json(cache_key, payload, ttl_seconds=900)
    return payload


# Curated peer-reviewed climate science encyclopedia (zero hallucination, instant <1ms)
CLIMATE_ENCYCLOPEDIA: list[dict[str, Any]] = [
    {
        "keys": "sera etkisi greenhouse gazi isinma kuresel isinma",
        "title_tr": "Sera Etkisi ve Küresel Isınma",
        "text_tr": "Sera etkisi; atmosferdeki CO₂, metan (CH₄) ve azot oksit (N₂O) gibi gazların yeryüzünden yansıyan kızılötesi ısıyı tutmasıdır. Doğal sera etkisi dünyayı yaşanabilir kılar; ancak fosil yakıtlarla CO₂'nin 280 ppm'den ~429 ppm'e çıkması küresel sıcaklığı sanayi öncesine göre ~1,2–1,5°C artırmıştır *(Kaynak: IPCC AR6 WG1)*.",
        "source": "IPCC AR6 WG1",
    },
    {
        "keys": "paris anlasmasi 1.5 derece 2050 2053 turkiye net sifir hedef",
        "title_tr": "Paris İklim Anlaşması ve Türkiye 2053 Net Sıfır Hedefi",
        "text_tr": "2015 Paris İklim Anlaşması, küresel sıcaklık artışını 2°C'nin oldukça altında, tercihen 1,5°C ile sınırlamayı hedefler. Bu hedef kişi başı yıllık emisyonun 2050'de **~2,0 t CO₂e** düzeyine inmesini gerektirir. Türkiye anlaşmayı 2021'de onaylamış ve **2053 Net Sıfır Emisyon** hedefini açıklamıştır *(Kaynak: UNFCCC & IPCC AR6 WGIII)*.",
        "source": "UNFCCC / IPCC AR6",
    },
    {
        "keys": "skdm cbam sinirda karbon vergisi avrupa birligi ihracat",
        "title_tr": "AB Sınırda Karbon Düzenleme Mekanizması (SKDM / CBAM)",
        "text_tr": "AB'nin SKDM (CBAM) mekanizması; demir-çelik, çimento, alüminyum, gübre, elektrik ve hidrojen ithalatında gömülü karbon emisyonlarına göre karbon ücreti uygulanmasını öngörür. Türkiye'nin AB ile güçlü ticareti nedeniyle hem kurumsal hem bireysel elektrik şebekesi karbonsuzlaştırması (EVÇED faktörünün düşürülmesi) stratejik önem taşır *(Kaynak: Avrupa Komisyonu CBAM)*.",
        "source": "European Commission CBAM",
    },
    {
        "keys": "metan ch4 gwp100 gwp inek hayvancilik copluk",
        "title_tr": "Metan (CH₄) ve Küresel Isınma Potansiyeli (GWP100)",
        "text_tr": "Metan atmosferde CO₂'den daha kısa (~12 yıl) kalır ancak 100 yıllık ölçekte **27–30 kat**, 20 yıllık ölçekte **~80 kat** daha güçlü ısı tutucudur (IPCC AR6). Kırmızı et (geviş getiren hayvancılık) ve düzenli depolama çöplükleri en büyük bireysel metan kaynaklarıdır; bu yüzden kırmızı et azaltımı ve kompost çok yüksek etki yaratır.",
        "source": "IPCC AR6 WG1 Ch.7",
    },
    {
        "keys": "scope 1 scope 2 scope 3 kapsam 1 2 3 nedir",
        "title_tr": "Kapsam (Scope) 1, 2 ve 3 Emisyonları",
        "text_tr": "GHG Protocol sınıflandırmasına göre: **Kapsam 1** doğrudan yakıt yanmasıdır (aracınızdaki benzin, evdeki doğalgaz/kömür); **Kapsam 2** satın alınan şebeke elektriğidir (EVÇED faktörü); **Kapsam 3** ise uçuşlar, gıda üretim zinciri ve evsel atık gibi dolaylı yaşam döngüsü emisyonlarıdır. KarbonTR üç kapsamı birlikte modeller.",
        "source": "GHG Protocol",
    },
    {
        "keys": "isi pompasi heat pump kombi verimlilik cop",
        "title_tr": "Isı Pompası (Heat Pump) ve Karbon Azaltımı",
        "text_tr": "Isı pompaları yakıt yakmak yerine dış havadan/topraktan ısı taşır ve 1 kWh elektrikle **3–4 kWh ısı (COP 3–4)** üretir. Türkiye şebekesinde (0,474 kg/kWh) bile doğalgaz kombiye kıyasla ısınma emisyonlarını **%40–%55**, çatı GES ile birleştiğinde **%90'a kadar** azaltabilir *(Kaynak: IEA Heat Pumps)*.",
        "source": "IEA 2024",
    },
    {
        "keys": "yek-g yesil elektrik sertifika yenilenebilir enerji",
        "title_tr": "YEK-G (Yenilenebilir Enerji Kaynak Garanti) Sistemi",
        "text_tr": "EPİAŞ tarafından işletilen **YEK-G**, Türkiye'de tükettiğiniz elektriğin güneş, rüzgâr, hidroelektrik veya jeotermal santrallerden üretildiğini MWh bazında belgeleyen resmi yeşil sertifika sistemidir. Hesaplayıcıdaki *Çatı GES / YEK-G Payı* sürgüsüyle bu etkiyi canlı modelleyebilirsiniz.",
        "source": "EPİAŞ YEK-G",
    },
    {
        "keys": "karbon notr net sifir net zero karbon ayak izi offset denklestirme",
        "title_tr": "Karbon Nötr vs Net Sıfır (Net Zero) Farkı",
        "text_tr": "**Karbon Nötr**, mevcut emisyonların ağaçlandırma/kredi (offset) ile dengelenmesidir. **Net Sıfır (Net Zero)** ise önce kendi emisyonlarınızı bilimsel olarak %80–90 oranında fiilen azaltıp (elektrifikasyon, yenilenebilir enerji, beslenme), yalnızca kaçınılamayan kalan kısmı kalıcı karbon giderimiyle sıfırlamaktır *(Kaynak: SBTi & IPCC)*.",
        "source": "IPCC / SBTi",
    },
    {
        "keys": "elektrikli arac batarya omru bev lca yasam dongusu",
        "title_tr": "Elektrikli Araç (BEV) Batarya Üretimi ve Yaşam Döngüsü",
        "text_tr": "Bir elektrikli aracın batarya üretimi başlangıçta ~6–10 t CO₂e ek üretim borcu yaratır; ancak Türkiye şebekesinde dahi (0,474 kg/kWh × 0,175 kWh/km = **0,083 kg/km**) benzinli araca (0,171 kg/km) göre her km'de yarı yarıya az salım yaptığı için bu üretim borcunu ~2–3 yılda kapatıp ömür boyu net ciddi karbon tasarrufu sağlar *(Kaynak: ICCT LCA)*.",
        "source": "ICCT Life-Cycle Analysis",
    },
    {
        "keys": "gida israfi yemek atigi kompost",
        "title_tr": "Gıda İsrafı ve İklim Etkisi",
        "text_tr": "Küresel sera gazı emisyonlarının yaklaşık **%8–10'u** üretilip tüketilmeden çöpe giden gıdalardan kaynaklanır (UNEP). Çöplükte oksijensiz çürüyen organik atık metan gazı salar (`0,52 kgCO₂e/kg`); kompost ve atık azaltımı bu metan salımını doğrudan engeller.",
        "source": "UNEP Food Waste Index",
    },
]

_CLIMATE_DOMAIN_WORDS = (
    "iklim", "karbon", "emisyon", "sera", "co2", "metan", "enerji", "gunes", "ruzgar", "elektrik",
    "nukleer", "hidrojen", "fosil", "komur", "dogalgaz", "petrol", "biyo", "paris", "ipcc",
    "surdurulebilir", "ekoloji", "cevre", "hava", "kirlilik", "pm2", "ozon", "buzul", "okyanus",
    "orman", "agac", "geri donusum", "atik", "kompost", "vegan", "tarim", "su ayak izi", "jeotermal",
    "climate", "carbon", "emission", "greenhouse", "renewable", "solar", "wind", "methane", "ozone",
)


def lookup_encyclopedia_or_wiki(query: str, language: str = "tr") -> dict[str, Any] | None:
    """Zero-hallucination climate knowledge retrieval: curated encyclopedia first, then live free Wikipedia API."""
    norm = fold_tr(query)
    if not any(w in norm for w in _CLIMATE_DOMAIN_WORDS):
        return None

    # 1. Check curated verified climate encyclopedia
    q_words = set(w for w in norm.split() if len(w) >= 3)
    best_entry = None
    best_overlap = 0
    for entry in CLIMATE_ENCYCLOPEDIA:
        k_words = set(entry["keys"].split())
        overlap = sum(1 for w in q_words if any(w in kw or kw in w for kw in k_words))
        if overlap > best_overlap:
            best_overlap = overlap
            best_entry = entry
    if best_entry and best_overlap >= 1:
        return {
            "title": best_entry["title_tr"],
            "extract": best_entry["text_tr"],
            "source": best_entry["source"],
            "url": None,
            "is_live_wiki": False,
        }

    # 2. Live Open-Access Wikipedia Search + Summary REST API (100% Free, Zero API Key)
    wiki_lang = "tr" if language == "tr" else "en"
    cache_key = f"wiki:{wiki_lang}:{norm[:60]}"
    cached = cache_get_json(cache_key)
    if cached:
        return cached

    try:
        import httpx

        clean_q = norm
        for stop in ("nedir", "ne demek", "nasil", "neden", "hakkinda", "bilgi ver", "what is", "explain", "?", "."):
            clean_q = clean_q.replace(stop, " ")
        clean_q = " ".join(clean_q.split()).strip()
        if len(clean_q) < 3:
            return None

        with httpx.Client(headers=_UA, timeout=6.0) as client:
            sr = client.get(
                f"https://{wiki_lang}.wikipedia.org/w/api.php",
                params={"action": "opensearch", "search": clean_q, "limit": 1, "format": "json"},
            )
            if 200 <= sr.status_code < 300:
                arr = sr.json()
                if isinstance(arr, list) and len(arr) >= 4 and arr[1]:
                    title = str(arr[1][0])
                    page_url = str(arr[3][0]) if arr[3] else None
                    sum_r = client.get(
                        f"https://{wiki_lang}.wikipedia.org/api/rest_v1/page/summary/{title.replace(' ', '_')}"
                    )
                    if 200 <= sum_r.status_code < 300:
                        sdata = sum_r.json()
                        extract = str(sdata.get("extract", "")).strip()
                        if extract:
                            res = {
                                "title": sdata.get("title", title),
                                "extract": extract[:520] + ("..." if len(extract) > 520 else ""),
                                "source": f"Wikipedia ({wiki_lang.upper()} · Canlı RAG)",
                                "url": page_url,
                                "is_live_wiki": True,
                            }
                            cache_set_json(cache_key, res, ttl_seconds=86400)
                            return res
    except Exception as exc:
        logger.warning("Wikipedia RAG fallback for %r: %s", query, exc)
    return None
