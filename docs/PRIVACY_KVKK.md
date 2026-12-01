# Privacy-by-Design & KVKK (Law No. 6698) Compliance

## 1. Data-Flow Diagram

```mermaid
flowchart LR
    U[User Browser TR/EN] -->|HTTPS| N[Nginx Reverse Proxy]
    N -->|/api/v1/calculate<br/>Anonymous Mode| API[FastAPI Backend]
    API -->|Stateless In-Memory| ENG[Pure Python Calculation Engine]
    ENG -->|JSON / CSV / PDF| U

    U -->|Optional Sign-In +<br/>Explicit KVKK Consent| AUTH[JWT Auth Service]
    AUTH -->|Minimal Profile:<br/>email, hash, lang| DB[(PostgreSQL)]
    API -->|Optional Save /<br/>KVKK Export / Erase| DB
```

## 2. Aydınlatma Metni (Türkçe Özet — 6698 Sayılı KVKK)

1. **Veri Sorumlusu:** Kişisel Karbon Ayak İzi Hesaplama Web Sistemi (Akademik Bitirme Projesi, İstanbul Aydın Üniversitesi).
2. **Anonim Kullanım İlkesi (Veri Minimizasyonu):** Hesaplayıcı, varsayılan olarak **Anonim Modda** çalışır. Anonim modda girilen ulaşım, enerji, beslenme ve atık verileri yalnızca hesaplama süresince bellekte işlenir; veritabanına kaydedilmez ve üçüncü taraflarla paylaşılmaz.
3. **İsteğe Bağlı Hesap Açma ve İşlenen Veriler:** Kullanıcı yalnızca geçmiş hesaplamalarını karşılaştırmak amacıyla açık rıza vererek hesap oluşturduğunda; e-posta adresi, PBKDF2-SHA256 özetlenmiş parola, tercih edilen dil ve kullanıcının bizzat kaydettiği hesaplama anlık görüntüleri saklanır.
4. **KVKK Madde 11 Hakları (Uygulama İçi Teknik Karşılıkları):**
   - **Bilgi ve Veri Taşınabilirliği:** Kullanıcılar `GET /api/v1/privacy/export` veya *Geçmiş & KVKK* ekranından tüm verilerini JSON olarak indirebilir.
   - **Silme ve Yok Etme Hakkı (Madde 7):** Kullanıcılar `DELETE /api/v1/privacy/account` veya *Hesabımı Kalıcı Olarak Sil* düğmesi ile hesabını ve tüm geçmiş kayıtlarını (CASCADE delete) anında ve geri döndürülemez şekilde silebilir.

## 3. Privacy Notice (English Summary)

- **Anonymous by Default:** Zero personal data is stored when running calculations, What-If simulations, or CSV/PDF exports without signing in.
- **Explicit Consent:** Creating an optional account requires explicit KVKK checkbox consent (`kvkk_accepted: true`, enforced server-side).
- **Zero Tracking:** No third-party advertising trackers, cookies, or analytics scripts are embedded.
- **Data Minimization & Erasure:** Users can download all stored records in JSON format and permanently erase their account at any time.
