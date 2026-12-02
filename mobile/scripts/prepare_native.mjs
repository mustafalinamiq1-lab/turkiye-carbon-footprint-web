/* Automated native Android & iOS configuration injector for KarbonTR PRO Capacitor builds */
import fs from "node:fs";
import path from "node:path";

const target = process.argv[2] || "android";
const root = process.cwd();

if (target === "android") {
  const mainDir = path.join(root, "android", "app", "src", "main");
  const pkgDir = path.join(mainDir, "java", "com", "karbontr", "pro", "widget");
  const layoutDir = path.join(mainDir, "res", "layout");
  const xmlDir = path.join(mainDir, "res", "xml");

  fs.mkdirSync(pkgDir, { recursive: true });
  fs.mkdirSync(layoutDir, { recursive: true });
  fs.mkdirSync(xmlDir, { recursive: true });

  fs.copyFileSync(
    path.join(root, "android-widget", "KarbonTRWidgetProvider.kt"),
    path.join(pkgDir, "KarbonTRWidgetProvider.kt")
  );
  fs.copyFileSync(
    path.join(root, "android-widget", "karbontr_widget.xml"),
    path.join(layoutDir, "karbontr_widget.xml")
  );
  fs.copyFileSync(
    path.join(root, "android-widget", "karbontr_widget_info.xml"),
    path.join(xmlDir, "karbontr_widget_info.xml")
  );

  // Copy custom Carbon-K icon into mipmap folders if available
  const srcIcon = path.join(root, "..", "backend", "static", "icons", "icon-512.png");
  if (fs.existsSync(srcIcon)) {
    for (const d of ["mipmap-hdpi", "mipmap-mdpi", "mipmap-xhdpi", "mipmap-xxhdpi", "mipmap-xxxhdpi"]) {
      const targetDir = path.join(mainDir, "res", d);
      if (fs.existsSync(targetDir)) {
        fs.copyFileSync(srcIcon, path.join(targetDir, "ic_launcher.png"));
        fs.copyFileSync(srcIcon, path.join(targetDir, "ic_launcher_round.png"));
      }
    }
  }

  // Inject GPS, Notification permissions & AppWidget receiver into AndroidManifest.xml
  const manifestPath = path.join(mainDir, "AndroidManifest.xml");
  if (fs.existsSync(manifestPath)) {
    let xml = fs.readFileSync(manifestPath, "utf8");
    const perms = [
      '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />',
      '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />',
      '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
    ];
    for (const p of perms) {
      if (!xml.includes(p)) {
        xml = xml.replace("<application", `    ${p}\n    <application`);
      }
    }
    if (!xml.includes("KarbonTRWidgetProvider")) {
      const receiver = `
        <receiver
            android:name=".widget.KarbonTRWidgetProvider"
            android:exported="true"
            android:label="KarbonTR Canlı Hava &amp; Yürüyüş">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/karbontr_widget_info" />
        </receiver>
    </application>`;
      xml = xml.replace("</application>", receiver);
    }
    fs.writeFileSync(manifestPath, xml, "utf8");
  }

  // Enable Kotlin plugin in android/app/build.gradle if needed for KarbonTRWidgetProvider.kt
  const appGradle = path.join(root, "android", "app", "build.gradle");
  if (fs.existsSync(appGradle)) {
    let g = fs.readFileSync(appGradle, "utf8");
    if (!g.includes("kotlin-android") && !g.includes("org.jetbrains.kotlin.android")) {
      // Keep Java-compatible if kotlin plugin isn't wired in root gradle; remove .kt if root lacks kotlin
      const rootGradle = path.join(root, "android", "build.gradle");
      const rootContent = fs.existsSync(rootGradle) ? fs.readFileSync(rootGradle, "utf8") : "";
      if (!rootContent.includes("kotlin-gradle-plugin")) {
        // Generate pure Java AppWidgetProvider equivalent so Gradle builds cleanly without extra plugins!
        fs.unlinkSync(path.join(pkgDir, "KarbonTRWidgetProvider.kt"));
        const javaCode = `package com.karbontr.pro.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

public class KarbonTRWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        new Thread(() -> {
            String district = "Kadıköy, İstanbul";
            String metric = "16.5°C · EAQI 26 (İyi)";
            String walk = "Yürüyüş: Moda Sahili & Yoğurtçu Parkı";
            String grade = "A";
            try {
                URL url = new URL("https://karbontr-web.onrender.com/api/v1/live/widget-summary?district=istanbul-kadikoy");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setConnectTimeout(5000);
                conn.setReadTimeout(5000);
                if (conn.getResponseCode() == 200) {
                    BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) sb.append(line);
                    br.close();
                    JSONObject j = new JSONObject(sb.toString());
                    district = j.optString("district", "Kadıköy") + ", " + j.optString("province", "İstanbul");
                    metric = j.optDouble("temp_c", 16.5) + "°C · EAQI " + j.optInt("eaqi", 26) + " (" + j.optString("aqi_label", "İyi") + ")";
                    walk = "Yürüyüş: " + j.optString("best_spot_name", "Park Rotası") + " (" + j.optDouble("best_spot_km", 1.2) + " km)";
                    grade = j.optString("aqi_grade", "A");
                }
            } catch (Exception ignored) {}

            Intent openIntent = new Intent(Intent.ACTION_VIEW, Uri.parse("https://karbontr-web.onrender.com/canli-konum"));
            PendingIntent pending = PendingIntent.getActivity(context, 0, openIntent, PendingIntent.FLAG_IMMUTABLE);

            for (int widgetId : appWidgetIds) {
                RemoteViews views = new RemoteViews(context.getPackageName(),
                    context.getResources().getIdentifier("karbontr_widget", "layout", context.getPackageName()));
                views.setTextViewText(context.getResources().getIdentifier("wgt_grade", "id", context.getPackageName()), grade);
                views.setTextViewText(context.getResources().getIdentifier("wgt_district", "id", context.getPackageName()), district);
                views.setTextViewText(context.getResources().getIdentifier("wgt_metric", "id", context.getPackageName()), metric);
                views.setTextViewText(context.getResources().getIdentifier("wgt_walk", "id", context.getPackageName()), walk);
                views.setOnClickPendingIntent(context.getResources().getIdentifier("wgt_root", "id", context.getPackageName()), pending);
                appWidgetManager.updateAppWidget(widgetId, views);
            }
        }).start();
    }
}
`;
        fs.writeFileSync(path.join(pkgDir, "KarbonTRWidgetProvider.java"), javaCode, "utf8");
      }
    }
  }
  console.log("Android native project + AppWidget prepared cleanly.");
} else if (target === "ios") {
  const plistPath = path.join(root, "ios", "App", "App", "Info.plist");
  if (fs.existsSync(plistPath)) {
    let plist = fs.readFileSync(plistPath, "utf8");
    const additions = `
\t<key>NSLocationWhenInUseUsageDescription</key>
\t<string>Bulunduğunuz ilçenin canlı hava kalitesini ve yakın yürüyüş rotalarını göstermek için konum izni gerekir.</string>
\t<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
\t<string>Gün sonu ziyaret ettiğiniz konumların hava kalitesi raporunu oluşturmak için konum izni gerekir.</string>
</dict>`;
    if (!plist.includes("NSLocationWhenInUseUsageDescription")) {
      plist = plist.replace("</dict>", additions);
      fs.writeFileSync(plistPath, plist, "utf8");
    }
  }
  console.log("iOS native project Info.plist permissions prepared cleanly.");
}
