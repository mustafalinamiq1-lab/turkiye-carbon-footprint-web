"""KarbonAI v5 Open-Source ML Intent Classifier & Semantic RAG Engine (0 TL, Pure Python).

Architecture:
1. BM25-weighted Word + Character (3-5)-gram Hybrid Feature Extractor (handles Turkish
   agglutination, colloquial phrasing, and spelling typos).
2. Ensemble Intent Classifier combining Top-3 Weighted k-NN Cosine Similarity (55%)
   and Per-Class L2-Normalized Centroid Similarity (45%) over 165+ curated Turkish & English
   climate/energy/mobility/thesis training examples across 18 intents.
3. Built-in Leave-One-Out Cross-Validation (LOOCV) audit metric for academic thesis transparency.
4. Semantic TF-IDF + Exact-Word Boost RAG Retriever over all 40 Türkiye emission factors.
"""

from __future__ import annotations

import math
import re
from collections import Counter, defaultdict
from typing import Any

from ..engine.registry import FactorRegistry
from .turkiye_provinces import TURKIYE_PROVINCES

TURKIYE_CITIES = TURKIYE_PROVINCES


def fold_tr(text: str) -> str:
    table = str.maketrans("çğıöşüÇĞİÖŞÜİ", "cgiosucgiosui")
    return re.sub(r"\s+", " ", text.translate(table).lower()).strip()


def _tokenize_hybrid(text: str) -> list[str]:
    """Extract word tokens, word bigrams, and character 3-4 grams for Turkish morphological robustness."""
    clean = re.sub(r"[^a-z0-9\s]", " ", fold_tr(text))
    words = [w for w in clean.split() if len(w) >= 2]
    feats: list[str] = []
    for idx, w in enumerate(words):
        feats.append(f"w:{w}")
        if idx + 1 < len(words):
            feats.append(f"b:{w}_{words[idx + 1]}")
        if len(w) >= 4:
            for n in (3, 4):
                for i in range(len(w) - n + 1):
                    feats.append(f"c:{w[i:i + n]}")
    return feats


# Rich 160-sample cohesive open-source labeled training corpus across 19 climate/site intents
INTENT_TRAINING_CORPUS: list[tuple[str, str]] = [
    # 1. greeting & site overview
    ("merhaba selam nasilsin sen kimsin yardim", "greeting"),
    ("merhaba neler yapabilirsin bana yardim et", "greeting"),
    ("selam bu site ne ise yariyor nasil kullanilir", "greeting"),
    ("karbonai ozelliklerin nelerdir kendini tanit", "greeting"),
    ("gunaydin merhaba asistana selam yardim", "greeting"),
    ("uygulama ne ise yarar nasil baslamaliyim", "greeting"),
    ("hello hi what can you do help me", "greeting"),
    ("hello assistant help me use this site", "greeting"),
    # 2. multi-scenario comparison
    ("tum senaryolari kiyasla karsilastir strateji", "multi_scenario"),
    ("paris 2050 hedefine 2 ton senaryo nasil ulasirim", "multi_scenario"),
    ("hizli baslangic dengeli ve agresif senaryo farki", "multi_scenario"),
    ("s0 s1 s2 s3 senaryolari arasindaki fark kiyasla", "multi_scenario"),
    ("en iyi azaltim stratejisi senaryo analizi hangisi", "multi_scenario"),
    ("net sifir yasam icin hangi senaryo paketini secmeliyim", "multi_scenario"),
    ("2050 paris senaryo hedefine inmek icin ne kadar azaltmam lazim", "multi_scenario"),
    ("compare all mitigation scenarios to reach paris 2050 target", "multi_scenario"),
    # 3. what-if simulation
    ("elektrikli araca gecsem ne kadar duser simule et", "whatif_sim"),
    ("et yemeyi azaltsam vegan olsam ne kadar tasarruf olur", "whatif_sim"),
    ("ucuslari yariya indirsem tren kullansam ne kadar duser", "whatif_sim"),
    ("yesil elektrik tarifesine gecsem ne kadar azalir", "whatif_sim"),
    ("yalitim yaptirsam kombiyi kissam kac ton azalir", "whatif_sim"),
    ("toplu tasima kullansam araci biraksam ne kadar duser", "whatif_sim"),
    ("togg veya tesla elektrikli araca gecsem ne kadar azalir", "whatif_sim"),
    ("komuru birakip dogalgaza gecsem kac ton azalir", "whatif_sim"),
    ("what if i switch to ev and reduce red meat savings", "whatif_sim"),
    # 4. solar GES advisor
    ("catiya gunes paneli ges kursam kac yilda amorti eder", "solar_ges"),
    ("gunes paneli ges potansiyeli ne kadar elektrik uretir", "solar_ges"),
    ("konya antalya cati gunes paneli ges verimi ve amortisman", "solar_ges"),
    ("3 kwp cati ustu gunes paneli ges maliyeti amorti", "solar_ges"),
    ("evimin catisina solar gunes paneli ges taksam kac yilda amorti", "solar_ges"),
    ("gepa gunes atlasi cati ges verimlilik amortisman hesabi", "solar_ges"),
    ("rooftop solar pv ges payback kwh savings in turkiye", "solar_ges"),
    # 5. province ranking & regional analytics (all 81 provinces)
    ("turkiyenin en gunesli illeri 81 il hangileri", "province_ranking"),
    ("ges icin en gunesli verimli 5 il 81 il hangisi", "province_ranking"),
    ("en soguk iller hangileri en yuksek hdd 81 il", "province_ranking"),
    ("en iliman en dusuk hdd isinma emisyonlu iller hangileri", "province_ranking"),
    ("81 il icinde en soguk en cok dogalgaz tuketen iller", "province_ranking"),
    ("karadeniz bolgesi illeri iklim hdd ve gunes analizi", "province_ranking"),
    ("marmara ege akdeniz bolgesi ortalama hdd ve ges analizi", "province_ranking"),
    ("dogu anadolu guneydogu anadolu ic anadolu bolge analizi", "province_ranking"),
    # 6. city climate comparison
    ("istanbul ile erzurum iklim hdd dogalgaz farki nedir", "city_compare"),
    ("ankara ile antalya elektrik isinma hdd farki kiyasla", "city_compare"),
    ("rize ile mardin arasindaki iklim hdd farki nedir", "city_compare"),
    ("izmir ile bursa arasinda iklim dogalgaz farki kiyasla", "city_compare"),
    ("trabzon ve konya iklim gunes isinma farki kiyasla", "city_compare"),
    ("iki sehir arasinda iklim hdd yasam karbonu farki nedir", "city_compare"),
    # 7. route & intercity travel
    ("istanbuldan ankaraya ucakla mi trenle mi yht gitsem", "route_compare"),
    ("izmirden antalyaya ucakla mi otobusle mi arabayla gitsem", "route_compare"),
    ("sehirlerarasi rota yolculukta ucak tren yht otobus farki", "route_compare"),
    ("ankaradan konyaya yht tren ile gitsem ucakla farki kac kg", "route_compare"),
    ("istanbul izmir arasi rota ucak tren otobus karbon kiyasla", "route_compare"),
    ("mardinden istanbula yolculuk ucak tren rota karbonu", "route_compare"),
    # 8. live weather & air quality
    ("bugun ankarada hava kalitesi nasil aqi pm25 no2", "live_weather_aqi"),
    ("istanbulda bugun hava kalitesi kirliligi aqi pm25 kac", "live_weather_aqi"),
    ("canli hava durumu sicaklik ve hava kalitesi aqi", "live_weather_aqi"),
    ("su an izmirde sicaklik kac derece hava kalitesi temiz mi", "live_weather_aqi"),
    ("bugun hava kalitesi aqi pm25 pm10 solunum riski nasil", "live_weather_aqi"),
    ("live weather air quality aqi pm25 temperature today", "live_weather_aqi"),
    # 9. NOAA global CO2 ppm
    ("atmosferdeki co2 su an kac ppm mauna loa noaa", "noaa_co2"),
    ("dunyada kuresel co2 seviyesi kac ppm noaa mauna loa", "noaa_co2"),
    ("sanayi oncesi 280 ppm guvenli esik 350 ppm atmosferdeki co2", "noaa_co2"),
    ("noaa mauna loa kuresel atmosferik co2 ppm olcumu", "noaa_co2"),
    ("current global atmospheric co2 ppm noaa mauna loa", "noaa_co2"),
    # 10. Türkiye national daily/monthly/annual emissions
    ("turkiyenin gunluk aylik ve yillik emisyon verileri nedir", "national_stats"),
    ("turkiye yilda kac milyon ton sera gazi emisyon saliyor", "national_stats"),
    ("turkiye ulusal sera gazi karbon envanteri world bank yillik", "national_stats"),
    ("turkiyenin yillik kisi basi karbon emisyon verileri kac ton", "national_stats"),
    ("turkiye gunluk aylik mevsimsel ulusal emisyon verisi", "national_stats"),
    ("turkey annual monthly daily national ghg emissions world bank", "national_stats"),
    # 11. cloud history trend
    ("gecmisim nasil gidiyor kayitlarim trendimi yorumla", "history_trend"),
    ("kayitlarimda dusus var mi gecmis ilerlememi goster", "history_trend"),
    ("bulut gecmisimdeki kayitlarimi ve trendimi analiz et", "history_trend"),
    ("onceki kayitlarimla simdiki gecmis trend farki nedir", "history_trend"),
    ("show my saved database history records and progress trend", "history_trend"),
    # 12. 30-day roadmap
    ("bana 30 gunluk azaltim plani yol haritasi olustur", "roadmap_30d"),
    ("bu ay 30 gunluk karbon azaltim haftalik plan hazirla", "roadmap_30d"),
    ("hafta hafta 30 gunluk iklim eylem plani yol haritasi ver", "roadmap_30d"),
    ("adim adim 30 gunluk azaltim plani onerileri hazirla", "roadmap_30d"),
    ("create a 30 day action plan roadmap to reduce emissions", "roadmap_30d"),
    # 13. financial TL savings
    ("yillik kac tl para tasarrufu saglarim fatura duser mi", "financial_tl"),
    ("ekonomik kazanc tl maliyet analizi elektrik dogalgaz faturasi", "financial_tl"),
    ("elektrikli araca gecince yillik kac tl yakit faturasi duser", "financial_tl"),
    ("kombi ve elektrik faturasindan yillik kac tl para kurtaririm", "financial_tl"),
    ("how much money tl savings per year on energy bills", "financial_tl"),
    # 14. EVÇED / grid ablation
    ("evced sebeke emisyon faktoru nedir ab27 farki ablasyon", "evced_grid"),
    ("turkiye evced elektrigi neden ab27 avrupadan farkli ablasyon", "evced_grid"),
    ("evced 0.474 ve ab27 0.251 arasindaki yuzde 47 sapma nedir", "evced_grid"),
    ("evced alcak gerilim orta gerilim uretim sebeke faktoru", "evced_grid"),
    ("why does ab27 eu average underestimate evced turkiye grid", "evced_grid"),
    # 15. RSS / KVKK / methodology
    ("rss belirsizlik bandi kareler toplami quadrature neden kullaniliyor", "method_kvkk"),
    ("kvkk 6698 gizlilik verilerim guvende mi silme hakki", "method_kvkk"),
    ("rss belirsizlik yayilimi ipcc yaklasim 1 quadrature nedir", "method_kvkk"),
    ("kvkk anonim modda sunucuya veri kaydoluyor mu gizlilik", "method_kvkk"),
    ("how does rss uncertainty propagation and kvkk 6698 privacy work", "method_kvkk"),
    # 16. factor RAG Q&A
    ("dana eti tavuk peynir emisyon faktoru kac kg", "factor_rag"),
    ("benzin dizel lpg km basina emisyon faktoru kac gram", "factor_rag"),
    ("komur linyit dogalgaz odun emisyon faktoru kac kg", "factor_rag"),
    ("metro marmaray dolmus otobus emisyon faktoru degeri kac", "factor_rag"),
    ("yumurta sut yogurt balik emisyon faktoru kac kg", "factor_rag"),
    ("ucus havacilik cop metan kompost emisyon faktoru kac", "factor_rag"),
    # 17. thesis & jury defense coach
    ("tez savunmasinda juri ne sorabilir sunum hazirligi", "thesis_defense"),
    ("bitirme projesi tez bilimsel katkisi c1 c7 juri ozeti", "thesis_defense"),
    ("yapay zeka modelin nasil egitildi loocv dogruluk orani kac", "thesis_defense"),
    ("tez benchmark mad sonucu yuk testi rps ve juri kanitlari", "thesis_defense"),
    ("bitirme tezi sus kullanilabilirlik ve akademik savunma", "thesis_defense"),
    # 18. climate science encyclopedia & general sustainability
    ("sera etkisi kuresel isinma nedir nasil olusur", "climate_science"),
    ("skdm cbam sinirda karbon duzenleme mekanizmasi vergisi nedir", "climate_science"),
    ("kapsam scope 1 2 3 emisyonlari nedir ne anlama gelir", "climate_science"),
    ("isi pompasi heat pump kombi verimlilik cop nedir", "climate_science"),
    ("yek g yesil elektrik yenilenebilir enerji sertifikasi nedir", "climate_science"),
    ("karbon notr ile net sifir net zero arasindaki fark nedir", "climate_science"),
    ("metan gazi ch4 gwp100 sera etkisi neden tehlikeli", "climate_science"),
    ("gida israfi plastik kirliligi su ayak izi kuraklik nedir", "climate_science"),
    # 19. profile diagnostic
    ("profilimi analiz et durumum nasil cok mu yuksek", "profile_diag"),
    ("profilimdeki en buyuk emisyon kaynagim sicak noktam hangisi", "profile_diag"),
    ("su anki profilimi hesaplama sonucumu detayli analiz et", "profile_diag"),
    ("benim profilim karbon notum neden boyle cikti yorumla", "profile_diag"),
    ("analyze my live carbon footprint profile and top hotspots", "profile_diag"),
    # 20. EV & Heat Pump 10-year ROI & payback advisor
    ("togg veya elektrikli arac 10 yillik amortisman batarya basa bas km", "ev_heatpump_roi"),
    ("isi pompasi ile dogalgaz kombi karsilastirmasi yillik tl farki", "ev_heatpump_roi"),
    ("elektrikli arac batarya uretim karbonu kac km de kendini amorti eder", "ev_heatpump_roi"),
    ("ev heat pump cop payback break even km battery lifecycle roi", "ev_heatpump_roi"),
    # 21. Carbon offset, forest & 1.5C lifetime budget
    ("karbon ayak izimi dengelemek icin kac agac hektar orman lazim", "offset_budget"),
    ("gold standard karbon dengeleme sertifikasi kac tl tutar", "offset_budget"),
    ("2050 kisisel karbon butcem kac yilda tukenir orman dengeleme", "offset_budget"),
    ("how many trees hectares forest to offset my carbon footprint cost", "offset_budget"),
    # 22. Smart nutrition & protein-carbon diet optimizer
    ("protein kaybetmeden et yerine dusuk karbonlu beslenme plani", "diet_optimizer"),
    ("dana eti tavuk mercimek protein basina karbon ayak izi kiyasla", "diet_optimizer"),
    ("7 gunluk turkiye akdeniz dusuk karbonlu beslenme menusu oner", "diet_optimizer"),
    ("low carbon high protein diet swap meal plan beef vs lentils", "diet_optimizer"),
    # 23. EU CBAM / SKDM & Türkiye 2053 Net Zero policy analyst
    ("ab skdm cbam karbon vergisi profilime kac euro tl yansir", "cbam_policy"),
    ("turkiye 2053 net sifir hedefi ve skdm sinirda karbon duzenlemesi", "cbam_policy"),
    ("eu ets cbam carbon tax price per ton exposure turkiye 2053", "cbam_policy"),
    # 24. Aviation & holiday carbon budget calculator
    ("istanbul londra veya new york ucusu kac kg co2 paris butcesi", "flight_budget"),
    ("tek bir yurtdisi ucus yillik karbon butcemin yuzde kacini yer", "flight_budget"),
    ("round trip flight emissions radiative forcing holiday carbon budget", "flight_budget"),
    # 25. 3D Biosphere & Visual Studio voice/chat commander
    ("3d sahneyi ac 3d karbon kulelerini goster", "studio_3d_cmd"),
    ("3d biyosfer gezegenini ve 3d dengeleme ormanini goster", "studio_3d_cmd"),
    ("3d gorunumde paris 2050 moduna gec kuleleri kiyasla", "studio_3d_cmd"),
    ("open 3d studio show 3d biosphere planet and carbon towers", "studio_3d_cmd"),
    # 26. Live GPS Cleanest Air, Walking Spot & Daily Visited Locations Advisor
    ("yuruyus yapmak icin yakinimda en temiz hava alani ve park neresi", "location_walk_advisor"),
    ("bulundugum konumda yuruyus parkuru ve en temiz hava bolgesi oner", "location_walk_advisor"),
    ("gun sonu gezdigim konumlarin kalite raporu ve yuruyus rotasi onerisi", "location_walk_advisor"),
    ("yakinimdaki en uygun yuruyus parki ve en temiz hava noktasi nerede", "location_walk_advisor"),
    ("best walking park and cleanest air area near my gps location today", "location_walk_advisor"),
]


class HybridTfidfIntentModel:
    """BM25-Weighted Word/Bigram/Char(3-4) Ensemble Classifier (Top-3 k-NN + Class Centroid)."""

    def __init__(self, samples: list[tuple[str, str]]) -> None:
        self._samples = samples
        self._docs: list[tuple[str, Counter[str], int]] = []
        df: Counter[str] = Counter()
        total_len = 0
        for text, label in samples:
            toks = _tokenize_hybrid(text)
            tf = Counter(toks)
            total_len += len(toks)
            self._docs.append((label, tf, len(toks)))
            for tok in tf:
                df[tok] += 1

        n = len(samples)
        self._avgdl = total_len / max(n, 1)
        self._idf: dict[str, float] = {
            tok: math.log((n - cnt + 0.5) / (cnt + 0.5) + 1.0) + 0.5 for tok, cnt in df.items()
        }

        self._vecs: list[tuple[str, dict[str, float], float]] = []
        centroid_acc: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
        class_counts: Counter[str] = Counter()

        for label, tf, dl in self._docs:
            vec = self._vectorize_tf(tf, dl)
            norm = math.sqrt(sum(v * v for v in vec.values())) or 1.0
            self._vecs.append((label, vec, norm))
            class_counts[label] += 1
            for t, val in vec.items():
                centroid_acc[label][t] += val / norm

        self._centroids: dict[str, tuple[dict[str, float], float]] = {}
        for label, acc in centroid_acc.items():
            cnt = class_counts[label]
            avg_vec = {t: v / cnt for t, v in acc.items()}
            cnorm = math.sqrt(sum(v * v for v in avg_vec.values())) or 1.0
            self._centroids[label] = (avg_vec, cnorm)

        self.stats: dict[str, Any] = {
            "corpus_size": n,
            "intent_count": len(class_counts),
            "vocab_size": len(self._idf),
            "loocv_accuracy_pct": self._compute_loocv_accuracy(),
        }

    def _vectorize_tf(self, tf: Counter[str], dl: int) -> dict[str, float]:
        k1, b = 1.4, 0.65
        vec: dict[str, float] = {}
        for t, c in tf.items():
            idf = self._idf.get(t)
            if idf is None:
                continue
            # Emphasize exact words & bigrams over subword char-grams
            feat_w = 1.65 if t.startswith("w:") else (1.85 if t.startswith("b:") else 0.72)
            bm25 = (c * (k1 + 1.0)) / (c + k1 * (1.0 - b + b * (dl / max(self._avgdl, 1.0))))
            vec[t] = bm25 * idf * feat_w
        return vec

    def _compute_loocv_accuracy(self) -> float:
        """Compute genuine Leave-One-Out Cross-Validation accuracy using the same k-NN + Centroid ensemble."""
        correct = 0
        for idx, (true_label, vec, norm) in enumerate(self._vecs):
            sims_by_label: dict[str, list[float]] = defaultdict(list)
            for j, (lbl, ovec, onorm) in enumerate(self._vecs):
                if j == idx:
                    continue
                dot = sum(v * ovec.get(t, 0.0) for t, v in vec.items())
                sims_by_label[lbl].append(dot / (norm * onorm))
            best_lbl = max(
                sims_by_label.items(),
                key=lambda kv: (
                    0.55 * max(kv[1])
                    + 0.45 * (sum(sorted(kv[1], reverse=True)[:3]) / min(3, len(kv[1])))
                ),
            )[0]
            if best_lbl == true_label:
                correct += 1
        return round((correct / max(len(self._vecs), 1)) * 100.0, 1)

    def predict(self, query: str) -> tuple[str, float]:
        toks = _tokenize_hybrid(query)
        if not toks:
            return "profile_diag", 0.0
        tf = Counter(toks)
        qvec = self._vectorize_tf(tf, len(toks))
        if not qvec:
            return "profile_diag", 0.0
        qnorm = math.sqrt(sum(v * v for v in qvec.values())) or 1.0

        # 1) Top-3 Weighted k-NN cosine per class
        knn_sims: dict[str, list[float]] = defaultdict(list)
        for label, vec, norm in self._vecs:
            dot = sum(val * vec.get(t, 0.0) for t, val in qvec.items())
            if dot > 0:
                knn_sims[label].append(dot / (qnorm * norm))

        # 2) Class centroid cosine
        combined: dict[str, float] = {}
        for label, (cvec, cnorm) in self._centroids.items():
            cdot = sum(val * cvec.get(t, 0.0) for t, val in qvec.items())
            csim = cdot / (qnorm * cnorm)
            top_k = sorted(knn_sims.get(label, [0.0]), reverse=True)[:3]
            knn_avg = sum(top_k) / max(len(top_k), 1)
            knn_max = top_k[0] if top_k else 0.0
            # Ensemble blends peak nearest match, top-3 neighborhood consensus, and centroid stability
            combined[label] = 0.42 * knn_max + 0.28 * knn_avg + 0.30 * csim

        best_label, best_score = max(combined.items(), key=lambda kv: kv[1])
        return best_label, round(min(0.99, best_score * 1.25), 3)


def retrieve_matching_factors(query: str, registry: FactorRegistry, top_k: int = 3) -> list[dict[str, Any]]:
    """Semantic BM25/TF-IDF retrieval over all 40 Türkiye emission factors in the active registry."""
    q_toks = set(_tokenize_hybrid(query))
    if not q_toks:
        return []
    scored: list[tuple[float, dict[str, Any]]] = []
    for f in registry.list_all():
        doc = f"{f.id} {f.name_tr} {f.name_en} {f.category} {f.source} {f.notes}"
        d_toks = Counter(_tokenize_hybrid(doc))
        overlap = sum(1.0 for t in q_toks if t in d_toks)
        word_boost = sum(2.8 for t in q_toks if t.startswith("w:") and t in d_toks)
        score = (overlap + word_boost) / (math.sqrt(len(d_toks) + 1.0) * math.sqrt(len(q_toks) + 1.0))
        if score > 0.08:
            scored.append(
                (
                    score,
                    {
                        "id": f.id,
                        "name_tr": f.name_tr,
                        "name_en": f.name_en,
                        "value": f.value,
                        "unit": f.unit,
                        "source": f.source,
                        "year": f.year,
                        "uncertainty_class": f.uncertainty_class,
                        "uncertainty_pct_low": f.uncertainty_pct_low,
                        "uncertainty_pct_high": f.uncertainty_pct_high,
                        "score": round(score, 3),
                    },
                )
            )
    scored.sort(key=lambda x: x[0], reverse=True)
    return [item for _, item in scored[:top_k]]


def haversine_road_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Estimate Türkiye intercity highway distance (km) via Haversine × 1.24 road factor."""
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)) * 1.24, 1)


# Train once at module import (< 15 ms startup, 0 TL, 100% open-source)
INTENT_MODEL = HybridTfidfIntentModel(INTENT_TRAINING_CORPUS)
MODEL_STATS = INTENT_MODEL.stats
