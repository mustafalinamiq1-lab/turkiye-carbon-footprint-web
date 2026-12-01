# KarbonTR — 10 Dakikalık Jüri Sunumu, Canlı Demo Koreografisi ve 15 Kritik Jüri Sorusu

**Öğrenci:** Namig Mustafayev (`B2105.010145`)  
**Danışman:** Dr. Öğr. Üyesi Selçuk Şener  
**Canlı URL:** https://karbontr-web.onrender.com  
**Demo Hesabı:** `demo@aydin.edu.tr` / `DemoKarbon2026!`  

---

## 1. 12 Slaytlık Sunum Planı (7 Dakika Anlatım + 3 Dakika Canlı Demo)

1. **Kapak:** Proje adı, öğrenci no, danışman, canlı URL + QR kod.
2. **Problem (30 sn):** Türkiye kişi başı 6,40 t vs Paris 2050 hedefi 2,00 t. Yabancı hesaplayıcıların Türkiye şebekesini %47,05 eksik ölçmesi + kara kutu + KVKK sorunu.
3. **5 Özgün Katkı (C1–C5) (45 sn):** Anonim-öncelikli KVKK, 40 faktörlü CC BY 4.0 defter, EVÇED+RSS motoru, tam yeniden hesaplamalı What-If şelalesi, 3 araçla çapraz kıyaslama.
4. **Sistem Mimarisi (45 sn):** FastAPI + Saf-Python Motor + PostgreSQL + ReportLab PDF + OSRM + HTTPS Mail + Render Cloud + GitHub CI/CD.
5. **EVÇED Şebeke Modeli & Ablasyon (45 sn):** Alçak Gerilim (0,474) vs Orta Gerilim (0,464) vs Üretim (0,440) vs AB-27 (0,251) → %47,05 hata kanıtı.
6. **Belirsizlik Yayılımı (45 sn):** IPCC Yaklaşım-1 RSS formülü $\sigma_{\text{RSS}} = \sqrt{\sum (u_i E_i)^2}$ neden doğrusal toplama göre daha gerçekçi?
7. **What-If Karar Destek Motoru (30 sn):** BEV + Çatı GES birlikte seçildiğinde doğrusal çıkarma değil tam yeniden hesaplama!
8. **KVKK 6698 Gizlilik Mimarisi (30 sn):** Varsayılan anonim mod + açık rıza + Md. 11 JSON export + Md. 7 CASCADE kalıcı silme.
9. **Doğrulama & Test Sonuçları (45 sn):** 55/55 referans vaka, Hypothesis property-based testler, %91,24 motor kapsamı, Locust p95 gecikme.
10. **Kıyaslama Matrisi (45 sn):** 5 Türkiye personası × 3 uluslararası araç → Carbon Footprint Ltd. ile **MAD = 0,315 t**.
11. **DevSecOps & OWASP ZAP (30 sn):** Yeşil GitHub Actions CI/CD, 0 High/Medium OWASP ZAP bulgusu, Nginx CSP sertleştirme.
12. **Canlı Demo & Sonuç (3 dk):** Doğrudan https://karbontr-web.onrender.com üzerinde canlı gösterim!

---

## 2. 3 Dakikalık Kusursuz Canlı Demo Koreografisi

Sunum öncesi tarayıcıda https://karbontr-web.onrender.com sekmesini açık tutun (Render ücretsiz uyku modundan uyanmış olsun):

1. **Anonim Hesaplama (30 sn):**
   - Üstten **"Ankara Aile"** ve **"Anadolu (LPG+Kömür)"** personalarına tıklayın → 60fps animasyonlu KPI sayaçlarının, dinamik auranın, Donut grafiğinin ve RSS güven bandının anında değiştiğini gösterin.
   - Ulaşım sekmesinde **"Beşiktaş ↔ İAÜ Florya"** OSRM rota butonuna basın → gerçek karayolu mesafesinin hesaplanıp otomobil tüketimine yansıdığını gösterin.
2. **What-If Şelale Simülatörü — Klavyeden `2` tuşuna basın (30 sn):**
   - 2–3 aksiyon seçin → SVG **Waterfall (Şelale)** grafiğinde yıllık ayak izinin Paris 2050 hedefine (2,0 t) nasıl yaklaştığını gösterin.
3. **Şeffaflık & 40 Faktör Defteri — Klavyeden `3` ve `4` tuşlarına basın (30 sn):**
   - Hesaplama Dökümünde bir satıra tıklayın → sağdan açılan **Faktör & Kaynak İnceleyici** çekmecesinde formül, EVÇED/DESNZ atfı ve belirsizlik sınıfını gösterin.
4. **Tez & Metodoloji Canlı Ablasyon Ekranı — Klavyeden `6` tuşuna basın (30 sn):**
   - Canlı **EVÇED vs AB-27 Şebeke Ablasyonu** grafiğini ve **RSS vs Doğrusal Belirsizlik** kartını jüriye gösterin.
5. **Komut Paleti (`Ctrl + K`) + Türkçe PDF + Bulut Veritabanı & KVKK (60 sn):**
   - `Ctrl + K` ile Komut Paletini açın → **"PDF"** yazıp Enter'a basın (Türkçe karakterli ReportLab PDF indirilir).
   - **Giriş / Kayıt → Jüri Demo Girişi (`demo@aydin.edu.tr`)** yapın → `5` tuşuna basarak PostgreSQL'den gelen 4 aylık düşüş trendini (`6,48 t → 2,46 t`), **KVKK JSON İndir** ve üst bardaki **Çıkış Yap** akışını gösterin.

---

## 3. Jüri Tarafından Sorulabilecek 15 Zor Soru ve Net Cevapları

1. **S: Neden mevcut uluslararası hesaplayıcılar yerine yeni bir sistem geliştirdiniz?**  
   **C:** Canlı ablasyon testimizde kanıtladığımız üzere AB-27 şebeke faktörü Türkiye'nin EVÇED alçak gerilim faktörüne (0,474) göre elektrik emisyonlarını %47,05 düşük hesaplıyor. Ayrıca dolmuş, tüplü LPG, konut kömürü, belirsizlik aralığı ve KVKK uyumu yabancı araçlarda bulunmuyor.
2. **S: Neden doğrusal toplam yerine RSS (Kareler Toplamı) belirsizlik yayılımı kullandınız?**  
   **C:** IPCC 2006 Yaklaşım-1'e göre farklı kategorilerdeki faktör hataları istatistiksel olarak bağımsızdır. Tüm hataların aynı anda en kötü yönde birleştiğini varsayan doğrusal toplam bandı yapay olarak şişirir; RSS ise gerçekçi %95 güven aralığı sunar. Yine de şeffaflık için her ikisini birden hesaplayıp karşılaştırıyoruz.
3. **S: EVÇED yeni bir yıllık emisyon faktörü yayımlarsa kod değişmek zorunda mı?**  
   **C:** Hayır. Faktörler koddan tamamen izole edilmiş versiyonlu JSON kayıt defterinde (`factors/v2024.1`, `v2023.1`) tutulur ve JSON Schema Draft 2020-12 ile doğrulanır. Yeni bir klasör (`v2025.1`) eklemek yeterlidir; eski kayıtlar kendi sürümüyle tekrarlanabilir kalır.
4. **S: Kullanıcı elektrik sayacını (kWh) bilmiyor, sadece TL faturasını biliyorsa ne oluyor?**  
   **C:** Güncel EPDK mesken ortalama tarifesiyle TL→kWh dönüşümü yapılır ve tarife kademesi/fiyat değişimi riskini yansıtmak için kalem belirsizliğine otomatik olarak `+%10` ek hata payı eklenir.
5. **S: What-If simülatörünüz neden basit çıkarma yapmıyor?**  
   **C:** Çünkü aksiyonlar etkileşimlidir. Örneğin kullanıcı hem elektrikli araca (BEV) geçip hem de çatı GES/yeşil tarife seçerse BEV'in emisyonu şebekeye bağlı olarak düşer. Bu yüzden seçilen tüm aksiyonları girdi modeline uygulayıp çekirdek motoru baştan çalıştırıyoruz.
6. **S: Hesaplama motorunun doğruluğunu nasıl kanıtladınız?**  
   **C:** 55 elle hesaplanmış referans vaka (`data/reference_cases.csv`) ±%0,01 altında geçti, Hypothesis ile 60+ rastgele profilde matematiksel değişmezler (monotonluk, pozitiflik) doğrulandı ve motor test kapsamı %91,24 olarak ölçüldü.
7. **S: WWF-UK ile fark neden 1,405 t iken Carbon Footprint Ltd. ile sadece 0,315 t?**  
   **C:** Carbon Footprint Ltd. de bizim gibi süreç-tabanlı (bottom-up) model kullanır. WWF-UK ise harcama-tabanlı MRIO modeliyle kamu altyapısı, sağlık, giyim gibi dolaylı tedarik zinciri emisyonlarını da ekler; bu fark sistematik sınır farkıdır, hata değildir.
8. **S: KVKK 6698 uyumunu teknik olarak nasıl sağladınız?**  
   **C:** Üç katmanda: (1) Varsayılan Anonim Modda sunucuya sıfır kayıt, (2) Kayıt olurken zaman damgalı açık rıza (`kvkk_consent_at`), (3) Madde 11 kapsamında tüm veriyi JSON dışa aktarma (`GET /api/v1/privacy/export`) ve Madde 7 kapsamında kullanıcı + tüm geçmişini veritabanından `CASCADE` ile kalıcı silme (`DELETE /api/v1/privacy/account`).
9. **S: OSRM dış rota servisi çökerse veya zaman aşımına uğrarsa uygulama kilitlenir mi?**  
   **C:** Hayır. `routing.py` modülünde kısa zaman aşımıyla OSRM sorgulanır; erişilemezse otomatik olarak Haversine büyük daire mesafesi × 1,28 karayolu dolambaç katsayısıyla kesintisiz yedek hesaplama devreye girer.
10. **S: Güvenlik açıklarını nasıl test ettiniz?**  
    **C:** GitHub Actions CI/CD hattında uygulama Docker ile ayağa kaldırılıp resmi OWASP ZAP konteyneriyle taranmaktadır. Nginx üzerinde `server_tokens off`, CSP ve güvenlik başlıkları sertleştirilmiş, 0 Yüksek ve 0 Orta bulgu ile geçilmiştir. Parolalar PBKDF2-SHA256 ile özetlenir, oturumlar süreli JWT ile yönetilir.
11. **S: Render ücretsiz katmanda SMTP portları kapalıyken gerçek e-posta doğrulamasını nasıl çözdünüz?**  
    **C:** Render'ın 25/465/587 giden SMTP portlarını engellemesi nedeniyle mimariyi çoklu HTTPS sağlayıcı (443 portu) destekleyecek şekilde tasarladık: Evrensel HTTPS Gmail Relay (`MAIL_WEBHOOK_URL`), Brevo API, Resend API ve SMTP öncelik sırasıyla desteklenir; canlıda yapılandırılmış sağlayıcı varsa önizleme kodu asla ekrana sızdırılmaz.
12. **S: Neden hem vanilla Pro Studio hem de React 18/TypeScript ön yüz var?**  
    **C:** FastAPI üzerinden sıfır gecikmeli tek konteyner dağıtımı için `backend/static` altında hafif ve ultra-hızlı stüdyo arayüzü sunulurken, bileşen-tabanlı modern SPA mimarisi ve Playwright E2E testleri `frontend/src/` altında React 18 + Vite + TypeScript ile tam senkronize geliştirilmiştir ve CI'da her commit'te derlenir.
13. **S: Elektrikli araç (BEV) Türkiye'de gerçekten benzinden daha mı temiz?**  
    **C:** Evet. EVÇED alçak gerilim faktörü (0,474 kg/kWh) × 0,175 kWh/km ≈ **0,085 kgCO₂e/km** eder; benzinli araç (0,171 kg/km) ile kıyaslandığında Türkiye şebekesinde dahi yaklaşık %50 daha düşük sürüş emisyonu üretir; çatı GES ile sıfıra yaklaşır.
14. **S: Yüksek yük altında sistemin performansı nasıldır?**  
    **C:** Çekirdek motor saf Python ve durumsuz (stateless) olduğundan hesaplama milisaniye düzeyindedir; Locust yük testi sonuçları `performance/LOAD_TEST_REPORT.md` raporunda p50/p95 gecikme ve RPS metrikleriyle belgelenmiştir.
15. **S: Projenin en büyük kısıtı nedir ve sonraki sürümde ne eklenebilir?**  
    **C:** Şu an mal/hizmet satın alımı (giyim, elektronik — Kapsam 3 dolaylı tüketim) bilinçli olarak süreç-tabanlı sınır dışında bırakılmıştır; ileride TÜİK hane harcama katsayılarıyla opsiyonel bir 6. kategori ve e-fatura QR/PDF okuyucu eklenebilir.
