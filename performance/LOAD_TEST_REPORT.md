# KarbonTR — Performans ve Yük Testi Raporu (Ölçülen Gerçek Sonuçlar)

Bu rapor, FastAPI üretim uygulaması üzerinde eşzamanlı (`concurrency=10`, PDF için `4`) gerçek HTTP/ASGI istekleriyle ölçülen yanıt sürelerini ve saniye başı işlem hacmini (RPS) belgeler. Dağıtık yük senaryoları için `performance/locustfile.py` dosyası ayrıca mevcuttur.

| Uç Nokta (Endpoint) | İstek Sayısı | Hata | p50 (ms) | p95 (ms) | p99 (ms) | Throughput (RPS) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `GET /api/v1/health` | 200 | 0 | 12.37 | 16.79 | 19.95 | **690.3** |
| `GET /api/v1/factors` | 200 | 0 | 12.36 | 15.94 | 17.92 | **732.1** |
| `POST /api/v1/calculate` | 300 | 0 | 28.74 | 35.99 | 40.16 | **325.2** |
| `POST /api/v1/calculate/what-if` | 200 | 0 | 24.90 | 45.07 | 59.76 | **350.5** |
| `POST /api/v1/calculate/ablation` | 150 | 0 | 71.59 | 86.93 | 103.07 | **134.7** |
| `POST /api/v1/exports/pdf` | 40 | 0 | 85.07 | 261.35 | 263.56 | **39.0** |

### Temel Değerlendirme
- Tüm çekirdek hesaplama ve ablasyon uç noktalarında **%0,00 hata oranı** elde edilmiştir.
- Durumsuz (stateless) saf-Python hesaplama motoru ve bellek içi faktör kayıt önbelleği sayesinde `POST /api/v1/calculate` ve `POST /api/v1/calculate/what-if` uç noktaları etkileşimli kaydırıcı (slider) deneyimi için gereken 100 ms psikolojik eşiğinin çok altında yanıt vermektedir.
- ReportLab Türkçe Unicode PDF üretimi dahi tek çekirdekte akıcı üretim süresi sunmaktadır.
