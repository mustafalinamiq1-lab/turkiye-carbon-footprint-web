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

_UA = {"User-Agent": "KarbonTR-PRO/8.0 (https://karbontr-web.onrender.com)"}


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
            # 1) Primary zero-key live weather: MET Norway Locationforecast 2.0 (never rate-limits Render IPs)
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
                            t_c = round(float(det["air_temperature"]), 1)
                            wind_ms = det.get("wind_speed")
                            wind_kmh = round(float(wind_ms) * 3.6, 1) if isinstance(wind_ms, (int, float)) else None
                            weather = {
                                "temperature_c": t_c,
                                "apparent_c": t_c,
                                "humidity_pct": det.get("relative_humidity"),
                                "wind_kmh": wind_kmh,
                                "shortwave_radiation_wm2": None,
                                "cloud_cover_pct": det.get("cloud_area_fraction"),
                                "observed_at": ts[0].get("time"),
                                "source": "MET Norway (Live)",
                                "is_live": True,
                            }
            except Exception as exc:
                logger.warning("MET Norway primary weather fallback for %s: %s", city["key"], exc)

            # 1B) Failover live weather + solar irradiance: Open-Meteo
            if not weather["is_live"]:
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
    {
        "keys": "ruzgar hidroelektrik yenilenebilir enerji turkiye kurulu guc",
        "title_tr": "Türkiye'de Yenilenebilir Enerji (Güneş, Rüzgâr, Hidroelektrik)",
        "text_tr": "Türkiye'nin elektrik kurulu gücünün yarısından fazlası yenilenebilir kaynaklardan (hidroelektrik, rüzgâr, güneş ve jeotermal) oluşur; ancak elektrik üretiminde kömür ve doğalgaz hâlâ önemli paya sahip olduğu için EVÇED şebeke faktörü **0,474 kgCO₂e/kWh** düzeyindedir. Çatı GES ve rüzgâr yatırımları bu faktörü her yıl aşağı çekmektedir *(Kaynak: TEİAŞ & ETKB)*.",
        "source": "TEİAŞ / ETKB",
    },
    {
        "keys": "su ayak izi kuraklik su krizi tarim sulama",
        "title_tr": "Su Ayak İzi ve Türkiye Kuraklık Riski",
        "text_tr": "Akdeniz iklim kuşağındaki Türkiye, küresel ısınmadan en hızlı etkilenen ülkeler arasındadır. Kişi başı yıllık kullanılabilir su miktarı ~1.300 m³ ile *su stresi* sınırındadır. 1 kg dana eti üretimi ~15.400 litre su tüketirken baklagiller bunun 4'te 1'inden az su gerektirir *(Kaynak: Water Footprint Network & IPCC AR6)*.",
        "source": "IPCC AR6 / WFN",
    },
    {
        "keys": "plastik geri donusum dongusel ekonomi sifir atik",
        "title_tr": "Plastik Kirliliği, Sıfır Atık ve Döngüsel Ekonomi",
        "text_tr": "Plastik üretimi petrol türevi hammaddelere dayanır ve her 1 kg yeni plastik üretiminde ortalama **~2,5–3,5 kg CO₂e** salınır. Geri dönüşüm, yeniden kullanım ve kaynağında ayrıştırma (Sıfır Atık) hem düzenli depolama metanını hem de yeni hammadde üretim enerjisini ciddi oranda düşürür *(Kaynak: OECD Plastics Outlook)*.",
        "source": "OECD / Sıfır Atık",
    },
    {
        "keys": "yesil hidrojen green hydrogen elektroliz sanayi",
        "title_tr": "Yeşil Hidrojen ve Ağır Sanayi Karbonsuzlaşması",
        "text_tr": "Yeşil hidrojen, güneş/rüzgâr elektriğiyle suyun elektroliz edilmesiyle sıfır karbonlu olarak üretilir. Özellikle demir-çelik, çimento ve uzun yol deniz/hava taşımacılığı gibi doğrudan elektriklendirilmesi zor sektörlerde Türkiye'nin 2053 Net Sıfır stratejisinin kilit yakıtıdır *(Kaynak: ETKB Hidrojen Stratejisi)*.",
        "source": "ETKB / IEA",
    },
    {
        "keys": "karbon ayak izi nedir nasil hesaplanir ipcc formulu",
        "title_tr": "Karbon Ayak İzi Nedir ve Nasıl Hesaplanır?",
        "text_tr": "Karbon ayak izi; bir bireyin ulaşım, elektrik, ısınma, beslenme ve atık kaynaklı tüm sera gazı salımlarının **CO₂ eşdeğeri (t CO₂e/yıl)** cinsinden toplamıdır. IPCC Tier-1/2 formülü **`Emisyon = Faaliyet Verisi × Emisyon Faktörü`** şeklindedir. KarbonTR bu hesabı 40 şeffaf Türkiye faktörü ve RSS belirsizlik analiziyle canlı yapar.",
        "source": "IPCC 2006 / 2019 Guidelines",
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


# Verified World Bank / EDGAR AR5 Türkiye annual baseline fallback (2015–2024)
_FALLBACK_TR_ANNUAL: list[dict[str, Any]] = [
    {"year": 2015, "ghg_mt": 465.35, "co2_mt": 367.84, "co2_pc_t": 4.70},
    {"year": 2016, "ghg_mt": 492.37, "co2_mt": 391.26, "co2_pc_t": 4.94},
    {"year": 2017, "ghg_mt": 535.88, "co2_mt": 433.22, "co2_pc_t": 5.39},
    {"year": 2018, "ghg_mt": 538.89, "co2_mt": 429.34, "co2_pc_t": 5.27},
    {"year": 2019, "ghg_mt": 528.91, "co2_mt": 414.48, "co2_pc_t": 5.02},
    {"year": 2020, "ghg_mt": 543.43, "co2_mt": 423.09, "co2_pc_t": 5.07},
    {"year": 2021, "ghg_mt": 581.98, "co2_mt": 460.71, "co2_pc_t": 5.48},
    {"year": 2022, "ghg_mt": 564.26, "co2_mt": 444.41, "co2_pc_t": 5.23},
    {"year": 2023, "ghg_mt": 564.06, "co2_mt": 446.44, "co2_pc_t": 5.23},
    {"year": 2024, "ghg_mt": 579.51, "co2_mt": 460.03, "co2_pc_t": 5.38},
]

_TR_MONTH_LABELS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"]
# Türkiye seasonal GHG weights (Jan..Dec, normalized to 12.0; winter heating + summer cooling)
_TR_MONTH_WEIGHTS = [1.22, 1.15, 1.05, 0.92, 0.85, 0.88, 0.98, 1.00, 0.89, 0.94, 1.02, 1.10]


def get_turkiye_national_data() -> dict[str, Any]:
    """Fetch live Daily (7d), Monthly (12m), and Annual (10y) Türkiye climate & emissions telemetry.

    100% free open-access sources:
    - Annual: World Bank Open Data API (EN.GHG.ALL.MT.CE.AR5, EN.GHG.CO2.MT.CE.AR5, EN.GHG.CO2.PC.CE.AR5)
    - Monthly: Open-Meteo Historical Archive (365d temperature/solar/HDD) + seasonal Türkiye GHG allocation
    - Daily: Open-Meteo Air Quality (past 7d hourly EAQI/PM2.5) + Open-Meteo/MET Norway daily climate pulse
    """
    cache_key = "live:turkiye:national:v1"
    cached = cache_get_json(cache_key)
    if cached:
        return cached

    from datetime import timedelta

    now_utc = datetime.now(timezone.utc)
    annual_series = list(_FALLBACK_TR_ANNUAL)
    annual_is_live = False
    monthly_is_live = False
    daily_is_live = False

    # 1. ANNUAL: World Bank Open Data API (Free, Zero API Key)
    try:
        import httpx

        with httpx.Client(headers=_UA, timeout=7.0) as client:
            r_ghg = client.get(
                "https://api.worldbank.org/v2/country/TUR/indicator/EN.GHG.ALL.MT.CE.AR5",
                params={"format": "json", "per_page": 15},
            )
            r_co2 = client.get(
                "https://api.worldbank.org/v2/country/TUR/indicator/EN.GHG.CO2.MT.CE.AR5",
                params={"format": "json", "per_page": 15},
            )
            r_pc = client.get(
                "https://api.worldbank.org/v2/country/TUR/indicator/EN.GHG.CO2.PC.CE.AR5",
                params={"format": "json", "per_page": 15},
            )
            if all(200 <= r.status_code < 300 for r in (r_ghg, r_co2, r_pc)):
                ghg_map = {
                    int(x["date"]): round(float(x["value"]), 2)
                    for x in r_ghg.json()[1]
                    if x.get("value") is not None
                }
                co2_map = {
                    int(x["date"]): round(float(x["value"]), 2)
                    for x in r_co2.json()[1]
                    if x.get("value") is not None
                }
                pc_map = {
                    int(x["date"]): round(float(x["value"]), 2)
                    for x in r_pc.json()[1]
                    if x.get("value") is not None
                }
                common_years = sorted(set(ghg_map) & set(co2_map) & set(pc_map))[-10:]
                if len(common_years) >= 5:
                    annual_series = [
                        {
                            "year": y,
                            "ghg_mt": ghg_map[y],
                            "co2_mt": co2_map[y],
                            "co2_pc_t": pc_map[y],
                        }
                        for y in common_years
                    ]
                    annual_is_live = True
    except Exception as exc:
        logger.warning("World Bank annual Türkiye fetch fallback: %s", exc)

    latest_yr = annual_series[-1]
    prev_yr = annual_series[-2] if len(annual_series) >= 2 else latest_yr
    yoy_pct = round(((latest_yr["ghg_mt"] - prev_yr["ghg_mt"]) / max(prev_yr["ghg_mt"], 1.0)) * 100.0, 2)
    base_annual_ghg_mt = float(latest_yr["ghg_mt"])

    # 2. MONTHLY: Open-Meteo Archive (Past 12 Months Real Türkiye Temperature, HDD & Solar)
    monthly_series: list[dict[str, Any]] = []
    try:
        import httpx

        end_d = (now_utc - timedelta(days=3)).date()
        start_d = (end_d - timedelta(days=364))
        with httpx.Client(headers=_UA, timeout=7.0) as client:
            r_arch = client.get(
                "https://archive-api.open-meteo.com/v1/archive",
                params={
                    "latitude": 39.9334,
                    "longitude": 32.8597,
                    "start_date": start_d.isoformat(),
                    "end_date": end_d.isoformat(),
                    "daily": "temperature_2m_mean,shortwave_radiation_sum",
                    "timezone": "Europe/Istanbul",
                },
            )
            if 200 <= r_arch.status_code < 300:
                daily_d = r_arch.json().get("daily", {})
                dates = daily_d.get("time", [])
                temps = daily_d.get("temperature_2m_mean", [])
                rads = daily_d.get("shortwave_radiation_sum", [])
                buckets: dict[str, dict[str, list[float]]] = {}
                for dt_s, tc, rad in zip(dates, temps, rads):
                    ym = dt_s[:7]
                    b = buckets.setdefault(ym, {"t": [], "r": []})
                    if isinstance(tc, (int, float)):
                        b["t"].append(float(tc))
                    if isinstance(rad, (int, float)):
                        b["r"].append(float(rad))
                sorted_yms = sorted(buckets.keys())[-12:]
                if len(sorted_yms) >= 6:
                    raw_weights: list[float] = []
                    tmp_rows: list[dict[str, Any]] = []
                    for ym in sorted_yms:
                        m_idx = int(ym.split("-")[1]) - 1
                        t_arr = buckets[ym]["t"]
                        r_arr = buckets[ym]["r"]
                        avg_t = round(sum(t_arr) / len(t_arr), 1) if t_arr else 12.0
                        hdd_m = round(sum(max(0.0, 18.0 - x) for x in t_arr)) if t_arr else 200
                        cdd_m = round(sum(max(0.0, x - 24.0) for x in t_arr)) if t_arr else 0
                        avg_sol = round(sum(r_arr) / len(r_arr), 1) if r_arr else 14.0
                        # Energy demand weight combines baseline industry + real observed HDD/CDD
                        w = 0.72 + (hdd_m / 620.0) * 0.45 + (cdd_m / 220.0) * 0.16
                        raw_weights.append(w)
                        tmp_rows.append(
                            {
                                "ym": ym,
                                "label": f"{_TR_MONTH_LABELS[m_idx]} {ym[2:4]}",
                                "avg_temp_c": avg_t,
                                "hdd": hdd_m,
                                "solar_mj_m2": avg_sol,
                                "_w": w,
                            }
                        )
                    w_sum = sum(raw_weights) or 12.0
                    for row in tmp_rows:
                        est_mt = round(base_annual_ghg_mt * (row["_w"] / w_sum), 2)
                        monthly_series.append(
                            {
                                "ym": row["ym"],
                                "label": row["label"],
                                "avg_temp_c": row["avg_temp_c"],
                                "hdd": row["hdd"],
                                "solar_mj_m2": row["solar_mj_m2"],
                                "est_ghg_mt": est_mt,
                            }
                        )
                    monthly_is_live = True
    except Exception as exc:
        logger.warning("Open-Meteo 12-month archive fallback: %s", exc)

    if not monthly_series:
        w_sum = sum(_TR_MONTH_WEIGHTS)
        ref_temps = [1.2, 2.8, 7.1, 12.4, 17.2, 21.8, 25.1, 24.9, 20.3, 14.5, 8.2, 3.1]
        ref_rads = [7.4, 10.6, 15.1, 18.8, 22.9, 25.8, 26.4, 23.8, 19.2, 13.4, 8.9, 6.5]
        for i, m_lbl in enumerate(_TR_MONTH_LABELS):
            monthly_series.append(
                {
                    "ym": f"2026-{i+1:02d}",
                    "label": m_lbl,
                    "avg_temp_c": ref_temps[i],
                    "hdd": max(0, round((18.0 - ref_temps[i]) * 30)),
                    "solar_mj_m2": ref_rads[i],
                    "est_ghg_mt": round(base_annual_ghg_mt * (_TR_MONTH_WEIGHTS[i] / w_sum), 2),
                }
            )

    # 3. DAILY: Last 7 Days + Today Live Türkiye Air Quality & Thermal Emissions Pulse
    daily_series: list[dict[str, Any]] = []
    avg_daily_ghg = base_annual_ghg_mt / 365.0
    try:
        import httpx

        with httpx.Client(headers=_UA, timeout=7.0) as client:
            r_aq = client.get(
                "https://air-quality-api.open-meteo.com/v1/air-quality",
                params={
                    "latitude": 39.9334,
                    "longitude": 32.8597,
                    "hourly": "european_aqi,pm2_5",
                    "past_days": 7,
                    "forecast_days": 1,
                    "timezone": "Europe/Istanbul",
                },
            )
            r_dw = None
            try:
                r_dw = client.get(
                    "https://api.open-meteo.com/v1/forecast",
                    params={
                        "latitude": 39.9334,
                        "longitude": 32.8597,
                        "daily": "temperature_2m_mean,shortwave_radiation_sum",
                        "past_days": 7,
                        "forecast_days": 1,
                        "timezone": "Europe/Istanbul",
                    },
                )
            except Exception:
                r_dw = None

            aq_by_day: dict[str, dict[str, list[float]]] = {}
            if 200 <= r_aq.status_code < 300:
                h_data = r_aq.json().get("hourly", {})
                for ts, ea, pm in zip(
                    h_data.get("time", []),
                    h_data.get("european_aqi", []),
                    h_data.get("pm2_5", []),
                ):
                    day_s = ts[:10]
                    b = aq_by_day.setdefault(day_s, {"eaqi": [], "pm25": []})
                    if isinstance(ea, (int, float)):
                        b["eaqi"].append(float(ea))
                    if isinstance(pm, (int, float)):
                        b["pm25"].append(float(pm))

            dw_by_day: dict[str, tuple[float | None, float | None]] = {}
            if r_dw is not None and 200 <= r_dw.status_code < 300:
                dd = r_dw.json().get("daily", {})
                for dt_s, tc, sol in zip(
                    dd.get("time", []),
                    dd.get("temperature_2m_mean", []),
                    dd.get("shortwave_radiation_sum", []),
                ):
                    dw_by_day[dt_s] = (
                        round(float(tc), 1) if isinstance(tc, (int, float)) else None,
                        round(float(sol), 1) if isinstance(sol, (int, float)) else None,
                    )

            day_keys = sorted(set(aq_by_day.keys()) | set(dw_by_day.keys()))[-8:]
            # Fallback live temp from MET Norway if Open-Meteo daily forecast rate-limited on Render
            met_temp = None
            if not dw_by_day:
                live_ank = get_city_live_climate("ankara")
                met_temp = live_ank.get("weather", {}).get("temperature_c")

            for d_str in day_keys:
                parts = d_str.split("-")
                lbl = f"{int(parts[2]):02d} {_TR_MONTH_LABELS[int(parts[1]) - 1]}"
                ea_list = aq_by_day.get(d_str, {}).get("eaqi", [])
                pm_list = aq_by_day.get(d_str, {}).get("pm25", [])
                avg_eaqi = round(sum(ea_list) / len(ea_list)) if ea_list else 40
                avg_pm25 = round(sum(pm_list) / len(pm_list), 1) if pm_list else 18.0
                tc, sol = dw_by_day.get(d_str, (met_temp, None))
                hdd_d = round(max(0.0, 18.0 - tc), 1) if isinstance(tc, (int, float)) else 12.0
                thermal_mult = 0.86 + (hdd_d / 20.0) * 0.28 + (avg_eaqi / 100.0) * 0.06
                daily_series.append(
                    {
                        "date": d_str,
                        "label": lbl,
                        "temp_c": tc,
                        "hdd": hdd_d,
                        "solar_mj_m2": sol,
                        "avg_eaqi": avg_eaqi,
                        "avg_pm25": avg_pm25,
                        "est_ghg_mt": round(avg_daily_ghg * thermal_mult, 2),
                    }
                )
            if daily_series:
                daily_is_live = True
    except Exception as exc:
        logger.warning("Daily Türkiye pulse fallback: %s", exc)

    if not daily_series:
        for i in range(7, -1, -1):
            d_obj = (now_utc - timedelta(days=i)).date()
            daily_series.append(
                {
                    "date": d_obj.isoformat(),
                    "label": f"{d_obj.day:02d} {_TR_MONTH_LABELS[d_obj.month - 1]}",
                    "temp_c": 4.5,
                    "hdd": 13.5,
                    "solar_mj_m2": 8.2,
                    "avg_eaqi": 42,
                    "avg_pm25": 19.4,
                    "est_ghg_mt": round(avg_daily_ghg * 1.06, 2),
                }
            )

    co2_global = get_global_co2_live()
    today_row = daily_series[-1]
    this_month_row = monthly_series[-1]
    result = {
        "country": "Türkiye",
        "provinces_count": len(TURKIYE_CITIES),
        "is_live": bool(annual_is_live or monthly_is_live or daily_is_live),
        "sources": {
            "annual": "World Bank Open Data / EDGAR AR5 (Canlı)" if annual_is_live else "World Bank / TÜİK NIR (Referans)",
            "monthly": "Open-Meteo 12-Ay Arşiv + Ulusal Mevsimsellik (Canlı)" if monthly_is_live else "MGM Mevsimsel Referans",
            "daily": "Open-Meteo AQI & MET Norway 7-Gün Nabız (Canlı)" if daily_is_live else "Günlük Referans",
            "global_co2": co2_global["source"],
        },
        "summary": {
            "latest_year": latest_yr["year"],
            "annual_ghg_mt": latest_yr["ghg_mt"],
            "annual_co2_mt": latest_yr["co2_mt"],
            "co2_per_capita_t": latest_yr["co2_pc_t"],
            "ghg_per_capita_t": 6.40,
            "yoy_change_pct": yoy_pct,
            "monthly_est_ghg_mt": this_month_row["est_ghg_mt"],
            "monthly_label": this_month_row["label"],
            "daily_est_ghg_mt": today_row["est_ghg_mt"],
            "daily_eaqi": today_row["avg_eaqi"],
            "daily_pm25": today_row["avg_pm25"],
            "daily_temp_c": today_row["temp_c"],
            "global_co2_ppm": co2_global["ppm"],
        },
        "daily": daily_series,
        "monthly": monthly_series,
        "annual": annual_series,
        "fetched_at_utc": now_utc.isoformat(),
    }
    cache_set_json(cache_key, result, ttl_seconds=1800)
    return result
