import WidgetKit
import SwiftUI

struct KarbonWidgetPayload: Codable {
    let district: String
    let province: String
    let temp_c: Double
    let condition: String
    let eaqi: Double
    let pm25: Double
    let aqi_label: String
    let aqi_grade: String
    let walk_verdict: String
    let best_spot_name: String
    let best_spot_km: Double
    let best_spot_score: Int
}

struct KarbonEntry: TimelineEntry {
    let date: Date
    let data: KarbonWidgetPayload
}

struct KarbonProvider: TimelineProvider {
    private let fallback = KarbonWidgetPayload(
        district: "Kadıköy",
        province: "İstanbul",
        temp_c: 16.5,
        condition: "Parçalı Bulutlu",
        eaqi: 26,
        pm25: 9.4,
        aqi_label: "İyi",
        aqi_grade: "A",
        walk_verdict: "Yürüyüş İçin İdeal",
        best_spot_name: "Caddebostan Sahil",
        best_spot_km: 1.4,
        best_spot_score: 92
    )

    func placeholder(in context: Context) -> KarbonEntry {
        KarbonEntry(date: Date(), data: fallback)
    }

    func getSnapshot(in context: Context, completion: @escaping (KarbonEntry) -> Void) {
        completion(KarbonEntry(date: Date(), data: fallback))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<KarbonEntry>) -> Void) {
        let shared = UserDefaults(suiteName: "group.com.karbontr.pro")
        let lat = shared?.double(forKey: "last_lat") ?? 40.9909
        let lon = shared?.double(forKey: "last_lon") ?? 29.0293
        let urlStr = "https://karbontr-web.onrender.com/api/v1/live/widget-summary?lat=\(lat)&lon=\(lon)"

        guard let url = URL(string: urlStr) else {
            completion(Timeline(entries: [KarbonEntry(date: Date(), data: fallback)], policy: .after(Date().addingTimeInterval(1800))))
            return
        }

        URLSession.shared.dataTask(with: url) { raw, _, _ in
            let parsed = raw.flatMap { try? JSONDecoder().decode(KarbonWidgetPayload.self, from: $0) } ?? fallback
            let nextRefresh = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date().addingTimeInterval(1800)
            completion(Timeline(entries: [KarbonEntry(date: Date(), data: parsed)], policy: .after(nextRefresh)))
        }.resume()
    }
}

struct KarbonTRWidgetView: View {
    @Environment(\.widgetFamily) var family
    var entry: KarbonEntry

    var body: some View {
        switch family {
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                VStack(spacing: 1) {
                    Text(entry.data.aqi_grade).font(.system(size: 16, weight: .bold))
                    Text("\(Int(entry.data.eaqi))").font(.system(size: 10, design: .monospaced))
                }
            }
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 2) {
                Text("\(entry.data.district) · \(String(format: "%.0f", entry.data.temp_c))°C")
                    .font(.system(size: 12, weight: .bold))
                    .lineLimit(1)
                Text("EAQI \(Int(entry.data.eaqi)) (\(entry.data.aqi_label))")
                    .font(.system(size: 11, design: .monospaced))
                Text(entry.data.best_spot_name)
                    .font(.system(size: 10))
                    .foregroundColor(.secondary)
                    .lineLimit(1)
            }
        default:
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    Text("KarbonTR").font(.caption2.bold()).foregroundColor(.green)
                    Spacer()
                    Text(entry.data.aqi_grade).font(.caption.bold())
                }
                Text("\(entry.data.district), \(entry.data.province)").font(.subheadline.bold()).lineLimit(1)
                Text("\(String(format: "%.1f", entry.data.temp_c))°C · EAQI \(Int(entry.data.eaqi))").font(.caption.monospaced())
                Text("Yürüyüş: \(entry.data.best_spot_name)").font(.caption2).foregroundColor(.secondary).lineLimit(1)
            }
            .padding(12)
            .containerBackground(Color(red: 0.03, green: 0.05, blue: 0.09), for: .widget)
        }
    }
}

@main
struct KarbonTRWidget: Widget {
    let kind = "KarbonTRLockWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: KarbonProvider()) { entry in
            KarbonTRWidgetView(entry: entry)
        }
        .configurationDisplayName("KarbonTR Canlı Hava & Yürüyüş")
        .description("Bulunduğunuz ilçenin canlı hava kalitesi, sıcaklığı ve en temiz yürüyüş alanını kilit ekranında görün.")
        .supportedFamilies([.accessoryCircular, .accessoryRectangular, .systemSmall])
    }
}
