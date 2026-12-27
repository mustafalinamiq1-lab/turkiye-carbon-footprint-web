/* KarbonTR PRO — Live GPS District Weather, AQI, Cleanest-Air Walking Advisor,
 * End-of-Day Visited Locations Quality Report, Lock-Screen Widget Preview & Notifications.
 */

(function () {
  const STOPS_KEY = "karbontr_daily_stops_v1";
  const ALERTS_KEY = "karbontr_loc_alerts_v1";

  const L = {
    initialized: false,
    districts: [],
    currentIntel: null,
    tracking: false,
    watchId: null,
    lastLoggedAt: 0,
    stops: [],
    alerts: { highAqi: true, eodSummary: true },
    deferredInstallPrompt: null,
  };

  const $ = (id) => document.getElementById(id);
  function esc(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadPersistedStops() {
    try {
      const raw = JSON.parse(localStorage.getItem(STOPS_KEY) || "{}");
      if (raw && raw.date === todayKey() && Array.isArray(raw.stops)) {
        L.stops = raw.stops;
      } else {
        L.stops = [];
      }
    } catch {
      L.stops = [];
    }
    try {
      const a = JSON.parse(localStorage.getItem(ALERTS_KEY) || "null");
      if (a) L.alerts = { highAqi: a.highAqi !== false, eodSummary: a.eodSummary !== false };
    } catch {}
  }

  function savePersistedStops() {
    try {
      localStorage.setItem(STOPS_KEY, JSON.stringify({ date: todayKey(), stops: L.stops }));
    } catch {}
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  async function loadDistrictList() {
    const sel = $("loc-district-select");
    if (!sel || L.districts.length) return;
    try {
      const r = await fetch("/api/v1/live/districts");
      if (!r.ok) return;
      const data = await r.json();
      L.districts = data.districts || [];
      sel.innerHTML = L.districts
        .map(d => `<option value="${esc(d.id)}">${esc(d.province)} · ${esc(d.district)}</option>`)
        .join("");
    } catch {}
  }

  function setLoadingState(msg) {
    const st = $("loc-status-pill");
    if (st) st.textContent = msg;
  }

  async function fetchLocationIntel(params, autoLogStop = false) {
    setLoadingState("Canlı ilçe hava & AQI yükleniyor...");
    const qs = new URLSearchParams();
    if (params.lat != null && params.lon != null) {
      qs.set("lat", Number(params.lat).toFixed(5));
      qs.set("lon", Number(params.lon).toFixed(5));
    } else if (params.district) {
      qs.set("district", params.district);
    }
    try {
      const r = await fetch(`/api/v1/live/location-intel?${qs.toString()}`);
      if (!r.ok) throw new Error("fetch failed");
      const data = await r.json();
      L.currentIntel = data;
      renderLocationIntel(data);
      renderWidgetPreview(data);

      // High-AQI safety notification if enabled
      if (L.alerts.highAqi && data.air_quality && data.air_quality.eaqi >= 65) {
        sendLocalNotification(
          `Hava Kalitesi Uyarısı: ${data.location.district}`,
          `EAQI ${data.air_quality.eaqi} (${data.air_quality.label}). En temiz yakın alan: ${data.best_clean_air_spot?.name || "Park rotası"}.`
        );
      }

      if (autoLogStop) {
        addStopFromIntel(data);
      }
      setLoadingState(`CANLI · ${data.location.district}, ${data.location.province}`);
    } catch {
      setLoadingState("Bağlantı hatası — tekrar deneyin");
    }
  }

  function renderLocationIntel(d) {
    const loc = d.location || {};
    const w = d.weather || {};
    const aq = d.air_quality || {};
    const best = d.best_walk_spot;
    const clean = d.best_clean_air_spot;

    if ($("loc-district-title")) $("loc-district-title").textContent = loc.full_label || "Türkiye";
    if ($("loc-coords-lbl")) $("loc-coords-lbl").textContent = `${d.coordinates.lat.toFixed(4)}°K, ${d.coordinates.lon.toFixed(4)}°D · ${w.source || "Open-Meteo"}`;
    if ($("loc-temp")) $("loc-temp").textContent = `${w.temp_c}°C`;
    if ($("loc-cond")) $("loc-cond").textContent = `${w.condition_tr} · Hissedilen ${w.feels_like_c}°C`;
    if ($("loc-eaqi-num")) {
      $("loc-eaqi-num").textContent = `${aq.eaqi}`;
      $("loc-eaqi-num").style.color = aq.color || "var(--accent)";
    }
    if ($("loc-aqi-badge")) {
      $("loc-aqi-badge").textContent = `${aq.grade || "A"} · ${aq.label || "İyi"}`;
      $("loc-aqi-badge").style.borderColor = aq.color || "var(--accent)";
      $("loc-aqi-badge").style.color = aq.color || "var(--accent)";
    }
    if ($("loc-verdict-pill")) $("loc-verdict-pill").textContent = d.walk_verdict || "Yürüyüşe Uygun";

    if ($("loc-pm25")) $("loc-pm25").textContent = `${aq.pm25} µg/m³`;
    if ($("loc-pm10")) $("loc-pm10").textContent = `${aq.pm10} µg/m³`;
    if ($("loc-no2")) $("loc-no2").textContent = `${aq.no2} µg/m³`;
    if ($("loc-o3")) $("loc-o3").textContent = `${aq.o3} µg/m³`;
    if ($("loc-wind")) $("loc-wind").textContent = `${w.wind_kmh} km/sa`;
    if ($("loc-uv")) $("loc-uv").textContent = `UV ${w.uv_index} · Nem %${w.humidity_pct}`;

    // AI recommendation box
    if ($("loc-ai-rec")) {
      $("loc-ai-rec").innerHTML = esc(d.ai_recommendation || "").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    }

    // Best Cleanest Air & Walking Hero Spot
    const hero = $("loc-best-spot-box");
    if (hero && best) {
      hero.innerHTML = `
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:5px;">
              <span class="tag tag-emerald mono">EN UYGUN YÜRÜYÜŞ · ${best.walk_score}/100</span>
              <span class="tag mono">${esc(best.kind)} · ${esc(best.direction)}</span>
            </div>
            <div style="font-size:17px;font-weight:800;letter-spacing:-0.02em;color:var(--ink);">${esc(best.name)}</div>
            <div class="mono" style="font-size:12px;color:var(--ink-2);margin-top:4px;">
              ${best.distance_km} km (~${best.walk_minutes} dk yürüyüş) · EAQI <strong style="color:${best.aqi_color};">${best.eaqi} (${esc(best.aqi_label)})</strong> · PM2.5 ${best.pm25} µg/m³
            </div>
            ${clean && clean.name !== best.name ? `<div style="font-size:11.5px;color:var(--accent);margin-top:5px;">En düşük kirlilik noktası: <strong>${esc(clean.name)}</strong> (EAQI ${clean.eaqi}, ${clean.distance_km} km)</div>` : ""}
          </div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            <a class="btn-primary btn-emerald" href="${esc(best.google_maps_url)}" target="_blank" rel="noopener noreferrer" style="height:34px;font-size:11.5px;text-decoration:none;">Google Harita Yürüyüş →</a>
            <a class="icon-btn" href="${esc(best.apple_maps_url)}" target="_blank" rel="noopener noreferrer" style="height:34px;font-size:11.5px;text-decoration:none;">Apple Harita ↗</a>
          </div>
        </div>
      `;
    }

    // Nearby 5 ranked parks/areas
    const list = $("loc-spots-list");
    if (list) {
      const spots = d.nearby_spots || [];
      list.innerHTML = spots
        .map(
          (sp, idx) => `
        <div class="loc-spot-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="mono" style="font-size:11px;font-weight:700;color:var(--accent);">#${idx + 1} · ${sp.walk_score}/100</span>
            <span class="tag mono" style="color:${sp.aqi_color};border-color:${sp.aqi_color};">EAQI ${sp.eaqi} · ${esc(sp.aqi_label)}</span>
          </div>
          <strong style="font-size:13.5px;color:var(--ink);margin-top:4px;">${esc(sp.name)}</strong>
          <div style="font-size:11.5px;color:var(--ink-2);">${esc(sp.kind)} · ${sp.distance_km} km (~${sp.walk_minutes} dk · ${esc(sp.direction)})</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;">
            <span class="mono" style="font-size:11px;color:var(--ink-3);">PM2.5: ${sp.pm25} µg/m³</span>
            <a class="q-btn" href="${esc(sp.google_maps_url)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Yol Tarifi →</a>
          </div>
        </div>`
        )
        .join("");
    }
  }

  function renderWidgetPreview(d) {
    const loc = d.location || {};
    const w = d.weather || {};
    const aq = d.air_quality || {};
    const best = d.best_walk_spot || {};
    const now = new Date();
    if ($("wgt-clock")) $("wgt-clock").textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    if ($("wgt-district")) $("wgt-district").textContent = `${loc.district || "Kadıköy"}, ${loc.province || "İstanbul"}`;
    if ($("wgt-temp-aqi")) $("wgt-temp-aqi").textContent = `${w.temp_c}°C · EAQI ${aq.eaqi} (${aq.label})`;
    if ($("wgt-best-walk")) $("wgt-best-walk").textContent = best.name ? `Yürüyüş: ${best.name} (${best.distance_km} km)` : "Yürüyüş için uygun";
    if ($("wgt-grade-ring")) {
      $("wgt-grade-ring").textContent = aq.grade || "A";
      $("wgt-grade-ring").style.color = aq.color || "#10b981";
      $("wgt-grade-ring").style.borderColor = aq.color || "#10b981";
    }
  }

  function addStopFromIntel(d) {
    if (!d || !d.coordinates) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const last = L.stops[L.stops.length - 1];
    if (last) {
      const movedKm = haversineKm(last.lat, last.lon, d.coordinates.lat, d.coordinates.lon);
      // Avoid duplicate check-ins at exact same spot within 2 minutes unless manually forced
      if (movedKm < 0.08 && Date.now() - L.lastLoggedAt < 120000) return;
    }
    L.lastLoggedAt = Date.now();
    L.stops.push({
      lat: d.coordinates.lat,
      lon: d.coordinates.lon,
      label: d.location.full_label || d.location.district,
      district: d.location.district,
      eaqi: d.air_quality.eaqi,
      pm25: d.air_quality.pm25,
      temp_c: d.weather.temp_c,
      time: timeStr,
    });
    savePersistedStops();
    refreshDailyReport();
  }

  async function refreshDailyReport() {
    const timeline = $("loc-stops-timeline");
    if (timeline) {
      if (!L.stops.length) {
        timeline.innerHTML = `<div style="font-size:12px;color:var(--ink-3);padding:10px;">Henüz bugün kaydedilmiş konum yok. <strong>"Şu Anki Konumu Kaydet"</strong>, <strong>"Canlı Takibi Başlat"</strong> veya <strong>"Örnek Gün Yükle"</strong> düğmesine dokunun.</div>`;
      } else {
        timeline.innerHTML = L.stops
          .map(
            (s, i) => `
          <div class="loc-stop-row">
            <span class="mono" style="font-size:11.5px;color:var(--accent);font-weight:700;min-width:44px;">${esc(s.time || "—")}</span>
            <div style="flex:1;min-width:0;">
              <strong style="font-size:12.5px;color:var(--ink);">${i + 1}. ${esc(s.label)}</strong>
              <div class="mono" style="font-size:11px;color:var(--ink-3);">${s.temp_c}°C · EAQI ${s.eaqi} · PM2.5 ${s.pm25} µg/m³</div>
            </div>
            <button type="button" class="q-btn" onclick="LocationStudio.removeStop(${i})" title="Kaydı sil">✕</button>
          </div>`
          )
          .join("");
      }
    }

    try {
      const r = await fetch("/api/v1/live/daily-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stops: L.stops }),
      });
      if (!r.ok) return;
      const rep = await r.json();
      if ($("rep-score")) {
        $("rep-score").textContent = rep.total_stops ? `${rep.daily_score}/100` : "—";
        $("rep-score").style.color = rep.grade_color || "var(--accent)";
      }
      if ($("rep-grade")) $("rep-grade").textContent = rep.grade_label || "Kayıt Yok";
      if ($("rep-dist")) $("rep-dist").textContent = `${rep.total_distance_km} km · ${rep.total_stops} durak`;
      if ($("rep-eaqi")) $("rep-eaqi").textContent = rep.total_stops ? `EAQI ${rep.avg_eaqi} · PM2.5 ${rep.avg_pm25}` : "—";
      if ($("rep-co2")) {
        const saved = Number(rep.walking_co2_saved_kg || 0);
        $("rep-co2").textContent = saved > 0 ? `-${saved} kg CO₂e` : "0 kg CO₂e";
      }
      if ($("rep-summary")) {
        $("rep-summary").innerHTML = esc(rep.ai_summary_tr || "").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      }
      renderDailyExposureChart(L.stops);
    } catch {}
  }

  function renderDailyExposureChart(stops) {
    const svg = $("loc-exposure-svg");
    if (!svg) return;
    if (!stops.length) {
      svg.setAttribute("viewBox", "0 0 520 68");
      svg.setAttribute("height", "68");
      svg.innerHTML = `<text x="260" y="38" text-anchor="middle" fill="var(--ink-3)" font-size="12">Gün içi konum eklendikçe saatlik hava kalitesi maruziyet grafiği burada oluşur.</text>`;
      return;
    }
    svg.setAttribute("viewBox", "0 0 520 124");
    svg.setAttribute("height", "124");
    const W = 520, H = 124, padL = 36, padR = 16, padT = 16, padB = 26;
    const maxV = Math.max(60, ...stops.map(s => Number(s.eaqi || 30)));
    const stepX = stops.length > 1 ? (W - padL - padR) / (stops.length - 1) : 0;
    const pts = stops.map((s, i) => {
      const x = stops.length > 1 ? padL + i * stepX : W / 2;
      const y = padT + (1 - Number(s.eaqi || 30) / maxV) * (H - padT - padB);
      return { x, y, s };
    });
    const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaD = `${pathD} L${pts[pts.length - 1].x.toFixed(1)},${H - padB} L${pts[0].x.toFixed(1)},${H - padB} Z`;

    svg.innerHTML = `
      <defs>
        <linearGradient id="locExpGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(16,185,129,0.38)"/>
          <stop offset="100%" stop-color="rgba(16,185,129,0.02)"/>
        </linearGradient>
      </defs>
      <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--border)" />
      <text x="6" y="${padT + 8}" fill="var(--ink-3)" font-size="10" class="mono">${Math.round(maxV)}</text>
      <text x="6" y="${H - padB}" fill="var(--ink-3)" font-size="10" class="mono">0</text>
      ${stops.length > 1 ? `<path d="${areaD}" fill="url(#locExpGrad)"/>` : ""}
      ${stops.length > 1 ? `<path d="${pathD}" fill="none" stroke="var(--accent)" stroke-width="2.4"/>` : ""}
      ${pts
        .map(
          p => `
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="var(--bg-surface-solid)" stroke="var(--accent)" stroke-width="2.2"/>
        <text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--ink-3)" font-size="10" class="mono">${esc(p.s.time || "")}</text>`
        )
        .join("")}
    `;
  }

  function sendLocalNotification(title, body) {
    if (!("Notification" in window)) {
      window.showToast?.(`${title} — ${body}`);
      return;
    }
    if (Notification.permission === "granted") {
      try {
        if (navigator.serviceWorker?.controller) {
          navigator.serviceWorker.ready.then(reg => {
            reg.showNotification(title, {
              body,
              icon: "/static/icons/icon-192.png",
              badge: "/static/icons/icon-192.png",
              tag: "karbontr-live-alert",
            });
          });
        } else {
          new Notification(title, { body });
        }
      } catch {
        window.showToast?.(`${title}: ${body}`);
      }
    } else {
      window.showToast?.(`${title}: ${body}`);
    }
  }

  function syncNotifStatus() {
    const el = $("loc-notif-status");
    if (!el) return;
    if (!("Notification" in window)) {
      el.textContent = "Tarayıcı bildirim desteği yok";
      return;
    }
    if (Notification.permission === "granted") {
      el.textContent = "Bildirimler Açık";
      el.style.color = "var(--accent)";
    } else if (Notification.permission === "denied") {
      el.textContent = "Bildirimler Engelli (Tarayıcı Ayarından Açın)";
      el.style.color = "var(--rose)";
    } else {
      el.textContent = "İzin Bekleniyor";
      el.style.color = "var(--amber)";
    }
  }

  // Capture PWA Install Prompt when supported (Android Chrome / Desktop Edge/Chrome)
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    L.deferredInstallPrompt = e;
    const btn = $("pwa-install-btn");
    if (btn) btn.classList.remove("hidden");
  });

  window.LocationStudio = {
    async init() {
      loadPersistedStops();
      await loadDistrictList();
      syncNotifStatus();
      if ($("chk-alert-aqi")) $("chk-alert-aqi").checked = L.alerts.highAqi;
      if ($("chk-alert-eod")) $("chk-alert-eod").checked = L.alerts.eodSummary;
      if (!L.currentIntel) {
        await fetchLocationIntel({ district: "istanbul-kadikoy" }, false);
      }
      refreshDailyReport();
      L.initialized = true;
    },
    locateMe() {
      if (!navigator.geolocation) {
        window.showToast?.("Tarayıcınız GPS konumunu desteklemiyor — aşağıdan ilçenizi seçebilirsiniz.");
        return;
      }
      setLoadingState("GPS uydu konumu alınıyor...");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchLocationIntel({ lat: pos.coords.latitude, lon: pos.coords.longitude }, L.tracking);
          window.showToast?.("Canlı GPS konumun ve ilçe hava kaliten güncellendi!");
        },
        () => {
          setLoadingState("GPS izni verilmedi — ilçe seçici aktif");
          window.showToast?.("Konum izni reddedildi; yukarıdaki listeden ilçeni manuel seçebilirsin.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    },
    selectDistrict(districtId) {
      if (!districtId) return;
      fetchLocationIntel({ district: districtId }, false);
    },
    checkInCurrent() {
      if (!L.currentIntel) {
        window.showToast?.("Önce konum verisi yükleniyor...");
        return;
      }
      L.lastLoggedAt = 0;
      addStopFromIntel(L.currentIntel);
      window.showToast?.(`${L.currentIntel.location.full_label} bugünkü rotana eklendi!`);
    },
    toggleTracking() {
      const btn = $("loc-track-btn");
      if (L.tracking) {
        L.tracking = false;
        if (L.watchId != null && navigator.geolocation) navigator.geolocation.clearWatch(L.watchId);
        L.watchId = null;
        if (btn) btn.textContent = "Canlı Rota Takibini Başlat";
        window.showToast?.("Canlı GPS rota takibi durduruldu.");
        return;
      }
      if (!navigator.geolocation) {
        window.showToast?.("GPS bu cihazda kullanılamıyor.");
        return;
      }
      L.tracking = true;
      if (btn) btn.textContent = "Canlı Takip Aktif (Durdur)";
      L.watchId = navigator.geolocation.watchPosition(
        (pos) => {
          if (Date.now() - L.lastLoggedAt >= 180000 || L.stops.length === 0) {
            fetchLocationIntel({ lat: pos.coords.latitude, lon: pos.coords.longitude }, true);
          }
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 60000 }
      );
      window.showToast?.("Canlı GPS rota takibi başlatıldı! Gezdiğin ilçeler gün sonu raporuna işlenecek.");
    },
    loadDemoDay() {
      L.stops = [
        { lat: 41.0422, lon: 29.0067, label: "Beşiktaş, İstanbul", district: "Beşiktaş", eaqi: 36, pm25: 13.4, temp_c: 15.2, time: "09:15" },
        { lat: 40.9909, lon: 29.0293, label: "Kadıköy, İstanbul", district: "Kadıköy", eaqi: 29, pm25: 10.6, temp_c: 16.0, time: "12:40" },
        { lat: 40.9636, lon: 29.0637, label: "Caddebostan Sahil, Kadıköy", district: "Kadıköy", eaqi: 19, pm25: 6.8, temp_c: 16.4, time: "15:20" },
        { lat: 40.9923, lon: 29.1244, label: "Ataşehir, İstanbul", district: "Ataşehir", eaqi: 42, pm25: 15.1, temp_c: 14.8, time: "18:30" },
      ];
      savePersistedStops();
      refreshDailyReport();
      window.showToast?.("4 duraklı örnek gün içi rota ve gün sonu kalite raporu yüklendi!");
    },
    removeStop(idx) {
      L.stops.splice(idx, 1);
      savePersistedStops();
      refreshDailyReport();
    },
    clearStops() {
      L.stops = [];
      savePersistedStops();
      refreshDailyReport();
      window.showToast?.("Bugünkü konum geçmişi temizlendi.");
    },
    async enableNotifications() {
      if (!("Notification" in window)) {
        window.showToast?.("Bu tarayıcı masaüstü/mobil bildirim API'sini desteklemiyor.");
        return;
      }
      const perm = await Notification.requestPermission();
      syncNotifStatus();
      if (perm === "granted") {
        this.sendTestNotification();
      } else {
        window.showToast?.("Bildirim izni verilmedi.");
      }
    },
    sendTestNotification() {
      const d = L.currentIntel;
      const dist = d?.location?.district || "Kadıköy";
      const eaqi = d?.air_quality?.eaqi ?? 26;
      const best = d?.best_walk_spot?.name || "Caddebostan Sahil";
      sendLocalNotification(
        `KarbonTR · ${dist} Canlı Hava & Yürüyüş`,
        `EAQI ${eaqi} (${d?.air_quality?.label || "İyi"}). En temiz yürüyüş alanı: ${best}.`
      );
    },
    sendEndOfDayNotification() {
      const n = L.stops.length;
      if (!n) {
        window.showToast?.("Önce konum ekleyin veya 'Örnek Gün Yükle'ye tıklayın.");
        return;
      }
      const avg = (L.stops.reduce((a, b) => a + Number(b.eaqi || 30), 0) / n).toFixed(1);
      sendLocalNotification(
        "KarbonTR · Gün Sonu Hava Kalitesi Raporun Hazır",
        `Bugün ${n} konum ziyaret ettin. Ortalama hava kalitesi EAQI ${avg}. Detaylar uygulamada!`
      );
    },
    saveAlertPrefs() {
      L.alerts.highAqi = Boolean($("chk-alert-aqi")?.checked);
      L.alerts.eodSummary = Boolean($("chk-alert-eod")?.checked);
      localStorage.setItem(ALERTS_KEY, JSON.stringify(L.alerts));
      window.showToast?.("Bildirim tercihleri kaydedildi.");
    },
    exportReportJson() {
      const blob = new Blob(
        [JSON.stringify({ date: todayKey(), current: L.currentIntel, stops: L.stops }, null, 2)],
        { type: "application/json" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `karbontr-gun-sonu-raporu-${todayKey()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      window.showToast?.("Gün sonu hava kalitesi raporu JSON olarak indirildi.");
    },
    async installPwaApp() {
      if (L.deferredInstallPrompt) {
        L.deferredInstallPrompt.prompt();
        const choice = await L.deferredInstallPrompt.userChoice;
        L.deferredInstallPrompt = null;
        if (choice?.outcome === "accepted") {
          window.showToast?.("KarbonTR PRO telefonuna / cihazına kuruluyor!");
        }
        return;
      }
      window.showToast?.("iOS Safari: Paylaş → 'Ana Ekrana Ekle' | Android Chrome: Menü (⋮) → 'Uygulamayı Yükle'");
    },
    askAiAboutCurrentLocation() {
      const dist = L.currentIntel?.location?.district || "Kadıköy";
      if (typeof window.switchView === "function") window.switchView("karbonai");
      if (typeof window.sendAiPrompt === "function") {
        window.sendAiPrompt(`${dist} ilçesinde şu an en temiz hava alanı ve yürüyüş için en uygun park neresi?`);
      }
    },
  };
})();
