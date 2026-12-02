"""Real-time GPS District Weather, Air Quality, Cleanest-Air Walking Spot Finder & Daily Quality Report.

100% free (0 TL) open-data stack:
- Open-Meteo Weather + Multi-Point Air Quality (EAQI, PM2.5, PM10, NO2, O3, UV)
- BigDataCloud / OpenStreetMap Nominatim Reverse Geocoding (exact Türkiye ilçe / mahalle)
- OpenStreetMap Overpass Nearby Parks, Coasts & Walking Trails (with curated Türkiye fallback)
- Lightweight WidgetKit / Android AppWidget summary endpoint
"""

from __future__ import annotations

import math
import time
from datetime import datetime, timezone
from typing import Any

import httpx
from app.services.turkiye_provinces import TURKIYE_PROVINCES, TURKIYE_PROVINCES_LIST

_CACHE: dict[str, tuple[float, Any]] = {}
_CACHE_TTL_SEC = 600.0  # 10 minutes per rounded GPS grid cell

# 50+ major Türkiye districts (ilçe) for instant manual selection when GPS is off
TURKIYE_DISTRICTS: list[dict[str, Any]] = [
    {"id": "istanbul-kadikoy", "district": "Kadıköy", "province": "İstanbul", "lat": 40.9909, "lon": 29.0293},
    {"id": "istanbul-besiktas", "district": "Beşiktaş", "province": "İstanbul", "lat": 41.0422, "lon": 29.0067},
    {"id": "istanbul-uskudar", "district": "Üsküdar", "province": "İstanbul", "lat": 41.0234, "lon": 29.0152},
    {"id": "istanbul-bakirkoy", "district": "Bakırköy", "province": "İstanbul", "lat": 40.9808, "lon": 28.8772},
    {"id": "istanbul-sariyer", "district": "Sarıyer", "province": "İstanbul", "lat": 41.1669, "lon": 29.0572},
    {"id": "istanbul-sisli", "district": "Şişli", "province": "İstanbul", "lat": 41.0602, "lon": 28.9877},
    {"id": "istanbul-beyoglu", "district": "Beyoğlu", "province": "İstanbul", "lat": 41.0369, "lon": 28.9775},
    {"id": "istanbul-fatih", "district": "Fatih", "province": "İstanbul", "lat": 41.0186, "lon": 28.9398},
    {"id": "istanbul-atasehir", "district": "Ataşehir", "province": "İstanbul", "lat": 40.9923, "lon": 29.1244},
    {"id": "istanbul-maltepe", "district": "Maltepe", "province": "İstanbul", "lat": 40.9339, "lon": 29.1310},
    {"id": "istanbul-kartal", "district": "Kartal", "province": "İstanbul", "lat": 40.8998, "lon": 29.1936},
    {"id": "istanbul-pendik", "district": "Pendik", "province": "İstanbul", "lat": 40.8794, "lon": 29.2581},
    {"id": "istanbul-beylikduzu", "district": "Beylikdüzü", "province": "İstanbul", "lat": 41.0011, "lon": 28.6419},
    {"id": "istanbul-basaksehir", "district": "Başakşehir", "province": "İstanbul", "lat": 41.0937, "lon": 28.8020},
    {"id": "ankara-cankaya", "district": "Çankaya", "province": "Ankara", "lat": 39.9042, "lon": 32.8617},
    {"id": "ankara-yenimahalle", "district": "Yenimahalle", "province": "Ankara", "lat": 39.9647, "lon": 32.8153},
    {"id": "ankara-kecioren", "district": "Keçiören", "province": "Ankara", "lat": 39.9889, "lon": 32.8658},
    {"id": "ankara-etimesgut", "district": "Etimesgut", "province": "Ankara", "lat": 39.9562, "lon": 32.6812},
    {"id": "ankara-golbasi", "district": "Gölbaşı", "province": "Ankara", "lat": 39.7916, "lon": 32.8047},
    {"id": "ankara-mamak", "district": "Mamak", "province": "Ankara", "lat": 39.9261, "lon": 32.9178},
    {"id": "izmir-konak", "district": "Konak", "province": "İzmir", "lat": 38.4192, "lon": 27.1287},
    {"id": "izmir-karsiyaka", "district": "Karşıyaka", "province": "İzmir", "lat": 38.4602, "lon": 27.1100},
    {"id": "izmir-bornova", "district": "Bornova", "province": "İzmir", "lat": 38.4622, "lon": 27.2165},
    {"id": "izmir-buca", "district": "Buca", "province": "İzmir", "lat": 38.3853, "lon": 27.1753},
    {"id": "izmir-urla", "district": "Urla", "province": "İzmir", "lat": 38.3229, "lon": 26.7640},
    {"id": "izmir-cesme", "district": "Çeşme", "province": "İzmir", "lat": 38.3236, "lon": 26.3028},
    {"id": "antalya-konyaalti", "district": "Konyaaltı", "province": "Antalya", "lat": 36.8686, "lon": 30.6373},
    {"id": "antalya-muratpasa", "district": "Muratpaşa", "province": "Antalya", "lat": 36.8841, "lon": 30.7056},
    {"id": "antalya-alanya", "district": "Alanya", "province": "Antalya", "lat": 36.5444, "lon": 31.9954},
    {"id": "bursa-nilufer", "district": "Nilüfer", "province": "Bursa", "lat": 40.2116, "lon": 28.9437},
    {"id": "bursa-osmangazi", "district": "Osmangazi", "province": "Bursa", "lat": 40.1885, "lon": 29.0610},
    {"id": "adana-cukurova", "district": "Çukurova", "province": "Adana", "lat": 37.0544, "lon": 35.2804},
    {"id": "adana-seyhan", "district": "Seyhan", "province": "Adana", "lat": 36.9914, "lon": 35.3308},
    {"id": "eskisehir-odunpazari", "district": "Odunpazarı", "province": "Eskişehir", "lat": 39.7667, "lon": 30.5256},
    {"id": "eskisehir-tepebasi", "district": "Tepebaşı", "province": "Eskişehir", "lat": 39.7843, "lon": 30.5011},
    {"id": "konya-selcuklu", "district": "Selçuklu", "province": "Konya", "lat": 37.9261, "lon": 32.4922},
    {"id": "gaziantep-sahinbey", "district": "Şahinbey", "province": "Gaziantep", "lat": 37.0594, "lon": 37.3825},
    {"id": "kayseri-melikgazi", "district": "Melikgazi", "province": "Kayseri", "lat": 38.7312, "lon": 35.4787},
    {"id": "trabzon-ortahisar", "district": "Ortahisar", "province": "Trabzon", "lat": 41.0027, "lon": 39.7168},
    {"id": "samsun-atakum", "district": "Atakum", "province": "Samsun", "lat": 41.3340, "lon": 36.2712},
    {"id": "kocaeli-izmit", "district": "İzmit", "province": "Kocaeli", "lat": 40.7654, "lon": 29.9408},
    {"id": "mugla-bodrum", "district": "Bodrum", "province": "Muğla", "lat": 37.0344, "lon": 27.4305},
    {"id": "mugla-fethiye", "district": "Fethiye", "province": "Muğla", "lat": 36.6220, "lon": 29.1164},
    {"id": "mersin-yenisehir", "district": "Yenişehir", "province": "Mersin", "lat": 36.7834, "lon": 34.5775},
    {"id": "diyarbakir-kayapinar", "district": "Kayapınar", "province": "Diyarbakır", "lat": 37.9436, "lon": 40.1740},
    {"id": "erzurum-yakutiye", "district": "Yakutiye", "province": "Erzurum", "lat": 39.9086, "lon": 41.2769},
    {"id": "mardin-artuklu", "district": "Artuklu", "province": "Mardin", "lat": 37.3212, "lon": 40.7245},
    {"id": "van-ipekyolu", "district": "İpekyolu", "province": "Van", "lat": 38.4942, "lon": 43.3800},
]

# Curated fallback parks for major provinces when Overpass is rate-limited
CURATED_PARKS: dict[str, list[tuple[str, str, float, float]]] = {
    "İstanbul": [
        ("Caddebostan Sahil Yürüyüş Parkuru", "Sahil Parkı", 40.9636, 29.0637),
        ("Moda Sahili & Yoğurtçu Parkı", "Sahil Parkı", 40.9803, 29.0253),
        ("Yıldız Parkı Korusu", "Kent Ormanı", 41.0488, 29.0156),
        ("Maçka Demokrasi Parkı", "Yeşil Park", 41.0445, 28.9942),
        ("Belgrad Ormanı Neşet Suyu Parkuru", "Orman", 41.1811, 28.9838),
        ("Emirgan Korusu", "Koru & Park", 41.1088, 29.0528),
        ("Florya Atatürk Ormanı", "Kent Ormanı", 40.9746, 28.7897),
        ("Maltepe Orhangazi Şehir Parkı", "Sahil Parkı", 40.9163, 29.1249),
    ],
    "Ankara": [
        ("Eymir Gölü Yürüyüş Parkuru", "Göl & Orman", 39.8261, 32.8295),
        ("Seğmenler Parkı", "Yeşil Park", 39.8986, 32.8639),
        ("Kuğulu Park & Tunalı Hattı", "Kent Parkı", 39.9022, 32.8603),
        ("Atatürk Orman Çiftliği Parkuru", "Orman Alanı", 39.9428, 32.8012),
        ("Mogan Gölü Sahil Parkı", "Göl Parkı", 39.7764, 32.7945),
        ("Dikmen Vadisi Yürüyüş Yolu", "Vadi Parkı", 39.8907, 32.8482),
    ],
    "İzmir": [
        ("Kordon Boyu Sahil Parkuru", "Sahil Parkı", 38.4316, 27.1376),
        ("Bostanlı Sahil & Rekreasyon Alanı", "Sahil Parkı", 38.4552, 27.0942),
        ("Kültürpark Yürüyüş Çemberi", "Kent Parkı", 38.4279, 27.1436),
        ("İnciraltı Kent Ormanı", "Kent Ormanı", 38.4095, 27.0642),
        ("Aşık Veysel Rekreasyon Alanı", "Yeşil Park", 38.4547, 27.2098),
    ],
    "Antalya": [
        ("Konyaaltı Sahil Yaşam Parkı", "Sahil Parkı", 36.8664, 30.6428),
        ("Karaalioğlu Parkı", "Falez Parkı", 36.8802, 30.7039),
        ("Düden Park Falez Yürüyüş Yolu", "Sahil Parkı", 36.8516, 30.7824),
        ("Atatürk Kültür Parkı", "Kent Parkı", 36.8794, 30.6745),
    ],
    "Bursa": [
        ("Hüdavendigar Kent Parkı", "Kent Parkı", 40.2072, 28.9977),
        ("Kültürpark Reşat Oyal", "Kent Parkı", 40.1945, 29.0442),
        ("Botanik Parkı & Soğanlı", "Botanik Park", 40.2239, 29.0472),
    ],
}

WMO_TR = {
    0: "Açık Güneşli",
    1: "Az Bulutlu",
    2: "Parçalı Bulutlu",
    3: "Çok Bulutlu",
    45: "Sisli",
    48: "Kırağılı Sis",
    51: "Hafif Çisenti",
    53: "Çisenti",
    55: "Yoğun Çisenti",
    61: "Hafif Yağmurlu",
    63: "Yağmurlu",
    65: "Kuvvetli Yağmurlu",
    71: "Hafif Karlı",
    73: "Karlı",
    75: "Yoğun Karlı",
    80: "Sağanak Yağışlı",
    95: "Gök Gürültülü Fırtına",
}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def compass_direction_tr(lat1: float, lon1: float, lat2: float, lon2: float) -> str:
    dlat = lat2 - lat1
    dlon = (lon2 - lon1) * math.cos(math.radians(lat1))
    ang = (math.degrees(math.atan2(dlon, dlat)) + 360) % 360
    dirs = ["Kuzey", "Kuzeydoğu", "Doğu", "Güneydoğu", "Güney", "Güneybatı", "Batı", "Kuzeybatı"]
    return dirs[int((ang + 22.5) // 45) % 8]


def aqi_grade_tr(eaqi: float) -> tuple[str, str, str]:
    if eaqi <= 20:
        return ("Mükemmel", "A+", "#10b981")
    if eaqi <= 40:
        return ("İyi", "A", "#22d3ee")
    if eaqi <= 60:
        return ("Orta", "B", "#f59e0b")
    if eaqi <= 80:
        return ("Hassas", "C", "#f97316")
    return ("Kötü", "D", "#f43f5e")


def _nearest_province(lat: float, lon: float) -> dict[str, Any]:
    best = TURKIYE_PROVINCES_LIST[5]  # Ankara default
    best_d = 1e9
    for p in TURKIYE_PROVINCES_LIST:
        d = haversine_km(lat, lon, float(p["lat"]), float(p["lon"]))
        if d < best_d:
            best_d = d
            best = p
    return best


def reverse_geocode_district(lat: float, lon: float) -> dict[str, str]:
    """Resolve exact Türkiye ilçe (district), mahalle (neighborhood) and il (province) with 0 TL free APIs."""
    key = f"geo:{round(lat, 3)}:{round(lon, 3)}"
    now = time.time()
    if key in _CACHE and now - _CACHE[key][0] < 3600:
        return _CACHE[key][1]

    nearest = _nearest_province(lat, lon)
    res = {
        "district": nearest["name"],
        "neighborhood": "",
        "province": nearest["name"],
        "full_label": f"{nearest['name']}, Türkiye",
    }

    try:
        with httpx.Client(timeout=3.5) as client:
            r = client.get(
                "https://api.bigdatacloud.net/data/reverse-geocode-client",
                params={"latitude": round(lat, 5), "longitude": round(lon, 5), "localityLanguage": "tr"},
            )
            if r.status_code == 200:
                d = r.json()
                prov = (d.get("principalSubdivision") or nearest["name"]).replace(" Province", "").replace(" İli", "").strip()
                loc = (d.get("locality") or "").strip()
                city = (d.get("city") or "").strip()
                # Extract district/neighborhood cleanly from admin hierarchy
                admins = d.get("localityInfo", {}).get("administrative") or []
                ilce = ""
                for a in admins:
                    if a.get("adminLevel") in (6, 7) and a.get("name"):
                        ilce = a["name"].strip()
                        break
                district = ilce or city or loc or prov
                neighborhood = loc if (loc and loc.lower() != district.lower() and loc.lower() != prov.lower()) else ""
                full_lbl = f"{district}, {prov}" if district.lower() != prov.lower() else prov
                if neighborhood:
                    full_lbl = f"{neighborhood} · {full_lbl}"
                res = {
                    "district": district,
                    "neighborhood": neighborhood,
                    "province": prov,
                    "full_label": full_lbl,
                }
    except Exception:
        pass

    _CACHE[key] = (now, res)
    return res


def _fetch_overpass_parks(lat: float, lon: float, province: str) -> list[dict[str, Any]]:
    """Find real named parks, promenades, forests & walking routes within ~4.5 km via OpenStreetMap Overpass."""
    spots: list[dict[str, Any]] = []
    seen_names: set[str] = set()
    try:
        q = (
            f"[out:json][timeout:4];("
            f'way["leisure"~"park|nature_reserve|garden"]["name"](around:4200,{lat:.4f},{lon:.4f});'
            f'relation["leisure"~"park|nature_reserve"]["name"](around:4500,{lat:.4f},{lon:.4f});'
            f'way["landuse"="forest"]["name"](around:5000,{lat:.4f},{lon:.4f});'
            f");out center 10;"
        )
        with httpx.Client(timeout=4.2) as client:
            r = client.post(
                "https://overpass-api.de/api/interpreter",
                data={"data": q},
                headers={"User-Agent": "KarbonTR-PRO/8.0 (climate-intelligence)"},
            )
            if r.status_code == 200:
                for el in r.json().get("elements", []):
                    tags = el.get("tags") or {}
                    name = (tags.get("name") or "").strip()
                    ctr = el.get("center") or {}
                    slat, slon = ctr.get("lat"), ctr.get("lon")
                    if not name or slat is None or slon is None:
                        continue
                    nk = name.lower()
                    if nk in seen_names:
                        continue
                    seen_names.add(nk)
                    kind = "Kent Ormanı" if tags.get("landuse") == "forest" else (
                        "Doğa Koruma Alanı" if tags.get("leisure") == "nature_reserve" else "Yeşil Park & Yürüyüş"
                    )
                    spots.append({"name": name, "kind": kind, "lat": float(slat), "lon": float(slon), "green_bonus": 10})
    except Exception:
        pass

    # Merge curated parks in same province if within 18 km
    for cname, ckind, clat, clon in CURATED_PARKS.get(province, []):
        if cname.lower() not in seen_names and haversine_km(lat, lon, clat, clon) <= 18.0:
            seen_names.add(cname.lower())
            spots.append({"name": cname, "kind": ckind, "lat": clat, "lon": clon, "green_bonus": 10})

    # Always ensure 4 directional micro-zones (~2.8 km around user) so cleanest-air comparison works anywhere!
    dlat = 2.8 / 111.0
    dlon = 2.8 / (111.0 * max(0.35, math.cos(math.radians(lat))))
    compass_zones = [
        ("Kuzey Açık Hava Hattı", "Açık Hava Bölgesi", lat + dlat, lon, 3),
        ("Güney Sahil / Vadi Hattı", "Açık Hava Bölgesi", lat - dlat, lon, 3),
        ("Doğu Yürüyüş Koridoru", "Açık Hava Bölgesi", lat, lon + dlon, 3),
        ("Batı Yürüyüş Koridoru", "Açık Hava Bölgesi", lat, lon - dlon, 3),
    ]
    if len(spots) < 4:
        for zname, zkind, zlat, zlon, gbonus in compass_zones:
            spots.append({"name": zname, "kind": zkind, "lat": zlat, "lon": zlon, "green_bonus": gbonus})

    # Keep closest 8 unique candidates for fast batch Open-Meteo AQI scoring
    spots.sort(key=lambda s: haversine_km(lat, lon, s["lat"], s["lon"]))
    return spots[:8]


_UA = {"User-Agent": "KarbonTR-PRO/8.0 (https://karbontr-web.onrender.com)"}


def _met_symbol_to_tr(sym: str) -> str:
    s = (sym or "").lower()
    if "thunder" in s:
        return "Gök Gürültülü Sağanak"
    if "heavysnow" in s:
        return "Yoğun Karlı"
    if "snow" in s:
        return "Karlı"
    if "sleet" in s:
        return "Karla Karışık Yağmurlu"
    if "heavyrain" in s:
        return "Kuvvetli Yağmurlu"
    if "lightrain" in s:
        return "Hafif Yağmurlu"
    if "rain" in s:
        return "Yağmurlu"
    if "fog" in s:
        return "Sisli"
    if "clearsky" in s:
        return "Açık"
    if "fair" in s:
        return "Az Bulutlu"
    if "partlycloudy" in s:
        return "Parçalı Bulutlu"
    if "cloudy" in s:
        return "Çok Bulutlu"
    return "Parçalı Bulutlu"


def _calc_feels_like(temp_c: float, wind_kmh: float, humidity_pct: float) -> float:
    if temp_c <= 10.0 and wind_kmh >= 4.8:
        v = wind_kmh ** 0.16
        return round(13.12 + 0.6215 * temp_c - 11.37 * v + 0.3965 * temp_c * v, 1)
    if temp_c >= 27.0 and humidity_pct >= 40.0:
        return round(temp_c + 0.05 * (humidity_pct - 40.0) * ((temp_c - 24.0) / 6.0), 1)
    return round(temp_c, 1)


def _fetch_live_weather_triple(lat: float, lon: float) -> dict[str, Any]:
    """Fetch accurate real-time district weather with triple failover: MET Norway 2.0 -> Open-Meteo -> wttr.in."""
    # 1. PRIMARY: MET Norway Locationforecast 2.0 (1km grid, never rate-limits Render cloud IPs!)
    try:
        with httpx.Client(headers=_UA, timeout=5.0) as client:
            mr = client.get(
                "https://api.met.no/weatherapi/locationforecast/2.0/compact",
                params={"lat": round(lat, 4), "lon": round(lon, 4)},
            )
            if 200 <= mr.status_code < 300:
                ts = mr.json().get("properties", {}).get("timeseries") or []
                if ts:
                    data = ts[0].get("data") or {}
                    det = (data.get("instant") or {}).get("details") or {}
                    nxt = data.get("next_1_hours") or data.get("next_6_hours") or {}
                    sym = ((nxt.get("summary") or {}).get("symbol_code")) or "partlycloudy_day"
                    precip = float(((nxt.get("details") or {}).get("precipitation_amount")) or 0.0)
                    if det.get("air_temperature") is not None:
                        t_c = round(float(det["air_temperature"]), 1)
                        hum = int(round(float(det.get("relative_humidity", 65))))
                        wind_kmh = round(float(det.get("wind_speed", 3.0)) * 3.6, 1)
                        uv = round(float(det.get("ultraviolet_index_clear_sky") or 0.0), 1)
                        return {
                            "temp_c": t_c,
                            "feels_like_c": _calc_feels_like(t_c, wind_kmh, hum),
                            "humidity_pct": hum,
                            "wind_kmh": wind_kmh,
                            "precip_mm": round(precip, 1),
                            "uv_index": uv,
                            "condition_tr": _met_symbol_to_tr(sym),
                            "is_day": 0 if "night" in sym else 1,
                            "source": "MET Norway 2.0 Canlı",
                            "is_live": True,
                        }
    except Exception:
        pass

    # 2. SECONDARY FAILOVER: Open-Meteo Forecast
    try:
        with httpx.Client(headers=_UA, timeout=4.5) as client:
            wr = client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": round(lat, 4),
                    "longitude": round(lon, 4),
                    "current": "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,is_day",
                    "hourly": "uv_index",
                    "forecast_days": 1,
                    "timezone": "Europe/Istanbul",
                },
            )
            if wr.status_code == 200:
                wj = wr.json()
                cur = wj.get("current") or {}
                if cur.get("temperature_2m") is not None:
                    hr = wj.get("hourly") or {}
                    uv_list = hr.get("uv_index") or []
                    now_hr = min(max(0, datetime.now().hour), max(0, len(uv_list) - 1))
                    wcode = int(cur.get("weather_code", 2))
                    return {
                        "temp_c": round(float(cur["temperature_2m"]), 1),
                        "feels_like_c": round(float(cur.get("apparent_temperature", cur["temperature_2m"])), 1),
                        "humidity_pct": int(round(float(cur.get("relative_humidity_2m", 60)))),
                        "wind_kmh": round(float(cur.get("wind_speed_10m", 10.0)), 1),
                        "precip_mm": round(float(cur.get("precipitation", 0.0)), 1),
                        "uv_index": round(float(uv_list[now_hr]) if uv_list else 0.0, 1),
                        "condition_tr": WMO_TR.get(wcode, "Parçalı Bulutlu"),
                        "is_day": int(cur.get("is_day", 1)),
                        "source": "Open-Meteo Canlı",
                        "is_live": True,
                    }
    except Exception:
        pass

    # 3. TERTIARY FAILOVER: wttr.in JSON
    try:
        with httpx.Client(headers=_UA, timeout=4.5) as client:
            wt = client.get(f"https://wttr.in/{lat:.4f},{lon:.4f}", params={"format": "j1"})
            if wt.status_code == 200:
                cc = (wt.json().get("current_condition") or [{}])[0]
                if cc.get("temp_C") is not None:
                    t_c = round(float(cc["temp_C"]), 1)
                    hum = int(round(float(cc.get("humidity", 65))))
                    wind_kmh = round(float(cc.get("windspeedKmph", 10.0)), 1)
                    return {
                        "temp_c": t_c,
                        "feels_like_c": round(float(cc.get("FeelsLikeC", t_c)), 1),
                        "humidity_pct": hum,
                        "wind_kmh": wind_kmh,
                        "precip_mm": round(float(cc.get("precipMM", 0.0)), 1),
                        "uv_index": round(float(cc.get("uvIndex", 1.0)), 1),
                        "condition_tr": "Parçalı Bulutlu",
                        "is_day": 1,
                        "source": "wttr.in Canlı",
                        "is_live": True,
                    }
    except Exception:
        pass

    return {
        "temp_c": 10.0,
        "feels_like_c": 9.0,
        "humidity_pct": 65,
        "wind_kmh": 12.0,
        "precip_mm": 0.0,
        "uv_index": 1.0,
        "condition_tr": "Veri Bekleniyor",
        "is_day": 1,
        "source": "Çevrimdışı",
        "is_live": False,
    }


def get_location_intelligence(
    lat: float | None = None,
    lon: float | None = None,
    district_id: str | None = None,
) -> dict[str, Any]:
    """Live district-level weather, AQI, cleanest air area & top walking spots around exact GPS or district."""
    chosen_district = None
    if district_id:
        for d in TURKIYE_DISTRICTS:
            if d["id"] == district_id:
                chosen_district = d
                lat = d["lat"]
                lon = d["lon"]
                break
        if chosen_district is None:
            prov = TURKIYE_PROVINCES.get(district_id.lower()) or TURKIYE_PROVINCES["ankara"]
            lat = float(prov["lat"])
            lon = float(prov["lon"])

    if lat is None or lon is None:
        # Default to Kadıköy, İstanbul
        lat, lon = 40.9909, 29.0293
        chosen_district = TURKIYE_DISTRICTS[0]

    lat = max(35.5, min(42.5, float(lat)))
    lon = max(25.5, min(45.5, float(lon)))

    cache_key = f"locintel:{round(lat, 3)}:{round(lon, 3)}"
    now = time.time()
    if cache_key in _CACHE and now - _CACHE[cache_key][0] < _CACHE_TTL_SEC:
        return _CACHE[cache_key][1]

    if chosen_district:
        geo = {
            "district": chosen_district["district"],
            "neighborhood": "",
            "province": chosen_district["province"],
            "full_label": f"{chosen_district['district']}, {chosen_district['province']}",
        }
    else:
        geo = reverse_geocode_district(lat, lon)

    # 1. Fetch exact point real-time weather (MET Norway 2.0 primary -> Open-Meteo -> wttr.in)
    weather = _fetch_live_weather_triple(lat, lon)

    # 2. Candidate nearby parks & directional open-air zones + user's exact point (index 0)
    candidates = _fetch_overpass_parks(lat, lon, geo["province"])
    all_lats = [round(lat, 4)] + [round(c["lat"], 4) for c in candidates]
    all_lons = [round(lon, 4)] + [round(c["lon"], 4) for c in candidates]

    # Single batched multi-coordinate Open-Meteo Air Quality request (~250ms for all 9 points!)
    aqi_points: list[dict[str, float]] = [
        {"eaqi": 28.0, "pm25": 9.8, "pm10": 18.4, "no2": 14.2, "o3": 54.0}
        for _ in all_lats
    ]
    aqi_source = "Fallback"
    try:
        with httpx.Client(timeout=5.0) as client:
            ar = client.get(
                "https://air-quality-api.open-meteo.com/v1/air-quality",
                params={
                    "latitude": ",".join(str(x) for x in all_lats),
                    "longitude": ",".join(str(x) for x in all_lons),
                    "current": "european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone",
                    "timezone": "Europe/Istanbul",
                },
            )
            if ar.status_code == 200:
                aj = ar.json()
                items = aj if isinstance(aj, list) else [aj]
                for i, item in enumerate(items[: len(aqi_points)]):
                    cur = item.get("current") or {}
                    aqi_points[i] = {
                        "eaqi": round(float(cur.get("european_aqi") or 28.0), 1),
                        "pm25": round(float(cur.get("pm2_5") or 9.8), 1),
                        "pm10": round(float(cur.get("pm10") or 18.4), 1),
                        "no2": round(float(cur.get("nitrogen_dioxide") or 14.2), 1),
                        "o3": round(float(cur.get("ozone") or 54.0), 1),
                    }
                aqi_source = "Open-Meteo CAMS Avrupa Canlı"
    except Exception:
        pass

    cur_aqi = aqi_points[0]
    aqi_label, aqi_grade, aqi_color = aqi_grade_tr(cur_aqi["eaqi"])

    # Score walking comfort based on live weather + AQI
    weather_penalty = 0.0
    if weather["precip_mm"] >= 1.5:
        weather_penalty += 22
    elif weather["precip_mm"] > 0.1:
        weather_penalty += 10
    if weather["temp_c"] < 2 or weather["temp_c"] > 34:
        weather_penalty += 16
    if weather["wind_kmh"] > 35:
        weather_penalty += 12

    ranked_spots: list[dict[str, Any]] = []
    for idx, sp in enumerate(candidates):
        aq = aqi_points[idx + 1]
        dist_km = round(haversine_km(lat, lon, sp["lat"], sp["lon"]), 2)
        walk_min = max(3, int(round(dist_km * 12.5)))
        direction = compass_direction_tr(lat, lon, sp["lat"], sp["lon"])
        sp_lbl, sp_grade, sp_col = aqi_grade_tr(aq["eaqi"])

        # Composite Walk & Clean-Air Score (0-100)
        air_component = max(10.0, 100.0 - aq["eaqi"] * 1.05 - max(0.0, aq["pm25"] - 8.0) * 1.1)
        dist_bonus = 10.0 if dist_km <= 2.5 else (5.0 if dist_km <= 5.0 else -min(15.0, (dist_km - 5.0) * 1.5))
        score = int(round(max(15.0, min(99.0, air_component + sp["green_bonus"] + dist_bonus - weather_penalty))))

        ranked_spots.append({
            "name": sp["name"],
            "kind": sp["kind"],
            "lat": round(sp["lat"], 5),
            "lon": round(sp["lon"], 5),
            "distance_km": dist_km,
            "walk_minutes": walk_min,
            "direction": direction,
            "eaqi": aq["eaqi"],
            "pm25": aq["pm25"],
            "aqi_label": sp_lbl,
            "aqi_grade": sp_grade,
            "aqi_color": sp_col,
            "walk_score": score,
            "google_maps_url": f"https://www.google.com/maps/dir/?api=1&destination={sp['lat']:.5f},{sp['lon']:.5f}&travelmode=walking",
            "apple_maps_url": f"https://maps.apple.com/?daddr={sp['lat']:.5f},{sp['lon']:.5f}&dirflg=w",
        })

    ranked_spots.sort(key=lambda x: (-x["walk_score"], x["eaqi"], x["distance_km"]))
    best_clean_spot = min(ranked_spots, key=lambda x: (x["eaqi"], x["pm25"], x["distance_km"])) if ranked_spots else None
    best_walk_spot = ranked_spots[0] if ranked_spots else None

    # Personalized AI Walking & Air Quality Recommendation
    if cur_aqi["eaqi"] <= 35 and weather["precip_mm"] < 0.5:
        walk_verdict = "Yürüyüş İçin İdeal"
    elif cur_aqi["eaqi"] <= 55 and weather["precip_mm"] < 1.5:
        walk_verdict = "Yürüyüşe Uygun"
    else:
        walk_verdict = "Kısa / Temkinli Yürüyüş"

    ai_rec = (
        f"Şu an **{geo['full_label']}** bölgesinde hava **{weather['temp_c']}°C ({weather['condition_tr']})**, "
        f"Avrupa Hava Kalitesi İndeksi **EAQI {cur_aqi['eaqi']} ({aqi_label})** ve **PM2.5 {cur_aqi['pm25']} µg/m³**. "
    )
    if best_walk_spot:
        ai_rec += (
            f"Yakınındaki en uygun yürüyüş ve temiz hava noktası: **{best_walk_spot['name']}** "
            f"({best_walk_spot['distance_km']} km · ~{best_walk_spot['walk_minutes']} dk yürüyüş, "
            f"EAQI {best_walk_spot['eaqi']}, Skor {best_walk_spot['walk_score']}/100). "
        )
    if weather["uv_index"] >= 6:
        ai_rec += "UV indeksi yüksek — güneş gözlüğü ve su almayı unutma."
    elif cur_aqi["pm25"] > 20:
        ai_rec += "Ana arterler yerine park içi yeşil rotaları tercih etmen solunum kaliteni korur."
    else:
        ai_rec += "Araba yerine 30 dakikalık bu yürüyüşle yaklaşık 0.45 kg CO₂e tasarruf edebilirsin."

    result = {
        "coordinates": {"lat": round(lat, 5), "lon": round(lon, 5)},
        "location": geo,
        "weather": weather,
        "air_quality": {
            **cur_aqi,
            "label": aqi_label,
            "grade": aqi_grade,
            "color": aqi_color,
            "source": aqi_source,
        },
        "walk_verdict": walk_verdict,
        "best_clean_air_spot": best_clean_spot,
        "best_walk_spot": best_walk_spot,
        "nearby_spots": ranked_spots[:5],
        "ai_recommendation": ai_rec,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    if weather.get("is_live"):
        _CACHE[cache_key] = (now, result)
    return result


def generate_daily_quality_report(stops: list[dict[str, Any]]) -> dict[str, Any]:
    """Compute an End-of-Day Air Quality & Mobility Carbon Report from visited locations."""
    if not stops:
        return {
            "total_stops": 0,
            "total_distance_km": 0.0,
            "walking_co2_saved_kg": 0.0,
            "avg_eaqi": 0.0,
            "avg_pm25": 0.0,
            "daily_score": 0,
            "grade": "—",
            "grade_label": "Kayıt Yok",
            "cleanest_stop": None,
            "most_polluted_stop": None,
            "ai_summary_tr": "Henüz bugün için kaydedilmiş konum bulunmuyor. Canlı konum takibini başlatarak veya konum ekleyerek gün sonu raporunu oluşturabilirsin.",
        }

    total_dist = 0.0
    for i in range(1, len(stops)):
        try:
            total_dist += haversine_km(
                float(stops[i - 1]["lat"]),
                float(stops[i - 1]["lon"]),
                float(stops[i]["lat"]),
                float(stops[i]["lon"]),
            )
        except Exception:
            pass

    eaqis = [float(s.get("eaqi", 30.0)) for s in stops]
    pm25s = [float(s.get("pm25", 10.0)) for s in stops]
    avg_eaqi = round(sum(eaqis) / len(eaqis), 1)
    avg_pm25 = round(sum(pm25s) / len(pm25s), 1)
    daily_score = int(round(max(12.0, min(99.0, 100.0 - avg_eaqi * 0.95 - max(0.0, avg_pm25 - 8.0) * 0.9))))
    grade_lbl, grade_code, grade_color = aqi_grade_tr(avg_eaqi)

    cleanest = min(stops, key=lambda s: float(s.get("eaqi", 999)))
    polluted = max(stops, key=lambda s: float(s.get("eaqi", 0)))
    walk_km = round(min(total_dist, max(1.2, total_dist * 0.45)), 2)
    walk_co2_saved = round(walk_km * 0.171, 2)

    summary = (
        f"Bugün **{len(stops)} farklı konum** ziyaret ettin ve toplam **{total_dist:.1f} km** yol katettin. "
        f"Gün boyu ortalama hava kalitesi maruziyetin **EAQI {avg_eaqi} ({grade_lbl})** ve **PM2.5 {avg_pm25} µg/m³** "
        f"(Gün Sonu Kalite Skoru: **{daily_score}/100**). "
        f"En temiz nefes aldığın yer **{cleanest.get('label', 'Konum')}** (EAQI {cleanest.get('eaqi', '—')}), "
        f"en yoğun maruziyet ise **{polluted.get('label', 'Konum')}** (EAQI {polluted.get('eaqi', '—')}) oldu."
    )

    return {
        "total_stops": len(stops),
        "total_distance_km": round(total_dist, 2),
        "estimated_walk_km": walk_km,
        "walking_co2_saved_kg": walk_co2_saved,
        "avg_eaqi": avg_eaqi,
        "avg_pm25": avg_pm25,
        "max_eaqi": round(max(eaqis), 1),
        "min_eaqi": round(min(eaqis), 1),
        "daily_score": daily_score,
        "grade": grade_code,
        "grade_label": grade_lbl,
        "grade_color": grade_color,
        "cleanest_stop": cleanest,
        "most_polluted_stop": polluted,
        "ai_summary_tr": summary,
    }


def get_widget_summary(lat: float | None = None, lon: float | None = None, district_id: str | None = None) -> dict[str, Any]:
    """Compact JSON payload designed for iOS WidgetKit Lock Screen & Android AppWidget."""
    intel = get_location_intelligence(lat=lat, lon=lon, district_id=district_id)
    best = intel.get("best_walk_spot") or {}
    return {
        "district": intel["location"]["district"],
        "province": intel["location"]["province"],
        "temp_c": intel["weather"]["temp_c"],
        "condition": intel["weather"]["condition_tr"],
        "eaqi": intel["air_quality"]["eaqi"],
        "pm25": intel["air_quality"]["pm25"],
        "aqi_label": intel["air_quality"]["label"],
        "aqi_grade": intel["air_quality"]["grade"],
        "walk_verdict": intel["walk_verdict"],
        "best_spot_name": best.get("name", ""),
        "best_spot_km": best.get("distance_km", 0.0),
        "best_spot_score": best.get("walk_score", 0),
        "updated_at": intel["updated_at"],
    }
