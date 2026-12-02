package com.karbontr.pro.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

class KarbonTRWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        val prefs = context.getSharedPreferences("karbontr_prefs", Context.MODE_PRIVATE)
        val lat = prefs.getString("last_lat", "40.9909")
        val lon = prefs.getString("last_lon", "29.0293")

        thread {
            var district = "Kadıköy, İstanbul"
            var metric = "16.5°C · EAQI 26 (İyi)"
            var walk = "Yürüyüş: Caddebostan Sahil"
            var grade = "A"

            try {
                val conn = URL("https://karbontr-web.onrender.com/api/v1/live/widget-summary?lat=$lat&lon=$lon")
                    .openConnection() as HttpURLConnection
                conn.connectTimeout = 5000
                conn.readTimeout = 5000
                if (conn.responseCode == 200) {
                    val json = JSONObject(conn.inputStream.bufferedReader().readText())
                    district = "${json.optString("district")}, ${json.optString("province")}"
                    metric = "${json.optDouble("temp_c")}°C · EAQI ${json.optInt("eaqi")} (${json.optString("aqi_label")})"
                    walk = "Yürüyüş: ${json.optString("best_spot_name")} (${json.optDouble("best_spot_km")} km)"
                    grade = json.optString("aqi_grade", "A")
                }
            } catch (_: Exception) {
                // Keep cached/fallback text if offline
            }

            val openIntent = Intent(Intent.ACTION_VIEW, Uri.parse("https://karbontr-web.onrender.com/canli-konum"))
            val pending = PendingIntent.getActivity(context, 0, openIntent, PendingIntent.FLAG_IMMUTABLE)

            for (widgetId in appWidgetIds) {
                val views = RemoteViews(context.packageName, context.resources.getIdentifier("karbontr_widget", "layout", context.packageName))
                views.setTextViewText(context.resources.getIdentifier("wgt_grade", "id", context.packageName), grade)
                views.setTextViewText(context.resources.getIdentifier("wgt_district", "id", context.packageName), district)
                views.setTextViewText(context.resources.getIdentifier("wgt_metric", "id", context.packageName), metric)
                views.setTextViewText(context.resources.getIdentifier("wgt_walk", "id", context.packageName), walk)
                views.setOnClickPendingIntent(context.resources.getIdentifier("wgt_root", "id", context.packageName), pending)
                appWidgetManager.updateAppWidget(widgetId, views)
            }
        }
    }
}
