# Proje İnceleme, İş Bölümü ve Çalışma Notları
**Proje Adı:** Personal Carbon Footprint Calculation Web System for Türkiye-Specific Lifestyle Emissions  
**Türkçe Adı:** Kişisel Karbon Ayak İzi Hesaplama Web Sistemi  
**Öğrenci:** Namig Mustafayev (`B2105.010145`)  
**Danışman:** Dr. Öğr. Üyesi Selçuk Şener (`selcuksener@aydin.edu.tr`)

---

## 1. Proposal Analizi ve Temel Gereksinimler Özeti

Proposal metnindeki 7 katkı (C1–C7) ve değerlendirme hedefleri doğrultusunda sistemin **olmazsa olmaz (Must-Have)** teknik çıktıları aşağıda çıkarılmıştır:

| Katkı ID | Hedef / Kapsam | Sayısal Başarı Kriteri | Karşılık Gelen Modül |
| :--- | :--- | :--- | :--- |
| **C1** | 5 kategorili uçtan uca web sistemi (Ulaşım, Elektrik, Doğalgaz/LPG, Beslenme, Atık) | 5/5 kategori, ≥ %95 E2E test başarısı, p95 < 300 ms @ 50 kullanıcı | `backend/`, `frontend/`, `performance/`, `docker-compose.yml` |
| **C2** | Versiyonlu, kaynak belgeli Türkiye emisyon faktörü kayıt defteri | ≥ 30 faktör; %100 kaynak, yıl, birim, belirsizlik sınıfı; JSON Schema doğrulaması | `factors/v2024.1/`, `factors/v2023.1/`, `factors/schema/` |
| **C3** | Şeffaf hesaplama motoru (kalem bazlı döküm + düşük/merkez/yüksek belirsizlik aralığı) | ≥ 50 elle hesaplanmış referans vaka (±%1 tolerans), ≥ %80 test kapsamı | `backend/app/engine/`, `backend/tests/`, `data/reference_cases.csv` |
| **C4** | Tasarruf miktarına göre sıralanmış öneriler ve "Ya şöyle yapsam?" (What-If) simülatörü | Her öneride tahmini tCO₂e tasarrufu + akademik kaynak; kullanıcı fayda puanı ≥ %70 (4–5/5) | `backend/app/engine/recommendations.py`, Frontend What-If paneli |
| **C5** | Persona tabanlı çapraz-hesaplayıcı tutarlılık kıyaslaması (Benchmark) | ≥ 5 Türkiye personası × ≥ 3 yerleşik hesaplayıcı; MAD raporlu + fark açıklamalı | `benchmarks/personas/`, `benchmarks/run_benchmark.py` |
| **C6** | Çift dilli (TR/EN), erişilebilir arayüz ve kullanıcı testi | SUS ≥ 68 (n ≥ 15), Lighthouse Accessibility ≥ 90 | `frontend/src/i18n/`, `docs/USER_STUDY_PROTOCOL.md` |
| **C7** | KVKK (6698) uyumlu gizlilik odaklı tasarım (Privacy-by-Design) | Anonim mod, veri dışa aktarma (JSON), hesap/veri silme, OWASP ZAP 0 yüksek bulgu | `backend/app/api/privacy.py`, `docs/PRIVACY_KVKK.md`, CI ZAP işi |

---

## 2. Kapsam Dışı (Non-Goals) — Scope Creep Kontrol Notları
Proposal'da açıkça dışlananlar (Midterm'de dondurulacak):
- Native mobil uygulama yok (responsive web yeterli).
- Kurumsal Scope 1–3 / ISO 14064 raporlaması yok.
- Karbon denkleştirme (offset) pazarı veya ödeme sistemi yok.
- Banka / akıllı sayaç / IoT otomatik veri çekimi ve ML tahmini yok.
- Giyim/elektronik gibi satın alınan ürünlerin detaylı LCA hesabı yok.
- Sıfırdan ulusal emisyon faktörü türetme yok (resmi yayınlanmış faktörler versiyonlanarak kullanılır).

---

## 3. İş Bölümü (Work Breakdown Structure — WBS)

Tek kişilik ekip olduğu için paralel iş yükünü minimize eden 7 iş paketine (WP) bölünmüştür:

### WP1 — Analiz, Gereksinimler ve Mimari (Hafta 1–2 | Kapı: Proposal Approval)
- [x] SRS v1 ve MoSCoW önceliklendirme (`docs/SRS.md`)
- [x] Sistem mimarisi ve veri akış diyagramları (`docs/PRIVACY_KVKK.md`, `docs/METHODOLOGY.md`)
- [x] Monorepo klasör yapısı ve Git branch stratejisi (`main`, `dev`, `feat/*`)
- [ ] Danışman onayı (Proposal Approval imzası)

### WP2 — Emisyon Faktörü Kayıt Defteri & Matematiksel Model (Hafta 2–4)
- [x] JSON Schema tasarımı (`factors/schema/emission_factors.schema.json`)
- [x] `v2024.1` kayıt defteri (38 Türkiye odaklı faktör: EVÇED 2022 verisi, IPCC 2006/2019, DESNZ/DEFRA 2024, Poore & Nemecek 2018)
- [x] `v2023.1` kayıt defteri (EVÇED 2021 verisi — versiyon değişimi ablasyon testi için)
- [x] CC BY 4.0 lisans ve kaynak dokümantasyonu (`factors/README.md`)
- [ ] Danışman ile faktör kaynaklarının gözden geçirilmesi

### WP3 — İzole Hesaplama Motoru, Belirsizlik ve Öneri Sistemi (Hafta 3–5)
- [x] Web katmanından bağımsız saf Python hesaplama motoru (`backend/app/engine/`)
- [x] 5 kategori: Ulaşım (araç yakıt türleri + EV şebeke bağlı + toplu taşıma + uçuş), Elektrik (kWh veya TL fatura), Isınma (Doğalgaz m³/TL + LPG + Kömür + Odun), Beslenme (diyet profili veya haftalık porsiyon), Atık (geri dönüşüm + kompost indirimi)
- [x] Kalem bazlı formül & kaynak izlenebilirliği (traceability)
- [x] Belirsizlik yayılımı (düşük / merkez / yüksek aralık — hem RSS/quadrature hem doğrusal sınırlar)
- [x] Tasarruf miktarına (tCO₂e/yıl) göre sıralı kişiselleştirilmiş öneriler + dinamik What-If yeniden hesaplama

### WP4 — FastAPI Backend, Veritabanı, KVKK ve Dışa Aktarım (Hafta 4–6)
- [x] FastAPI REST API + otomatik OpenAPI/Swagger (`/docs`, `/openapi.json`)
- [x] Anonim hesaplama endpoint'i (`POST /api/v1/calculate`) — veritabanına hiçbir kişisel veri yazmaz
- [x] JWT kimlik doğrulama + opsiyonel geçmiş kaydı (`SQLAlchemy 2.0` + `Alembic` + PostgreSQL / SQLite)
- [x] CSV ve PDF rapor dışa aktarımı (`ReportLab` + salt-metin fallback)
- [x] KVKK Madde 11 veri dışa aktarma (`GET /api/v1/privacy/export`) ve silme (`DELETE /api/v1/privacy/account`)
- [x] Opsiyonel OSRM / OpenRouteService rota mesafesi yardımcısı + manuel giriş yedeği

### WP5 — Çift Dilli (TR/EN) React Frontend (Hafta 5–8 | Kapı: Midterm Review)
- [x] Vite + React 18 + TypeScript + Tailwind CSS kurulumu
- [x] `react-i18next` ile tam Türkçe / İngilizce dil desteği
- [x] React Hook Form + Zod doğrulamalı 5 adımlı veri giriş sihirbazı (TL fatura / kWh / m³ geçişli)
- [x] Tek tıkla Türkiye persona yükleyici ve faktör versiyon seçici
- [x] Sonuç panosu: Recharts kategori dağılımı, belirsizlik aralığı çubuğu, Türkiye ortalaması & 2050 hedefi karşılaştırması
- [x] Şeffaf hesaplama dökümü tablosu (formül + faktör + yıl + kaynak + belirsizlik sınıfı)
- [x] İnteraktif What-If simülatörü (önerileri seçip canlı düşüşü görme)
- [x] Faktör Kayıt Defteri Gezgini + KVKK Gizlilik Merkezi + Geçmiş ekranı

### WP6 — Testler, Kıyaslama (Benchmark) ve Performans (Hafta 8–12 | Kapı: Pre-Final)
- [x] 55 elle hesaplanmış referans vaka (`data/reference_cases.csv` + `backend/tests/test_reference_cases.py`)
- [x] Hypothesis property-based testler (`backend/tests/test_properties.py`)
- [x] FastAPI entegrasyon testleri (`backend/tests/test_api.py`)
- [x] Playwright E2E test paketi (`frontend/e2e/calculator.spec.ts`)
- [x] 5 Türkiye personası × 3 yerleşik hesaplayıcı benchmark betiği + ablasyon tablosu (`benchmarks/run_benchmark.py`)
- [x] Locust yük testi (`performance/locustfile.py` — 50 eşzamanlı kullanıcı, p95 < 300 ms)
- [x] GitHub Actions CI/CD + OWASP ZAP baseline güvenlik taraması (`.github/workflows/ci.yml`)

### WP7 — Kullanıcı Çalışması, Canlıya Alma ve Tez Yazımı (Hafta 10–14 | Kapı: Final Defense)
- [x] SUS kullanılabilirlik çalışma protokolü ve istatistik analiz betiği (`docs/USER_STUDY_PROTOCOL.md`, `benchmarks/analyze_sus.py`)
- [x] Docker Compose + Nginx reverse proxy + HTTPS şablonu (`docker-compose.yml`, `infra/nginx/nginx.conf`)
- [ ] En az 15 üniversite gönüllüsü ile SUS anketi yürütme (Hafta 9–11)
- [ ] Canlı VPS / Render / Hetzner yayını ve Lighthouse denetimi (≥ 90 erişilebilirlik)
- [ ] Final tez raporu, demo video kaydı ve savunma sunumu (Hafta 13–14)

---

## 4. Teknik Mimari ve Tasarım Kararları (Notlar)

1. **Hesaplama Motorunun İzolasyonu:** `backend/app/engine/` modülü FastAPI veya SQLAlchemy'e **hiç bağımlı değildir** (saf Python standart kütüphanesi ile çalışır). Böylece hem birim testleri milisaniyeler içinde koşar, hem de benchmark betikleri web sunucusu açmadan doğrudan motoru çağırabilir.
2. **Belirsizlik Yayılımı (Uncertainty Propagation):**
   - Her faktörün `low`, `medium` veya `high` belirsizlik sınıfı ve yüzde aralığı (`-u_low%`, `+u_high%`) vardır.
   - Bağımsız kalemler için toplam belirsizlik hem **kareler toplamının karekökü (RSS / quadrature)** hem de muhafazakâr **doğrusal toplam** olarak hesaplanabilir; varsayılan olarak istatistiksel RSS ($\sqrt{\sum (\Delta E_i)^2}$) ana aralıkta sunulur ve kategori bazlı aralıklar şeffaf biçimde gösterilir.
3. **Türkiye Elektrik Faktörleri (EVÇED):**
   - EVÇED (Doc. `ETKB-EVÇED-FRM-042 Rev.01`, Mart 2024, 2022 verisi) üretim bazlı (`0.438 tCO₂/MWh`) ve tüketim noktası (`0.442–0.474 tCO₂/MWh`, alçak gerilim mesken için `0.474 kgCO₂e/kWh`) değerlerini ayrı yayınlar.
   - Sistem varsayılan olarak mesken alçak gerilim tüketim noktası faktörünü (`0.474 kgCO₂e/kWh`) kullanır; ancak kullanıcı şeffaflık ayarlarından üretim bazlı (`0.438`), orta gerilim (`0.453`), önceki yıl (`v2023.1`) veya düşük karbon senaryosuna geçerek ablasyon etkisini anında görebilir.
4. **Fatura Bazlı (TL) Giriş Kolaylığı:**
   - Kullanıcılar elektrik kWh veya doğalgaz m³ tüketimini bilmeyebilir. EPDK 2024/2025 mesken kademeli ortalama birim fiyatları (varsayılan düzenlenebilir katsayı ile) kullanılarak TL fatura tutarından tahmini kWh/m³ dönüşümü yapılır ve bu dönüşümün ek belirsizlik taşıdığı kullanıcıya açıkça belirtilir.
5. **Yerel Geliştirme Ortamı Notu (Bu Bilgisayar):**
   - Şu an bu bilgisayarda Python `3.15.2` (`C:\Users\Namık\AppData\Local\Python\pythoncore-3.15-64\python.exe`) kurulu.
   - Projeyi tam yerel çalıştırmak için **Node.js 20 LTS**, **Git** ve **Docker Desktop** kurulması önerilir; ardından tek komutla `docker compose up --build` ile PostgreSQL + Redis + Backend + Frontend ayağa kalkar.
   - Python tarafında `pip install -r backend/requirements.txt` ve frontend tarafında `npm install && npm run dev` ile Docker olmadan da doğrudan çalıştırılabilir (backend PostgreSQL yoksa otomatik SQLite'a geçer).

---

## 5. Risk Takibi ve Önlemler

- **Risk:** EVÇED yeni yıl (2023/2024 verisi) emisyon faktörü yayınlarsa ne olacak?  
  **Önlem:** `factors/v2025.1/` klasörü eklemek yeterli; kod değişikliği gerekmez.
- **Risk:** Poore & Nemecek beslenme verileri küresel ortalamadır, Türkiye mutfağına özgü sapma olabilir.  
  **Önlem:** Tüm gıda faktörleri `high` belirsizlik sınıfı (±%30–%45) ile etiketlenir ve tez raporunda sınırlılık olarak belirtilir.
- **Risk:** 15 katılımcılı SUS çalışması son haftaya kalırsa yetişmeyebilir.  
  **Önlem:** Hafta 8 Midterm sonrası erken duyuru ile İstanbul Aydın Üniversitesi öğrenci gruplarından gönüllü toplanmalı (`docs/USER_STUDY_PROTOCOL.md` hazır).
