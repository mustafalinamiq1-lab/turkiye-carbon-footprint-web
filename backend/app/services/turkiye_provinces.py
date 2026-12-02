"""Complete 81-Province Türkiye Climate, HDD, GEPA Solar & Mobility Dataset.

Provides WGS84 coordinates, official license plate codes (01-81), 7-region classification,
MGM/TS 825 Heating Degree Days (HDD), GEPA solar irradiation (kWh/m²/yr), baseline monthly
residential activity profiles, and Turkish suffix-aware province name matching for KarbonAI.
"""

from __future__ import annotations

import re
from typing import Any

# Tuple schema: (plate, key, name, region, lat, lon, hdd, solar_kwh_m2, metro_rail, pop_tier)
# pop_tier: 3 = megacity/major metro, 2 = large metro/industrial, 1 = mid/small province
_RAW_PROVINCES: list[tuple[str, str, str, str, float, float, int, int, bool, int]] = [
    ("01", "adana", "Adana", "Akdeniz", 37.0000, 35.3213, 1180, 1690, True, 3),
    ("02", "adiyaman", "Adıyaman", "Güneydoğu Anadolu", 37.7648, 38.2786, 2240, 1685, False, 1),
    ("03", "afyonkarahisar", "Afyonkarahisar", "Ege", 38.7507, 30.5567, 3360, 1615, False, 1),
    ("04", "agri", "Ağrı", "Doğu Anadolu", 39.7191, 43.0503, 4880, 1595, False, 1),
    ("05", "amasya", "Amasya", "Karadeniz", 40.6499, 35.8353, 2680, 1465, False, 1),
    ("06", "ankara", "Ankara", "İç Anadolu", 39.9334, 32.8597, 3200, 1560, True, 3),
    ("07", "antalya", "Antalya", "Akdeniz", 36.8969, 30.7133, 1120, 1730, True, 3),
    ("08", "artvin", "Artvin", "Karadeniz", 41.1828, 41.8183, 2820, 1260, False, 1),
    ("09", "aydin", "Aydın", "Ege", 37.8560, 27.8416, 1410, 1675, False, 2),
    ("10", "balikesir", "Balıkesir", "Marmara", 39.6484, 27.8826, 2280, 1510, False, 2),
    ("11", "bilecik", "Bilecik", "Marmara", 40.1451, 29.9799, 2780, 1460, False, 1),
    ("12", "bingol", "Bingöl", "Doğu Anadolu", 38.8854, 40.4983, 3580, 1620, False, 1),
    ("13", "bitlis", "Bitlis", "Doğu Anadolu", 38.4006, 42.1095, 4120, 1645, False, 1),
    ("14", "bolu", "Bolu", "Karadeniz", 40.7392, 31.6089, 3420, 1390, False, 1),
    ("15", "burdur", "Burdur", "Akdeniz", 37.7203, 30.2908, 2650, 1705, False, 1),
    ("16", "bursa", "Bursa", "Marmara", 40.1885, 29.0610, 2150, 1450, True, 3),
    ("17", "canakkale", "Çanakkale", "Marmara", 40.1553, 26.4142, 2060, 1520, False, 1),
    ("18", "cankiri", "Çankırı", "İç Anadolu", 40.6013, 33.6134, 3310, 1515, False, 1),
    ("19", "corum", "Çorum", "Karadeniz", 40.5506, 34.9556, 3260, 1500, False, 1),
    ("20", "denizli", "Denizli", "Ege", 37.7765, 29.0864, 1980, 1680, False, 2),
    ("21", "diyarbakir", "Diyarbakır", "Güneydoğu Anadolu", 37.9144, 40.2306, 2350, 1720, False, 2),
    ("22", "edirne", "Edirne", "Marmara", 41.6771, 26.5557, 2560, 1425, False, 1),
    ("23", "elazig", "Elazığ", "Doğu Anadolu", 38.6810, 39.2264, 3140, 1650, False, 1),
    ("24", "erzincan", "Erzincan", "Doğu Anadolu", 39.7500, 39.5000, 3690, 1610, False, 1),
    ("25", "erzurum", "Erzurum", "Doğu Anadolu", 39.9043, 41.2679, 4750, 1580, False, 2),
    ("26", "eskisehir", "Eskişehir", "İç Anadolu", 39.7767, 30.5206, 3350, 1540, True, 2),
    ("27", "gaziantep", "Gaziantep", "Güneydoğu Anadolu", 37.0662, 37.3833, 2150, 1710, True, 3),
    ("28", "giresun", "Giresun", "Karadeniz", 40.9128, 38.3895, 1940, 1235, False, 1),
    ("29", "gumushane", "Gümüşhane", "Karadeniz", 40.4603, 39.4814, 3680, 1485, False, 1),
    ("30", "hakkari", "Hakkari", "Doğu Anadolu", 37.5744, 43.7408, 4380, 1690, False, 1),
    ("31", "hatay", "Hatay", "Akdeniz", 36.2023, 36.1613, 1290, 1670, False, 2),
    ("32", "isparta", "Isparta", "Akdeniz", 37.7648, 30.5566, 2860, 1700, False, 1),
    ("33", "mersin", "Mersin", "Akdeniz", 36.8121, 34.6415, 1140, 1715, False, 2),
    ("34", "istanbul", "İstanbul", "Marmara", 41.0082, 28.9784, 1850, 1390, True, 3),
    ("35", "izmir", "İzmir", "Ege", 38.4237, 27.1428, 1480, 1650, True, 3),
    ("36", "kars", "Kars", "Doğu Anadolu", 40.6013, 43.0975, 4920, 1560, False, 1),
    ("37", "kastamonu", "Kastamonu", "Karadeniz", 41.3887, 33.7827, 3480, 1400, False, 1),
    ("38", "kayseri", "Kayseri", "İç Anadolu", 38.7312, 35.4787, 3420, 1620, True, 2),
    ("39", "kirklareli", "Kırklareli", "Marmara", 41.7333, 27.2167, 2540, 1410, False, 1),
    ("40", "kirsehir", "Kırşehir", "İç Anadolu", 39.1425, 34.1709, 3290, 1610, False, 1),
    ("41", "kocaeli", "Kocaeli", "Marmara", 40.7654, 29.9408, 1960, 1385, True, 3),
    ("42", "konya", "Konya", "İç Anadolu", 37.8746, 32.4932, 3180, 1690, True, 3),
    ("43", "kutahya", "Kütahya", "Ege", 39.4167, 29.9833, 3220, 1525, False, 1),
    ("44", "malatya", "Malatya", "Doğu Anadolu", 38.3552, 38.3095, 2960, 1670, False, 2),
    ("45", "manisa", "Manisa", "Ege", 38.6191, 27.4289, 1740, 1635, False, 2),
    ("46", "kahramanmaras", "Kahramanmaraş", "Akdeniz", 37.5858, 36.9371, 2040, 1680, False, 2),
    ("47", "mardin", "Mardin", "Güneydoğu Anadolu", 37.3212, 40.7245, 2280, 1745, False, 1),
    ("48", "mugla", "Muğla", "Ege", 37.2153, 28.3636, 1680, 1715, False, 2),
    ("49", "mus", "Muş", "Doğu Anadolu", 38.7432, 41.5064, 4180, 1625, False, 1),
    ("50", "nevsehir", "Nevşehir", "İç Anadolu", 38.6244, 34.7239, 3380, 1640, False, 1),
    ("51", "nigde", "Niğde", "İç Anadolu", 37.9667, 34.6833, 3340, 1685, False, 1),
    ("52", "ordu", "Ordu", "Karadeniz", 40.9839, 37.8764, 1980, 1255, False, 2),
    ("53", "rize", "Rize", "Karadeniz", 41.0201, 40.5234, 1960, 1190, False, 1),
    ("54", "sakarya", "Sakarya", "Marmara", 40.7569, 30.3783, 2080, 1375, False, 2),
    ("55", "samsun", "Samsun", "Karadeniz", 41.2867, 36.3300, 2050, 1340, True, 2),
    ("56", "siirt", "Siirt", "Güneydoğu Anadolu", 37.9333, 41.9500, 2410, 1710, False, 1),
    ("57", "sinop", "Sinop", "Karadeniz", 42.0231, 35.1531, 2120, 1345, False, 1),
    ("58", "sivas", "Sivas", "İç Anadolu", 39.7477, 37.0179, 3950, 1585, False, 2),
    ("59", "tekirdag", "Tekirdağ", "Marmara", 40.9781, 27.5117, 2240, 1445, False, 2),
    ("60", "tokat", "Tokat", "Karadeniz", 40.3167, 36.5500, 2880, 1480, False, 1),
    ("61", "trabzon", "Trabzon", "Karadeniz", 41.0027, 39.7168, 1920, 1220, False, 2),
    ("62", "tunceli", "Tunceli", "Doğu Anadolu", 39.1079, 39.5401, 3520, 1630, False, 1),
    ("63", "sanliurfa", "Şanlıurfa", "Güneydoğu Anadolu", 37.1674, 38.7955, 1910, 1760, False, 2),
    ("64", "usak", "Uşak", "Ege", 38.6823, 29.4082, 2890, 1605, False, 1),
    ("65", "van", "Van", "Doğu Anadolu", 38.4891, 43.4089, 4150, 1670, False, 2),
    ("66", "yozgat", "Yozgat", "İç Anadolu", 39.8181, 34.8147, 3760, 1565, False, 1),
    ("67", "zonguldak", "Zonguldak", "Karadeniz", 41.4564, 31.7987, 2260, 1280, False, 1),
    ("68", "aksaray", "Aksaray", "İç Anadolu", 38.3687, 34.0370, 3160, 1670, False, 1),
    ("69", "bayburt", "Bayburt", "Karadeniz", 40.2552, 40.2249, 4290, 1520, False, 1),
    ("70", "karaman", "Karaman", "İç Anadolu", 37.1759, 33.2287, 3120, 1710, False, 1),
    ("71", "kirikkale", "Kırıkkale", "İç Anadolu", 39.8468, 33.5153, 3190, 1565, False, 1),
    ("72", "batman", "Batman", "Güneydoğu Anadolu", 37.8812, 41.1351, 2290, 1720, False, 1),
    ("73", "sirnak", "Şırnak", "Güneydoğu Anadolu", 37.5164, 42.4611, 2720, 1715, False, 1),
    ("74", "bartin", "Bartın", "Karadeniz", 41.6344, 32.3375, 2380, 1300, False, 1),
    ("75", "ardahan", "Ardahan", "Doğu Anadolu", 41.1105, 42.7022, 5150, 1510, False, 1),
    ("76", "igdir", "Iğdır", "Doğu Anadolu", 39.9237, 44.0450, 3240, 1610, False, 1),
    ("77", "yalova", "Yalova", "Marmara", 40.6500, 29.2667, 1910, 1410, False, 1),
    ("78", "karabuk", "Karabük", "Karadeniz", 41.2061, 32.6204, 2740, 1365, False, 1),
    ("79", "kilis", "Kilis", "Güneydoğu Anadolu", 36.7184, 37.1212, 1890, 1725, False, 1),
    ("80", "osmaniye", "Osmaniye", "Akdeniz", 37.0742, 36.2478, 1270, 1690, False, 1),
    ("81", "duzce", "Düzce", "Karadeniz", 40.8438, 31.1565, 2420, 1355, False, 1),
]

# Common Turkish nicknames / alternate names for natural user queries
PROVINCE_ALIASES: dict[str, str] = {
    "urfa": "sanliurfa",
    "antep": "gaziantep",
    "maras": "kahramanmaras",
    "afyon": "afyonkarahisar",
    "izmit": "kocaeli",
    "adapazari": "sakarya",
    "icel": "mersin",
    "antakya": "hatay",
}


def _build_province_record(row: tuple[str, str, str, str, float, float, int, int, bool, int]) -> dict[str, Any]:
    plate, key, name, region, lat, lon, hdd, solar, has_rail, tier = row
    # Estimate realistic residential baseline activity from HDD, cooling demand, and urban rail
    ng_m3 = max(35, min(260, round(hdd * 0.047)))
    cooling_bonus = 75 if hdd < 1500 else (35 if hdd < 2100 else 0)
    kwh = 240 + cooling_bonus + (tier * 20)
    car_km = 520 if (tier == 3 and has_rail) else (620 if tier >= 2 else 480)
    metro_km = 260 if key == "istanbul" else (160 if has_rail else 0)
    bus_km = 170 if tier == 3 else (140 if tier == 2 else 100)

    if hdd >= 4000:
        climate_band = "Sert karasal kış (yüksek ısınma yükü)"
    elif hdd >= 2800:
        climate_band = "Karasal iklim (orta-yüksek kış doğalgaz talebi)"
    elif hdd >= 1700:
        climate_band = "Ilıman geçiş iklimi (dengeli ısınma/soğutma)"
    else:
        climate_band = "Sıcak Akdeniz/Ege iklimi (yaz klima yükü + yüksek güneş)"

    # Equirectangular projection calibrated to the 640x250 Türkiye SVG viewBox
    svg_x = round(52.0 + (lon - 25.8) * 30.2, 1)
    svg_y = round(34.0 + (42.2 - lat) * 32.0, 1)

    return {
        "plate": plate,
        "key": key,
        "name": name,
        "region": region,
        "lat": lat,
        "lon": lon,
        "x": svg_x,
        "y": svg_y,
        "hdd": hdd,
        "solar_kwh_m2": solar,
        "has_rail": has_rail,
        "pop_tier": tier,
        "ng": ng_m3,
        "kwh": kwh,
        "car": car_km,
        "metro": metro_km,
        "bus": bus_km,
        "note": f"{region} · Plaka {plate} · {climate_band} ({hdd:,} HDD · GEPA {solar:,} kWh/m²)",
    }


TURKIYE_PROVINCES: dict[str, dict[str, Any]] = {
    row[1]: _build_province_record(row) for row in _RAW_PROVINCES
}

# Precomputed sorted list by license plate (01 Adana .. 81 Düzce)
TURKIYE_PROVINCES_LIST: list[dict[str, Any]] = sorted(
    TURKIYE_PROVINCES.values(), key=lambda x: x["plate"]
)


def _fold_tr(text: str) -> str:
    table = str.maketrans("çğıöşüÇĞİÖŞÜİ", "cgiosucgiosui")
    cleaned = text.translate(table).lower()
    # Replace apostrophes so "İstanbul'da", "Mardin'in" become "istanbul da"
    return re.sub(r"['’`´]", " ", cleaned)


# Turkish case suffixes commonly attached to province names without apostrophe
_TR_SUFFIX = r"(?:da|de|ta|te|dan|den|tan|ten|ya|ye|a|e|i|u|in|un|nin|nun|li|lu|lilar|liler|daki|deki|taki|teki)?"

# Short names that need stricter matching to avoid matching common words ("van" in "avantaj", "mus" in "olmus")
_STRICT_KEYS = {"van", "mus", "bolu", "ordu", "kars", "agri", "rize", "usak", "siirt", "nigde"}


def _levenshtein(a: str, b: str) -> int:
    if a == b:
        return 0
    if abs(len(a) - len(b)) > 2:
        return 3
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        curr = [i]
        for j, cb in enumerate(b, 1):
            cost = 0 if ca == cb else 1
            curr.append(min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost))
        prev = curr
    return prev[-1]


# Common Turkish words that should never fuzzy-match a province name
_FUZZY_STOPWORDS = {
    "karbon", "iklim", "enerji", "gunes", "elektrik", "dogalgaz", "ulasim", "beslenme",
    "senaryo", "analiz", "profil", "turkiye", "durum", "durumu", "hakkinda", "nasil",
    "nedir", "kadar", "duser", "yillik", "aylik", "gunluk", "sehir", "bolge", "havada",
    "kalite", "kalitesi", "fatura", "tasarruf", "yalitim", "kombi", "araba", "aracim",
    "metro", "otobus", "havayolu", "ucakla", "trenle", "panel", "amorti", "verisi",
    "emisyon", "faktor", "metan", "karbonai", "merhaba", "selam", "yardim", "tesekkur",
    "soguk", "sicak", "iliman", "gunesli", "enleri", "hangisi", "hangi", "iller", "illeri",
    "bursa", "karsilastir", "kiyasla", "milyon", "toplam", "ortalama", "hedefi", "paris",
}


def find_provinces_in_text(raw_text: str) -> list[dict[str, Any]]:
    """Detect all mentioned Turkish provinces (out of all 81) with suffix & fuzzy typo support."""
    folded = _fold_tr(raw_text)
    raw_lower = raw_text.lower()
    hits: list[tuple[int, dict[str, Any]]] = []
    seen_keys: set[str] = set()

    # 1. Exact & Turkish case-suffix matching across all 81 provinces
    for key, info in TURKIYE_PROVINCES.items():
        if key == "mus":
            m = re.search(r"\bmu[sş](?:ta|tan|a|un|lu)?\b", raw_lower)
            if not m:
                continue
            pos = m.start()
        else:
            m = re.search(rf"\b{key}{_TR_SUFFIX}\b", folded)
            if not m:
                continue
            pos = m.start()
        if key not in seen_keys:
            seen_keys.add(key)
            hits.append((pos, info))

    # 2. Check common aliases (Urfa, Antep, Maraş, Afyon, İzmit, Adapazarı, İçel, Antakya)
    for alias, target_key in PROVINCE_ALIASES.items():
        if target_key in seen_keys:
            continue
        m = re.search(rf"\b{alias}{_TR_SUFFIX}\b", folded)
        if m:
            seen_keys.add(target_key)
            hits.append((m.start(), TURKIYE_PROVINCES[target_key]))

    # 3. Fuzzy typo recovery ("istambul", "erzrum", "trabzn", "diyarbakr", "antaly", "sanliurf")
    # Require >= 6 chars so common 5-letter words ("borsa" vs "bursa", "yarin" vs "aydin") never false-match
    if not hits:
        for m_tok in re.finditer(r"\b[a-z]{6,15}\b", folded):
            tok = m_tok.group(0)
            if tok in _FUZZY_STOPWORDS:
                continue
            max_dist = 1 if len(tok) <= 7 else 2
            best_key = None
            best_d = 99
            for key in TURKIYE_PROVINCES:
                if len(key) < 6 or key[0] != tok[0]:
                    continue
                d = _levenshtein(tok, key)
                if d <= max_dist and d < best_d:
                    best_d = d
                    best_key = key
            if best_key and best_key not in seen_keys:
                seen_keys.add(best_key)
                hits.append((m_tok.start(), TURKIYE_PROVINCES[best_key]))

    hits.sort(key=lambda x: x[0])
    return [info for _, info in hits]
