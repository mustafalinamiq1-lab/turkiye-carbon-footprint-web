# KarbonTR PRO — App Store (iOS) & Google Play Store (Android) Yayın Rehberi

Bu klasör (`mobile/`), **KarbonTR PRO** web platformunu doğrudan **Apple App Store** ve **Google Play Store**'da yayınlanabilir yerel (native) mobil uygulamaya dönüştüren hazır **Capacitor 6 + iOS WidgetKit (Kilit Ekranı Widget'ı) + Android AppWidget** paketini içerir.

## 1. Anında Kurulum (Mağaza Beklemeden PWA)
- **Android (Chrome):** `https://karbontr-web.onrender.com/canli-konum` sayfasını açın → **"Uygulamayı Telefona Kur"** butonuna dokunun.
- **iPhone (Safari):** `https://karbontr-web.onrender.com/canli-konum` → Paylaş simgesi → **"Ana Ekrana Ekle"**.

## 2. Google Play Store (.AAB) Derleme Adımları
1. Node.js 20+ ve Android Studio kurulu bir bilgisayarda:
   ```bash
   cd mobile
   npm install
   npm run cap:add:android
   npm run cap:sync
   ```
2. `mobile/android-widget/KarbonTRWidgetProvider.kt` ve `karbontr_widget.xml` dosyalarını `android/app/src/main/` altına ekleyin ve `AndroidManifest.xml` içine `AppWidgetProvider` alıcısını kaydedin.
3. `npm run cap:open:android` ile Android Studio'da açıp **Build → Generate Signed Bundle (.aab)** ile imzalayın.
4. Google Play Console ($25 tek seferlik geliştirici hesabı) üzerinden `.aab` paketini yükleyip yayınlayın.

## 3. Apple App Store (.IPA) & iOS Kilit Ekranı WidgetKit Adımları
1. Mac (Xcode 15+) veya **Codemagic** bulut macOS derleyicisi üzerinde:
   ```bash
   cd mobile
   npm install
   npm run cap:add:ios
   npm run cap:sync
   npm run cap:open:ios
   ```
2. Xcode'da **File → New → Target → Widget Extension** ekleyip `mobile/ios-widget/KarbonTRWidget.swift` kodunu yapıştırın.
3. Hem ana uygulamaya hem Widget Extension hedefine `group.com.karbontr.pro` **App Group** ve `NSLocationWhenInUseUsageDescription` + `NSLocationAlwaysAndWhenInUseUsageDescription` izinlerini ekleyin.
4. Apple Developer hesabı ($99/yıl) ile **Product → Archive → Distribute App** adımıyla App Store Connect'e gönderin.

## 4. Canlı Widget & Konum API Uç Noktaları
- **Widget Özeti (iOS WidgetKit & Android AppWidget):** `GET https://karbontr-web.onrender.com/api/v1/live/widget-summary?lat=40.99&lon=29.02`
- **İlçe Canlı Hava, EAQI & En Temiz Yürüyüş Alanı:** `GET https://karbontr-web.onrender.com/api/v1/live/location-intel?lat=40.99&lon=29.02`
- **Gün Sonu Ziyaret Edilen Konumlar Kalite Raporu:** `POST https://karbontr-web.onrender.com/api/v1/live/daily-report`
