# TÜRKİYE'YE ÖZGÜ YAŞAM TARZI EMİSYONLARI İÇİN KİŞİSEL KARBON AYAK İZİ HESAPLAMA WEB SİSTEMİ (KarbonTR)

**Kurum:** İstanbul Aydın Üniversitesi — Mühendislik Fakültesi  
**Öğrenci:** Namig Mustafayev (`B2105.010145`)  
**Danışman:** Dr. Öğr. Üyesi Selçuk Şener  
**Canlı Sistem:** https://karbontr-web.onrender.com  
**Kaynak Kod & CI/CD:** https://github.com/mustafalinamiq1-lab/turkiye-carbon-footprint-web  

---

## ÖZET

Küresel iklim değişikliğiyle mücadelede bireysel tüketim kaynaklı sera gazı (GHG) emisyonlarının şeffaf ve bilimsel biçimde ölçülmesi kritik öneme sahiptir. Ancak uluslararası ölçekte yaygın kullanılan kişisel karbon ayak izi hesaplayıcıları (Carbon Footprint Ltd., WWF-UK, CoolClimate/EPA), Türkiye'nin ulusal elektrik şebekesi emisyon yoğunluğunu, alçak gerilim iletim ve dağıtım (T&D) kayıplarını, minibüs/dolmuş ve tüplü LPG/konut kömürü gibi yerel tüketim pratiklerini ve 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) gereksinimlerini doğrudan modelleyememektedir.

Bu bitirme projesinde **KarbonTR** adı verilen, Türkiye'ye özgü tam yığın (full-stack) kişisel karbon ayak izi hesaplama ve karar destek web sistemi tasarlanmış, geliştirilmiş, doğrulanmış ve bulut ortamında canlıya alınmıştır. Sistem; (C1) varsayılan anonim-öncelikli KVKK 6698 mimarisi, (C2) CC BY 4.0 lisanslı ve JSON Schema Draft 2020-12 doğrulamalı 40 maddelik versiyonlu Türkiye Emisyon Faktörü Kayıt Defteri (`v2024.1` ve `v2023.1`), (C3) EVÇED 2022–2024 alçak gerilim T&D kayıplı şebeke faktörünü (0,474 kgCO₂e/kWh), elektrikli araç-şebeke bağlaşımını ve IPCC 2006 Yaklaşım-1 kareler toplamı (RSS) belirsizlik yayılımını birleştiren izole saf-Python hesaplama motoru, (C4) tam yeniden hesaplamalı What-If azaltım simülatörü ve Waterfall (şelale) görselleştirmesi ile (C5) 5 Türkiye personası üzerinde 3 uluslararası araçla çapraz tutarlılık kıyaslamasını sunmaktadır.

Doğrulama aşamasında 55 elle hesaplanmış referans vakanın tamamı (55/55) ±%0,01'den düşük sapmayla geçmiş, Hypothesis özellik-tabanlı (property-based) testleriyle monotonluk ve sınır değişmezleri doğrulanmış, hesaplama motorunda %91,24 test kapsamına ulaşılmıştır. Çapraz kıyaslamada Carbon Footprint Ltd. ile ortalama mutlak sapma (MAD) **0,315 t CO₂e/yıl** olarak ölçülmüş; şebeke ablasyon deneyinde AB-27 ortalama faktörü (0,251 kg/kWh) kullanmanın Türkiye mesken elektrik emisyonlarını **%47,05 oranında eksik hesapladığı** nicel olarak ortaya konulmuştur. Sistem; FastAPI, SQLAlchemy 2.0, Alembic, PostgreSQL, React 18/TypeScript, ReportLab Türkçe PDF motoru, OSRM rota API'si, HTTPS işlem e-postası doğrulaması ve GitHub Actions + OWASP ZAP (0 Yüksek/Orta bulgu) güvenlik hattıyla üretim düzeyinde yayınlanmıştır.

**Anahtar Kelimeler:** Karbon Ayak İzi, EVÇED Şebeke Emisyon Faktörü, Belirsizlik Yayılımı (RSS), What-If Simülasyonu, KVKK 6698, FastAPI, Şeffaf Hesaplama Motoru.

---

## ABSTRACT

Accurate, transparent estimation of household lifestyle greenhouse gas (GHG) emissions is essential for climate literacy and mitigation planning. Existing international carbon calculators (Carbon Footprint Ltd., WWF-UK, CoolClimate/EPA) rely on foreign electricity grids, omit Türkiye-specific consumption patterns (low-voltage transmission & distribution losses, dolmuş/minibus commuting, bottled LPG and residential lignite heating), hide calculation formulas, and fail to align with Türkiye's Personal Data Protection Law (KVKK No. 6698).

This thesis presents **KarbonTR**, a production-deployed personal carbon footprint calculation and decision-support web platform tailored for Türkiye. Its five core contributions are: (C1) an anonymous-first KVKK-compliant architecture with optional database persistence, Art. 11 JSON export, and Art. 7 permanent erasure; (C2) an open CC BY 4.0 JSON-Schema-validated Türkiye Emission-Factor Registry (`v2024.1` and `v2023.1`, 40 curated factors); (C3) an isolated pure-Python calculation engine integrating EVÇED low-voltage grid factors (0.487 kgCO₂e/kWh), BEV-to-grid coupling, TL-bill conversion with ±10% tariff uncertainty, and IPCC Approach-1 root-sum-square (RSS) uncertainty propagation; (C4) a full-recomputation What-If mitigation simulator with interactive waterfall visualization; and (C5) cross-calculator benchmarking across five Türkiye personas.

Verification achieves 55/55 reference case agreement (<0.01% error), property-based monotonicity checks via Hypothesis, 91.24% engine code coverage, a Mean Absolute Difference (MAD) of **0.315 t CO₂e/yr** against Carbon Footprint Ltd., and zero High/Medium OWASP ZAP alerts in CI/CD. Ablation experiments prove that substituting the EU-27 average grid factor (0.251 kg/kWh) underestimates Turkish household electricity emissions by **48.5%**.

**Keywords:** Personal Carbon Footprint, Türkiye Electricity Grid (EVÇED), Uncertainty Propagation (RSS), What-If Mitigation Simulator, KVKK Privacy-by-Design, FastAPI.

---

## BÖLÜM 1: GİRİŞ

### 1.1 Problem Tanımı
Türkiye'nin ulusal sera gazı envanteri verilerine göre kişi başı yıllık ortalama emisyon yaklaşık **6,40 t CO₂e/yıl** düzeyindedir (TÜİK, 2024). Paris İklim Anlaşması'nın 1,5 °C senaryosuyla uyumlu 2050 kişi başı sürdürülebilir hedefi ise **2,00 t CO₂e/yıl** olarak öngörülmektedir (IPCC AR6 WGIII, 2022). Bireylerin kendi yaşam tarzlarından doğan emisyonları bilimsel güvenilirlikle ölçebilmesi için yerel şebeke ve yakıt faktörlerine dayanan, şeffaf ve gizlilik odaklı bir yazılıma ihtiyaç duyulmaktadır.

Mevcut popüler araçlarda dört temel boşluk tespit edilmiştir:
1. **Şebeke ve Yakıt Yerelleştirme Eksikliği:** AB-27 ortalama şebeke faktörünün (0,251 kg/kWh) kullanılması, Türkiye'nin EVÇED alçak gerilim tüketim faktörüne (0,487 kg/kWh) kıyasla elektrik emisyonlarını neredeyse yarı yarıya (%47,05) düşük göstermektedir.
2. **Kara Kutu (Black-Box) Hesaplama:** Çoğu web hesaplayıcısı kullandığı emisyon faktörünü, kaynağını, yılını, formülünü ve belirsizlik aralığını kullanıcıya göstermez.
3. **Doğrusal Olmayan Aksiyon Etkileşimlerinin Göz Ardı Edilmesi:** Statik tavsiyeler, örneğin hem çatı GES/yeşil tarife hem de elektrikli araç (BEV) seçildiğinde doğan bileşik etkileşimi yansıtamaz.
4. **KVKK 6698 Uyumsuzluğu:** Zorunlu üyelik ve izinsiz veri toplama pratikleri, veri minimizasyonu ilkesini ihlal eder.

### 1.2 Amaç ve Beş Özgün Katkı (C1–C5)
Bu projede aşağıdaki beş doğrulanabilir katkı hedeflenmiş ve gerçekleştirilmiştir:
- **C1 — KVKK 6698 Anonim-Öncelikli Mimari:** Tüm hesaplama, What-If simülasyonu ve Türkçe PDF/CSV raporlama işlemleri sunucuda tek byte kullanıcı verisi tutmadan çalışır. İsteğe bağlı hesap açan kullanıcılar için açık rıza kaydı, e-posta doğrulama, Madde 11 JSON dışa aktarım ve Madde 7 kalıcı silme (`CASCADE`) sağlanır.
- **C2 — Versiyonlu Açık Türkiye Emisyon Faktörü Kayıt Defteri:** `factors/v2024.1/factors.json` ve `factors/v2023.1/factors.json` dosyalarında 40 faktör, JSON Schema Draft 2020-12 doğrulaması ve CC BY 4.0 lisansıyla sunulur.
- **C3 — Şeffaf Hesaplama ve Belirsizlik Yayılım Motoru:** Kalem bazlı formül + atıf izlenebilirliği, EVÇED T&D sınır ayrımı, TL fatura belirsizliği (+%10) ve RSS + doğrusal güven bantları.
- **C4 — Tam Yeniden Hesaplamalı What-If Laboratuvarı:** Seçilen azaltım aksiyonlarını tahmini çıkarma yerine motoru yeniden çalıştırarak hesaplayan ve SVG şelale (waterfall) grafiğiyle sunan etkileşimli simülatör.
- **C5 — 5 Türkiye Personası × 3 Uluslararası Hesaplayıcı Kıyaslama & Ablasyon Paketi:** Tekrarlanabilir Python betikleriyle tutarlılık (MAD) ve sınır hassasiyeti analizi.

---

## BÖLÜM 2: LİTERATÜR TARAMASI VE KARŞILAŞTIRMALI ANALİZ

Bireysel karbon ayak izi modelleri literatürde iki ana yaklaşıma ayrılır:
1. **Süreç-Tabanlı (Process-Based / Bottom-Up) Modeller:** Kullanıcının fiziksel aktivite verilerini (km, kWh, m³, porsiyon, kg atık) doğrudan aktivite-bazlı emisyon faktörleriyle çarpar (`E = A × EF`). Carbon Footprint Ltd. bu yaklaşımın öncü örneğidir; şeffaflığı ve eyleme dönük What-If hassasiyeti yüksektir.
2. **Harcama-Tabanlı (EE-MRIO / Top-Down) Modeller:** Çok bölgeli girdi-çıktı tablolarıyla para harcamasından dolaylı tedarik zinciri emisyonlarını tahmin eder (WWF-UK, CoolClimate). Kapsamı geniştir ancak Türkiye'de yüksek enflasyon ve TL kur oynaklığı altında harcama-tabanlı faktörler hızla güncelliğini yitirir.

**KarbonTR'nin Konumu:** Türkiye'nin makroekonomik fiyat dinamikleri nedeniyle **hibrit süreç-tabanlı** yaklaşım seçilmiştir. Varsayılan olarak fiziksel tüketim (kWh, m³, km) istenir; kullanıcı sayacı bilmiyorsa güncel EPDK/BOTAŞ tarifeleriyle TL faturadan kWh/m³ dönüşümü yapılır ve bu dönüşümün yarattığı belirsizlik otomatik olarak `+%10` ek hata payı şeklinde RSS bandına yansıtılır.

| Özellik | Carbon Footprint Ltd. | WWF-UK | CoolClimate / EPA | **KarbonTR (Bu Çalışma)** |
| :--- | :---: | :---: | :---: | :---: |
| EVÇED Alçak Gerilim (T&D) Faktörü | Kısmi (ülke ort.) | Hayır (UK) | Hayır (ABD) | **Evet (0,487 kg/kWh + Ablasyon)** |
| Dolmuş, Tüplü LPG & Konut Kömürü | Hayır | Hayır | Hayır | **Evet (Tam Modelleme)** |
| Kalem Bazlı Formül & Atıf Şeffaflığı | Hayır | Hayır | Hayır | **Evet (40 Faktör + İnceleyici)** |
| Belirsizlik Yayılımı (RSS Bandı) | Hayır | Hayır | Hayır | **Evet (RSS + Doğrusal)** |
| Tam Yeniden Hesaplamalı What-If | Hayır | Kısmi | Kısmi | **Evet (Waterfall Şelalesi)** |
| KVKK 6698 Anonim Mod + Silme/İndirme | Hayır | Hayır | Hayır | **Evet (Md. 7 & Md. 11 Canlı)** |

---

## BÖLÜM 3: SİSTEM MİMARİSİ VE METODOLOJİ

### 3.1 Genel Sistem Mimarisi

```mermaid
flowchart LR
    U["Kullanıcı Tarayıcısı\n(Pro Studio UI + Ctrl+K)"] -->|HTTPS REST| API["FastAPI Backend\n(Render Cloud)"]
    API --> ENG["İzole Saf-Python Motoru\n(calculator + what_if + RSS)"]
    ENG --> REG["Versiyonlu Faktör Defteri\n(v2024.1 & v2023.1 JSON)"]
    API --> DB[("Render Managed\nPostgreSQL")]
    API --> CACHE["Redis / Bellek\nÖnbellek"]
    API --> PDF["ReportLab\nTürkçe PDF / CSV"]
    API --> OSRM["OSRM Rota API\n(+ Haversine Yedek)"]
    API --> MAIL["Evrensel HTTPS\nE-posta Doğrulama"]
```

### 3.2 Matematiksel Hesaplama Modeli
Toplam yıllık kişisel karbon ayak izi $E_{\text{toplam}}$, beş ana kategori altındaki tüm kalemlerin toplamıdır:

$$E_{\text{toplam}} = \sum_{c \in \mathcal{C}} \sum_{i \in I_c} A_i \cdot EF_i$$

Burada $\mathcal{C} = \{\text{Ulaşım}, \text{Elektrik}, \text{Isınma}, \text{Beslenme}, \text{Atık}\}$ kategorilerini, $A_i$ yıllık kişi başı aktivite miktarını, $EF_i$ ise seçili kayıt defteri sürümündeki emisyon faktörünü ifade eder.

- **Elektrik (Hane Paylaşımı & Yenilenebilir Mahsup):**
  $$E_{\text{elektrik}} = \frac{12 \cdot kWh_{\text{ay}}}{N_{\text{hane}}} \cdot (1 - r_{\text{GES}}) \cdot EF_{\text{şebeke}}$$
- **Elektrikli Otomobil (BEV) — Şebeke Bağlaşımı:**
  $$E_{\text{BEV}} = \frac{12 \cdot km_{\text{ay}}}{O_{\text{doluluk}}} \cdot 0.175\ \text{kWh/km} \cdot EF_{\text{şebeke}}$$
  Bu bağlaşım sayesinde şebeke sınırı veya yenilenebilir enerji oranı değiştiğinde BEV emisyonu otomatik olarak güncellenir.
- **Havacılık:** DESNZ 2024 yüksek irtifa ışınım zorlaması (Radiative Forcing — RF) çarpanları dahildir.
- **Evsel Atık:** Düzenli depolama metan emisyonu ($0,52\ \text{kgCO}_2\text{e/kg}$), geri dönüşüm ve kompost oranlarıyla ağırlıklandırılır.

### 3.3 Belirsizlik Yayılımı (IPCC Yaklaşım-1 RSS vs Doğrusal)
Her emisyon faktörü düşük ve yüksek göreceli belirsizlik yüzdelerine ($u_{i,-}, u_{i,+}$) sahiptir. Bağımsız kalemler için kareler toplamının karekökü (RSS / quadrature) uygulanır:

$$\sigma_{\text{RSS},+} = \sqrt{\sum_{i} \left(u_{i,+} \cdot E_i\right)^2}, \qquad \sigma_{\text{RSS},-} = \sqrt{\sum_{i} \left(u_{i,-} \cdot E_i\right)^2}$$

Karşılaştırma amacıyla en kötü durum doğrusal toplamı $\sigma_{\text{Lin}} = \sum_i u_i \cdot E_i$ de hesaplanarak akademik arayüzde sunulur.

### 3.4 Veritabanı Tasarımı (ER Diyagramı)

```mermaid
erDiagram
    USERS ||--o{ CALCULATION_RECORDS : owns
    USERS {
        int id PK
        string email UK
        string password_hash
        string display_name
        bool email_verified
        string verification_code
        string reset_code
        datetime kvkk_consent_at
    }
    CALCULATION_RECORDS {
        int id PK
        int user_id FK
        string label
        string registry_version
        float total_annual_t_co2e
        float rss_low_annual_t_co2e
        float rss_high_annual_t_co2e
        json input_payload
        json result_payload
        datetime created_at
    }
    FACTOR_VERSIONS {
        string version PK
        string published_at
        int factor_count
    }
```

---

## BÖLÜM 4: GERÇEKLEŞTİRME VE MÜHENDİSLİK MİMARİSİ

1. **Arka Uç (Backend):** FastAPI + Pydantic v2 + SQLAlchemy 2.0 + Alembic (`0001→0003` otomatik migration) + PBKDF2-SHA256 parola özetleme + HS256 JWT kimlik doğrulama + Redis/bellek önbellek katmanı.
2. **Ön Uç (Frontend):** İki dilli (TR/EN), Açık / Obsidian Koyu çift temalı, `Ctrl+K` Komut Paleti, 60fps animasyonlu KPI sayaçları, dinamik karbon yoğunluk aurası, etkileşimli Donut ve Waterfall SVG grafikleri, faktör kaynak çekmecesi, canlı OSRM ilçe rota hesaplayıcı ve **Tez & Metodoloji** canlı ablasyon ekranına sahip modern stüdyo arayüzü (aynı mimari `frontend/src/` altında React 18 + TypeScript + Vite + Playwright E2E ile de sunulmaktadır).
3. **Türkçe Unicode PDF Raporlama:** ReportLab + DejaVuSans/Arial TrueType yazı tipleri ile `ş, ğ, İ, ı, ö, ü, ç` karakterlerinin eksiksiz işlendiği indirilebilir özet rapor.
4. **Bulut Yayını ve DevSecOps:** Docker konteyneri ile Render Cloud Web Service + Render Managed PostgreSQL (`karbontr-db`), GitHub Actions CI/CD hattında otomatik Ruff lint, JSON Schema doğrulama, Pytest + kapsam eşiği, React/TypeScript derleme ve resmi `ghcr.io/zaproxy/zaproxy:stable` konteyneriyle OWASP ZAP güvenlik taraması.

---

## BÖLÜM 5: DENEYSEL BULGULAR VE DOĞRULAMA

### 5.1 Hesaplama Doğruluğu ve Test Kapsamı
- **Referans Vaka Seti (`data/reference_cases.csv`):** 55/55 elle hesaplanmış senaryo ±%0,01 hata toleransı içinde geçti.
- **Özellik-Tabanlı Testler (Hypothesis):** 60+ rastgele üretilen girdi profiliyle negatif-olmama, kWh/km artışında kesin monotonluk, `rss_low ≤ total ≤ rss_high` ve What-If tasarruf tutarlılığı doğrulandı.
- **Kod Kapsamı:** `backend/app/engine` çekirdek motorunda **%91,24** satır kapsamı (`pytest-cov`, eşik ≥ %80).

### 5.2 Uluslararası Hesaplayıcılarla Çapraz Kıyaslama (Katkı C5)
Beş temsilî Türkiye personası üzerinde elde edilen yıllık ayak izi (t CO₂e/yıl):

| Türkiye Personası | **KarbonTR (RSS Aralığı)** | Carbon Footprint Ltd. | CoolClimate / EPA | WWF-UK (MRIO) |
| :--- | :---: | :---: | :---: | :---: |
| İstanbul Öğrenci (Toplu Taşıma) | **3,54** (3,02–4,22) | 3,25 | 4,85 | 5,40 |
| Ankara Aile (Otomobil + Doğalgaz) | **4,89** (4,25–5,84) | 4,75 | 6,35 | 6,80 |
| İzmir Sık Uçan Profesyonel | **12,22** (11,06–13,98) | 11,60 | 12,90 | 13,40 |
| Düşük Karbon Kentli | **2,44** (2,10–2,92) | 2,35 | 3,80 | 4,10 |
| Anadolu 4 Kişilik Aile (LPG + Kömür) | **5,79** (5,10–6,81) | 5,35 | 6,45 | 6,20 |
| **Ortalama Mutlak Sapma (MAD)** | — | **0,315 t** | **1,095 t** | **1,405 t** |

Süreç-tabanlı Carbon Footprint Ltd. ile yüksek tutarlılık (**MAD = 0,315 t**) sağlanırken, harcama-tabanlı MRIO araçları (WWF-UK) kapsam farkı (hizmet/mal tedarik zinciri) nedeniyle sistematik olarak +1,4 t daha yüksek sonuç üretmektedir.

### 5.3 EVÇED Şebeke Sınırı Ablasyon Deneyi
Ankara Aile personası (260 kWh/ay, 3 kişi) üzerinde şebeke sınırının değiştirilmesinin etkisi:

| Şebeke Sınırı | Emisyon Faktörü (kgCO₂e/kWh) | Yıllık Elektrik (kg) | Elektrik Farkı |
| :--- | :---: | :---: | :---: |
| **EVÇED Alçak Gerilim (T&D dahil — Referans)** | **0,474** | **492,96 kg** | **0,00%** |
| EVÇED Orta Gerilim | 0,453 | 471,12 kg | -4,43% |
| EVÇED Üretim Noktası | 0,438 | 455,52 kg | -7,59% |
| AB-27 Ortalaması (Yabancı Hesaplayıcı) | 0,251 | 261,04 kg | **-47,05%** |

### 5.4 Güvenlik (OWASP ZAP) ve Performans Testleri
- **OWASP ZAP Baseline (CI):** Nginx `server_tokens off`, katı CSP (`frame-ancestors 'none'; form-action 'self'`), HSTS ve X-Frame-Options başlıklarıyla **0 Yüksek (High) ve 0 Orta (Medium) bulgu** elde edilmiştir.
- **Yük Testi:** Locust ile ölçülen yanıt süreleri ve saniye başı istek (RPS) sonuçları `performance/LOAD_TEST_REPORT.md` dosyasında raporlanmıştır.

---

## BÖLÜM 6: SONUÇ VE GELECEK ÇALIŞMALAR

KarbonTR, Türkiye'ye özgü emisyon faktörlerini, bilimsel belirsizlik analizini, tam yeniden hesaplamalı What-If karar desteğini ve KVKK 6698 gizlilik ilkelerini tek bir canlı üretim platformunda birleştirmiştir. Gelecek çalışmalarda; (1) EPDK e-fatura PDF/QR okuyucu ile otomatik tüketim aktarımı, (2) illere göre ısıtma derece-günü (HDD) bazlı kış doğalgaz tahmini, (3) 2025/2026 EVÇED faktör sürümlerinin eklenmesi ve (4) üniversite kampüsleri için anonim topluluk kıyaslama modülü planlanmaktadır.

---

## KAYNAKÇA

1. T.C. Enerji ve Tabii Kaynaklar Bakanlığı — Enerji Verimliliği ve Çevre Dairesi (EVÇED), *Türkiye Elektrik Üretimi ve Elektrik Tüketim Noktası Emisyon Faktörleri Bilgi Formu*, 2022–2024.
2. Türkiye İstatistik Kurumu (TÜİK), *Ulusal Sera Gazı Emisyon Envanteri (1990–2022)*, 2024.
3. IPCC, *2006 IPCC Guidelines for National Greenhouse Gas Inventories — Volume 1, Chapter 3: Uncertainties*, 2006.
4. IPCC, *Climate Change 2022: Mitigation of Climate Change (AR6 WGIII)*, Cambridge University Press, 2022.
5. UK Department for Energy Security and Net Zero (DESNZ), *Greenhouse Gas Reporting: Conversion Factors 2024*, 2024.
6. Poore, J., & Nemecek, T., *Reducing food's environmental impacts through producers and consumers*, Science, 360(6392), 987–992, 2018.
7. Enerji Piyasası Düzenleme Kurumu (EPDK), *Elektrik ve Doğalgaz Piyasası Tarife Tabloları*, 2024.
8. 6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK), Resmî Gazete, 2016.
