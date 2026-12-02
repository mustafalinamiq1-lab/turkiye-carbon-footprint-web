/* KarbonTR PRO — 60 FPS HD Bilingual (TR & EN) Studio-Narrated Cinema Explainer Player
 * Uses studio neural narration MP3 tracks (intro-tr.mp3 & intro-en.mp3), exact per-chapter
 * synchronization, subtle ambient underscore pad, live waveform bar, fullscreen & .webm export.
 */

(function () {
  const TRACKS = {
    tr: {
      src: "/static/media/intro-tr.mp3?v=20261202r",
      total: 78.57,
      brandTag: "KARBONTR PRO · TÜRKİYE İKLİM ZEKÂSI",
      playLabel: "Oynat",
      pauseLabel: "Duraklat",
      overlayCaption: "KarbonTR Tanıtım Filmini İzle (Türkçe · HD)",
      audioOn: "Ses: Açık",
      audioOff: "Ses: Kapalı",
      closingTitle: "KarbonTR PRO · Bilimsel & Açık İklim Platformu",
      closingSub: "81 İl Canlı Telemetri · EVÇED v2024.1 · 3D Stüdyo · KarbonAI v8 · karbontr-web.onrender.com",
      chapters: [
        {
          id: 0, start: 0.0, end: 19.65,
          label: "01 · Hedeflerimiz",
          badge: "BÖLÜM 01 · HEDEFLERİMİZ",
          heading: "Neden KarbonTR PRO?",
          lead1: "Türkiye'ye özgü yaşam tarzı emisyonları için",
          lead2: "şeffaf, 0 TL ve bilimsel karbon hesaplama sistemi.",
          chartTitle: "Elektrik Şebeke Faktörü Farkı (kg CO₂e / kWh)",
          bar1: "T.C. ETKB EVÇED (Türkiye LV)",
          bar2: "Yabancı Araçlar (AB-27 Ort.)",
          errTitle: "-%47,05 Eksik Ölçüm Hatasını Giderir",
          errSub: "Resmi Türkiye T&D kayıpları + LPG, kömür, dolmuş, YHT dahil",
          pills: [["Paris 2050", "2.0 t/kişi hedefi"], ["KVKK 6698", "Varsayılan anonim mod"], ["%100 Ücretsiz", "0 TL · Açık kaynak"]],
          subtitle: "Yabancı karbon hesaplayıcıları Türkiye elektriğini Avrupa ortalamasıyla ölçerek -%47 eksik hesaplar. KarbonTR PRO resmi Türkiye şebeke verileriyle bilimsel ve ücretsiz ölçüm sunar."
        },
        {
          id: 1, start: 19.65, end: 42.09,
          label: "02 · Nasıl Kullanılır?",
          badge: "BÖLÜM 02 · NASIL KULLANILIR?",
          heading: "3 Basit Adımda Kişisel Analiz",
          steps: [
            { n: "01", t: "Bilgilerini Gir", d: "5 Adım: Ulaşım, Elektrik,\nIsınma, Beslenme & Atık.\nİstersen TL faturanı yaz.", col: "#10b981", delay: 0.6 },
            { n: "02", t: "Canlı Sonucunu Gör", d: "Anlık yıllık ton (CO₂e),\nağaç eşdeğeri, 5-eksenli\nradar ve kişisel hedefin.", col: "#22d3ee", delay: 4.5 },
            { n: "03", t: "Azalt & Rapor İndir", d: "What-If şelalesinde 10\nyıllık TL kazancını gör;\nPDF & JSON dışa aktar.", col: "#a78bfa", delay: 9.0 }
          ],
          subtitle: "1) Ulaşım, elektrik, ısınma, beslenme ve atık verilerini ya da aylık faturalarını gir. 2) Yıllık tonajını ve hedef farkını anında gör. 3) 10 yıllık tasarrufunu simüle edip raporunu indir."
        },
        {
          id: 2, start: 42.09, end: 60.6,
          label: "03 · 81 İl, 3D & AI",
          badge: "BÖLÜM 03 · 81 İL, 3D & KARBONAI v8",
          heading: "Canlı Veri, 3D Stüdyo & Yapay Zekâ",
          globeTag: "81 İL CANLI · 60 FPS 3D",
          mods: [
            ["81 İl Canlı Telemetri", "Open-Meteo + MET Norway hava, EAQI/PM2.5 & NOAA 429 ppm", "#38bdf8"],
            ["Türkiye Ulusal Veri Merkezi", "World Bank (EDGAR AR5) Günlük · Aylık · Yıllık grafikler", "#10b981"],
            ["KarbonAI v8 Neural (25 Niyet)", "EV/Isı Pompası ROI, Orman, Beslenme, SKDM & 3D Komuta", "#22d3ee"],
            ["3D Biyosfer & Dengeleme Ormanı", "360° 3D Kuleler, 3D Gezegen, 3D Orman + PNG çıktı", "#a78bfa"]
          ],
          subtitle: "Adana'dan Düzce'ye 81 ilin canlı hava, AQI ve güneş verileri anlık akar. 3D Biyosfer Stüdyosunda ayak izini keşfet, 25 uzman yetenekli KarbonAI v8 ile sesli ve yazılı analiz yap."
        },
        {
          id: 3, start: 60.6, end: 78.57,
          label: "04 · Bilimsel Kanıt",
          badge: "BÖLÜM 04 · BİLİMSEL DOĞRULAMA",
          heading: "Doğrulanmış Mühendislik Kalitesi",
          kpis: [
            ["40", "JSON Schema Faktör", "#10b981"],
            ["55 / 55", "Referans Vaka Doğruluğu", "#22d3ee"],
            ["%91.4", "Motor Test Kapsamı", "#38bdf8"],
            ["0 High", "OWASP ZAP Güvenlik", "#a78bfa"]
          ],
          subtitle: "40 doğrulanmış faktör, 55/55 referans vaka, 2.000 iterasyonlu Monte Carlo belirsizlik analizi ve gizlilik öncelikli mimarisiyle şimdi kendi profilini hesaplayarak ilk adımı at."
        }
      ]
    },
    en: {
      src: "/static/media/intro-en.mp3?v=20261202r",
      total: 75.52,
      brandTag: "KARBONTR PRO · CLIMATE INTELLIGENCE",
      playLabel: "Play",
      pauseLabel: "Pause",
      overlayCaption: "Watch KarbonTR Explainer Film (English · HD)",
      audioOn: "Audio: On",
      audioOff: "Audio: Muted",
      closingTitle: "KarbonTR PRO · Open Scientific Climate Platform",
      closingSub: "81-Province Live Telemetry · EVÇED v2024.1 · 3D Studio · KarbonAI v8 · karbontr-web.onrender.com",
      chapters: [
        {
          id: 0, start: 0.0, end: 18.26,
          label: "01 · Our Mission",
          badge: "CHAPTER 01 · OUR MISSION",
          heading: "Why KarbonTR PRO?",
          lead1: "Scientific, zero-cost, transparent carbon footprint",
          lead2: "intelligence calibrated specifically for Türkiye.",
          chartTitle: "Grid Emission Factor Gap (kg CO₂e / kWh)",
          bar1: "Official EVÇED (Türkiye LV)",
          bar2: "Global Tools (EU-27 Avg.)",
          errTitle: "Fixes -47.05% Electricity Underestimation",
          errSub: "Includes official T&D losses + LPG, coal, minibus & high-speed rail",
          pills: [["Paris 2050", "2.0 t/yr target"], ["Privacy-First", "Anonymous by default"], ["100% Free", "Open scientific data"]],
          subtitle: "Global carbon calculators use EU averages for Türkiye, underestimating electricity by 47%. KarbonTR PRO delivers official grid factors, 40 verified benchmarks, and privacy-first analytics."
        },
        {
          id: 1, start: 18.26, end: 39.93,
          label: "02 · How It Works",
          badge: "CHAPTER 02 · HOW IT WORKS",
          heading: "Personal Analysis in 3 Simple Steps",
          steps: [
            { n: "01", t: "Enter Your Profile", d: "5 Steps: Transport, Power,\nHeating, Diet & Waste.\nOr input monthly bills.", col: "#10b981", delay: 0.6 },
            { n: "02", t: "Track Live Impact", d: "Instant annual CO₂e tons,\ntree equivalent, 5-axis\nradar & personal goal.", col: "#22d3ee", delay: 4.5 },
            { n: "03", t: "Simulate & Export", d: "Explore 10-year financial\nsavings in What-If studio\n& export PDF or JSON.", col: "#a78bfa", delay: 9.0 }
          ],
          subtitle: "1) Enter your transport, electricity, heating, diet, and waste habits—or monthly utility bills. 2) Track your live annual tonnage and goal. 3) Simulate 10-year savings and export reports."
        },
        {
          id: 2, start: 39.93, end: 57.48,
          label: "03 · 81 Cities, 3D & AI",
          badge: "CHAPTER 03 · 81 PROVINCES, 3D & AI",
          heading: "Live Data, 3D Studio & KarbonAI v8",
          globeTag: "81 PROVINCES LIVE · 60 FPS 3D",
          mods: [
            ["81-Province Live Telemetry", "Open-Meteo + MET Norway weather, EAQI/PM2.5 & NOAA 429 ppm", "#38bdf8"],
            ["National Climate Data Hub", "World Bank (EDGAR AR5) Daily · Monthly · Annual charts", "#10b981"],
            ["KarbonAI v8 Neural (25 Intents)", "EV/Heat-Pump ROI, Forest Offset, Diet, CBAM & 3D Control", "#22d3ee"],
            ["3D Biosphere & Offset Forest", "360° 3D Towers, 3D Planet, 3D Forest + HD PNG export", "#a78bfa"]
          ],
          subtitle: "Live air quality, weather, and solar telemetry flow across all 81 provinces in real time. Explore your footprint in the 60 FPS 3D Studio and consult KarbonAI v8 across 25 engines."
        },
        {
          id: 3, start: 57.48, end: 75.52,
          label: "04 · Scientific Proof",
          badge: "CHAPTER 04 · SCIENTIFIC VALIDATION",
          heading: "Verified Engineering Precision",
          kpis: [
            ["40", "Schema-Validated Factors", "#10b981"],
            ["55 / 55", "Reference Cases (<0.01%)", "#22d3ee"],
            ["91.4%", "Engine Test Coverage", "#38bdf8"],
            ["0 High", "OWASP ZAP Security", "#a78bfa"]
          ],
          subtitle: "Backed by 40 schema-validated factors, 55 verified reference cases, 2,000-iteration Monte Carlo modeling, and privacy-first controls—start your path toward Paris 2050 today."
        }
      ]
    }
  };

  const V = {
    lang: "tr",
    canvas: null,
    ctx: null,
    audio: null,
    playing: false,
    muted: false,
    time: 0,
    lastTs: 0,
    rafId: null,
    padCtx: null,
    padGain: null,
    padOscs: [],
    recorder: null,
    chunks: []
  };

  function track() {
    return TRACKS[V.lang] || TRACKS.tr;
  }

  function easeOutCubic(x) {
    const c = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - c, 3);
  }

  function currentChapter(t) {
    const chs = track().chapters;
    return chs.find(c => t >= c.start && t < c.end) || chs[chs.length - 1];
  }

  function ensureAudio() {
    if (!V.audio) {
      V.audio = new Audio();
      V.audio.preload = "auto";
      V.audio.crossOrigin = "anonymous";
      V.audio.addEventListener("ended", () => {
        V.playing = false;
        V.time = 0;
        stopAmbientPad();
        syncUiControls();
        if (V.recorder && V.recorder.state === "recording") V.recorder.stop();
      });
    }
    const wantSrc = track().src;
    if (!V.audio.dataset.trackLang || V.audio.dataset.trackLang !== V.lang) {
      V.audio.src = wantSrc;
      V.audio.dataset.trackLang = V.lang;
      V.audio.load();
    }
    V.audio.muted = V.muted;
    return V.audio;
  }

  /* Soft cinema ambient harmonic pad gently ducked under narrator voice */
  function startAmbientPad() {
    if (V.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!V.padCtx) V.padCtx = new Ctx();
      if (V.padCtx.state === "suspended") V.padCtx.resume().catch(() => {});
      stopAmbientPad();
      const ctx = V.padCtx;
      const now = ctx.currentTime;
      const flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(520, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 1.4);
      flt.connect(gain);
      gain.connect(ctx.destination);
      V.padGain = gain;
      V.padOscs = [130.81, 196.0, 293.66, 329.63].map((f, i) => {
        const o = ctx.createOscillator();
        o.type = i < 2 ? "sine" : "triangle";
        o.frequency.setValueAtTime(f, now);
        o.detune.setValueAtTime((i - 1.5) * 4, now);
        o.connect(flt);
        o.start(now);
        return o;
      });
    } catch {}
  }

  function stopAmbientPad() {
    try {
      if (V.padGain && V.padCtx) {
        const now = V.padCtx.currentTime;
        V.padGain.gain.cancelScheduledValues(now);
        V.padGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
      const oscs = V.padOscs;
      V.padOscs = [];
      setTimeout(() => {
        oscs.forEach(o => { try { o.stop(); } catch {} });
      }, 380);
    } catch {}
  }

  function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  }

  /* ========== 4 BILINGUAL HD MOTION-GRAPHICS SCENES (1280x720) ========== */
  function drawScene0(ctx, ch, lt) {
    const p1 = easeOutCubic(lt / 1.4);
    const p2 = easeOutCubic((lt - 1.2) / 1.6);
    const p3 = easeOutCubic((lt - 3.2) / 1.6);

    ctx.strokeStyle = "rgba(16,185,129,0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1280; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 720); ctx.stroke(); }
    for (let y = 0; y <= 720; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }

    ctx.save();
    ctx.globalAlpha = p1;
    drawRoundedRect(ctx, 84, 96, 286, 34, 17, "rgba(16,185,129,0.16)", "rgba(16,185,129,0.45)");
    ctx.fillStyle = "#34d399";
    ctx.font = "700 13.5px 'JetBrains Mono', monospace";
    ctx.fillText(ch.badge, 102, 118);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 50px 'Space Grotesk', sans-serif";
    ctx.fillText(ch.heading, 84, 198 - (1 - p1) * 18);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(ch.lead1, 84, 246);
    ctx.fillText(ch.lead2, 84, 278);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p2;
    drawRoundedRect(ctx, 680, 118, 516, 405, 22, "rgba(15,23,42,0.86)", "rgba(148,163,184,0.22)");
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 19px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(ch.chartTitle, 716, 166);

    ctx.fillStyle = "#34d399";
    ctx.font = "700 15.5px 'JetBrains Mono', monospace";
    ctx.fillText(ch.bar1, 716, 224);
    ctx.fillText("0.474 kg/kWh", 1030, 224);
    drawRoundedRect(ctx, 716, 240, 444, 34, 10, "rgba(30,41,59,0.9)", null);
    drawRoundedRect(ctx, 716, 240, Math.max(12, 444 * p2), 34, 10, "#10b981", null);

    ctx.fillStyle = "#fb7185";
    ctx.fillText(ch.bar2, 716, 324);
    ctx.fillText("0.251 kg/kWh", 1030, 324);
    drawRoundedRect(ctx, 716, 340, 444, 34, 10, "rgba(30,41,59,0.9)", null);
    drawRoundedRect(ctx, 716, 340, Math.max(12, 444 * 0.529 * p2), 34, 10, "#f43f5e", null);

    ctx.globalAlpha = p3;
    drawRoundedRect(ctx, 716, 410, 444, 76, 14, "rgba(244,63,94,0.14)", "rgba(244,63,94,0.4)");
    ctx.fillStyle = "#fda4af";
    ctx.font = "700 17.5px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(ch.errTitle, 740, 444);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 13.5px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(ch.errSub, 740, 470);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p3;
    ch.pills.forEach(([h, s], i) => {
      const bx = 84 + i * 184;
      drawRoundedRect(ctx, bx, 355, 170, 96, 14, "rgba(15,23,42,0.8)", "rgba(16,185,129,0.34)");
      ctx.fillStyle = "#10b981";
      ctx.font = "800 19px 'Space Grotesk', sans-serif";
      ctx.fillText(h, bx + 16, 395);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 13px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(s, bx + 16, 424);
    });
    ctx.restore();
  }

  function drawScene1(ctx, ch, lt) {
    const p1 = easeOutCubic(lt / 1.2);
    drawRoundedRect(ctx, 84, 86, 290, 34, 17, "rgba(6,182,212,0.16)", "rgba(6,182,212,0.45)");
    ctx.fillStyle = "#22d3ee";
    ctx.font = "700 13.5px 'JetBrains Mono', monospace";
    ctx.fillText(ch.badge, 102, 108);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 46px 'Space Grotesk', sans-serif";
    ctx.fillText(ch.heading, 84, 178);

    ch.steps.forEach((st, i) => {
      const sp = easeOutCubic((lt - st.delay) / 1.2);
      ctx.save();
      ctx.globalAlpha = Math.max(0.18, sp);
      const x = 84 + i * 380;
      const y = 230 + (1 - sp) * 20;
      drawRoundedRect(ctx, x, y, 348, 280, 20, "rgba(15,23,42,0.88)", st.col);
      drawRoundedRect(ctx, x + 24, y + 26, 56, 36, 10, st.col, null);
      ctx.fillStyle = "#031510";
      ctx.font = "800 18px 'JetBrains Mono', monospace";
      ctx.fillText(st.n, x + 40, y + 50);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 25px 'Space Grotesk', sans-serif";
      ctx.fillText(st.t, x + 24, y + 106);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 17px 'Plus Jakarta Sans', sans-serif";
      st.d.split("\n").forEach((line, li) => ctx.fillText(line, x + 24, y + 148 + li * 28));

      drawRoundedRect(ctx, x + 24, y + 240, 300, 10, 5, "rgba(30,41,59,0.9)", null);
      drawRoundedRect(ctx, x + 24, y + 240, Math.max(10, 300 * sp), 10, 5, st.col, null);
      ctx.restore();
    });

    ctx.globalAlpha = p1;
    ctx.fillStyle = "#64748b";
    ctx.font = "800 28px sans-serif";
    ctx.fillText("→", 440, 376);
    ctx.fillText("→", 820, 376);
  }

  function drawScene2(ctx, ch, lt) {
    const p1 = easeOutCubic(lt / 1.2);
    drawRoundedRect(ctx, 84, 86, 336, 34, 17, "rgba(16,185,129,0.16)", "rgba(16,185,129,0.45)");
    ctx.fillStyle = "#34d399";
    ctx.font = "700 13.5px 'JetBrains Mono', monospace";
    ctx.fillText(ch.badge, 102, 108);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 44px 'Space Grotesk', sans-serif";
    ctx.fillText(ch.heading, 84, 174);

    const cx = 310, cy = 385, R = 148;
    const halo = ctx.createRadialGradient(cx, cy, 40, cx, cy, 200);
    halo.addColorStop(0, "rgba(16,185,129,0.28)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, 200, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = "rgba(34,211,238,0.34)";
    ctx.lineWidth = 1.4;
    for (let m = 0; m < 8; m++) {
      const a = (m / 8) * Math.PI + lt * 0.45;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(Math.cos(a)) * R, R, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.strokeStyle = "#10b981"; ctx.lineWidth = 2; ctx.stroke();

    for (let i = 0; i < 24; i++) {
      const ang = i * 0.62 + lt * 0.7;
      const ox = cx + Math.cos(ang) * (R * 0.84) * Math.sin(i * 0.4 + 0.5);
      const oy = cy + Math.sin(i * 0.7) * (R * 0.78);
      ctx.beginPath(); ctx.arc(ox, oy, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? "#34d399" : "#38bdf8";
      ctx.fill();
    }
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 14.5px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(ch.globeTag, cx, cy + R + 34);
    ctx.textAlign = "left";

    ch.mods.forEach(([h, d, col], idx) => {
      const mp = easeOutCubic((lt - idx * 1.4) / 1.1);
      ctx.save();
      ctx.globalAlpha = Math.max(0.2, mp * p1);
      const y = 216 + idx * 86;
      drawRoundedRect(ctx, 560, y, 636, 72, 14, "rgba(15,23,42,0.88)", col);
      ctx.fillStyle = col;
      ctx.font = "800 19px 'Space Grotesk', sans-serif";
      ctx.fillText(h, 584, y + 31);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 14.5px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(d, 584, y + 55);
      ctx.restore();
    });
  }

  function drawScene3(ctx, ch, lt) {
    const p1 = easeOutCubic(lt / 1.2);
    const tr = track();
    drawRoundedRect(ctx, 84, 86, 330, 34, 17, "rgba(139,92,246,0.18)", "rgba(139,92,246,0.5)");
    ctx.fillStyle = "#c4b5fd";
    ctx.font = "700 13.5px 'JetBrains Mono', monospace";
    ctx.fillText(ch.badge, 102, 108);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 46px 'Space Grotesk', sans-serif";
    ctx.fillText(ch.heading, 84, 180);

    ch.kpis.forEach(([v, l, col], i) => {
      const kp = easeOutCubic((lt - i * 0.7) / 1.0);
      ctx.save();
      ctx.globalAlpha = Math.max(0.2, kp);
      const x = 84 + i * 282;
      drawRoundedRect(ctx, x, 224, 260, 140, 18, "rgba(15,23,42,0.88)", col);
      ctx.fillStyle = col;
      ctx.font = "800 44px 'Space Grotesk', sans-serif";
      ctx.fillText(v, x + 24, 294);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 15.5px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(l, x + 24, 336);
      ctx.restore();
    });

    const pEnd = easeOutCubic((lt - 3.0) / 1.2);
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, pEnd * p1);
    drawRoundedRect(ctx, 84, 404, 1106, 134, 22, "rgba(16,185,129,0.12)", "rgba(16,185,129,0.5)");
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 30px 'Space Grotesk', sans-serif";
    ctx.fillText(tr.closingTitle, 118, 456);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(tr.closingSub, 118, 496);
    ctx.restore();
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function renderFrame() {
    if (!V.canvas || !V.ctx) return;
    const ctx = V.ctx;
    const tr = track();
    const total = (V.audio && Number.isFinite(V.audio.duration) && V.audio.duration > 10)
      ? V.audio.duration
      : tr.total;

    ctx.save();
    const bg = ctx.createLinearGradient(0, 0, 1280, 720);
    bg.addColorStop(0, "#050912");
    bg.addColorStop(0.55, "#0a1524");
    bg.addColorStop(1, "#061816");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1280, 720);

    const ch = currentChapter(V.time);
    const lt = Math.max(0, V.time - ch.start);

    if (ch.id === 0) drawScene0(ctx, ch, lt);
    else if (ch.id === 1) drawScene1(ctx, ch, lt);
    else if (ch.id === 2) drawScene2(ctx, ch, lt);
    else drawScene3(ctx, ch, lt);

    // Subtle live studio audio level bars on top right while narrating
    if (V.playing && !V.muted) {
      for (let b = 0; b < 14; b++) {
        const h = 4 + Math.abs(Math.sin(V.time * 7.5 + b * 0.85)) * 16;
        ctx.fillStyle = b % 2 === 0 ? "rgba(16,185,129,0.75)" : "rgba(34,211,238,0.68)";
        ctx.fillRect(1110 + b * 7, 46 - h / 2, 4, h);
      }
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.fillText(V.lang === "tr" ? "STÜDYO SES · TR" : "STUDIO AUDIO · EN", 974, 50);
    }

    // Burned-in cinema subtitle card
    drawRoundedRect(ctx, 56, 584, 1168, 98, 16, "rgba(3,7,14,0.86)", "rgba(148,163,184,0.22)");
    ctx.fillStyle = "#34d399";
    ctx.font = "700 12.5px 'JetBrains Mono', monospace";
    ctx.fillText(`${tr.brandTag}  ·  ${ch.label.toUpperCase()}`, 80, 610);
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "500 17px 'Plus Jakarta Sans', sans-serif";
    const words = ch.subtitle.split(" ");
    let l1 = "", l2 = "";
    words.forEach(w => {
      if ((l1 + " " + w).length <= 98 && !l2) l1 = (l1 + " " + w).trim();
      else l2 = (l2 + " " + w).trim();
    });
    ctx.fillText(l1, 80, 639);
    if (l2) ctx.fillText(l2, 80, 665);

    ctx.restore();

    // Update timeline UI
    const pct = Math.min(100, (V.time / total) * 100);
    const fill = document.getElementById("vid-prog-fill");
    const tLbl = document.getElementById("vid-time-lbl");
    if (fill) fill.style.width = `${pct.toFixed(2)}%`;
    if (tLbl) tLbl.textContent = `${fmtTime(V.time)} / ${fmtTime(total)}`;
    tr.chapters.forEach(c => {
      const btn = document.getElementById(`vid-ch-${c.id}`);
      if (btn) {
        btn.classList.toggle("active", c.id === ch.id);
        if (btn.textContent !== c.label) btn.textContent = c.label;
      }
    });
  }

  function loop(ts) {
    V.rafId = requestAnimationFrame(loop);
    if (!V.lastTs) V.lastTs = ts;
    const dt = Math.min(0.1, (ts - V.lastTs) / 1000);
    V.lastTs = ts;
    if (V.playing) {
      if (V.audio && !V.audio.paused && Number.isFinite(V.audio.currentTime)) {
        V.time = V.audio.currentTime;
      } else {
        V.time += dt;
        if (V.time >= track().total) {
          V.time = 0;
          V.playing = false;
          stopAmbientPad();
          syncUiControls();
        }
      }
    }
    renderFrame();
  }

  function syncUiControls() {
    const tr = track();
    const btn = document.getElementById("vid-play-btn");
    const ov = document.getElementById("vid-center-overlay");
    const cap = document.getElementById("vid-play-caption");
    const vb = document.getElementById("vid-voice-btn");
    if (btn) btn.textContent = V.playing ? tr.pauseLabel : tr.playLabel;
    if (ov) ov.classList.toggle("hidden", V.playing);
    if (cap) cap.textContent = tr.overlayCaption;
    if (vb) vb.textContent = V.muted ? tr.audioOff : tr.audioOn;
    document.getElementById("vid-lang-tr")?.classList.toggle("active", V.lang === "tr");
    document.getElementById("vid-lang-en")?.classList.toggle("active", V.lang === "en");
  }

  window.KarbonCinema = {
    init() {
      const c = document.getElementById("about-video-canvas");
      if (!c) return;
      ensureAudio();
      if (V.canvas === c) { syncUiControls(); renderFrame(); return; }
      V.canvas = c;
      c.width = 1280;
      c.height = 720;
      V.ctx = c.getContext("2d");
      syncUiControls();
      renderFrame();
      if (!V.rafId) V.rafId = requestAnimationFrame(loop);
    },
    setLang(newLang) {
      if (newLang !== "tr" && newLang !== "en") return;
      const wasPlaying = V.playing;
      const prevRatio = V.time / Math.max(1, track().total);
      V.lang = newLang;
      const aud = ensureAudio();
      V.time = Math.max(0, prevRatio * track().total);
      syncUiControls();
      renderFrame();
      if (wasPlaying) {
        const seekAndPlay = () => {
          try { aud.currentTime = Math.min(V.time, (aud.duration || track().total) - 0.1); } catch {}
          aud.play().catch(() => {});
        };
        if (aud.readyState >= 1) seekAndPlay();
        else aud.addEventListener("loadedmetadata", seekAndPlay, { once: true });
      }
      window.showToast?.(newLang === "tr" ? "Tanıtım filmi dili: Türkçe (Stüdyo Ses)" : "Explainer film language: English (Studio Voice)");
    },
    play() {
      this.init();
      if (!V.playing) this.togglePlay();
    },
    togglePlay() {
      this.init();
      const aud = ensureAudio();
      V.playing = !V.playing;
      V.lastTs = 0;
      if (V.playing) {
        if (V.time < 0.2 && typeof window.playNetflixIntroSound === "function") {
          window.playNetflixIntroSound();
        }
        try { aud.currentTime = V.time; } catch {}
        aud.muted = V.muted;
        aud.play().catch(() => {});
        startAmbientPad();
      } else {
        aud.pause();
        stopAmbientPad();
      }
      syncUiControls();
    },
    jumpChapter(idx) {
      this.init();
      const ch = track().chapters[idx];
      if (!ch) return;
      const aud = ensureAudio();
      V.time = ch.start + 0.05;
      V.playing = true;
      V.lastTs = 0;
      try { aud.currentTime = V.time; } catch {}
      aud.muted = V.muted;
      aud.play().catch(() => {});
      startAmbientPad();
      syncUiControls();
      renderFrame();
    },
    scrub(ev) {
      const bar = document.getElementById("vid-prog-bar");
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      const total = (V.audio && Number.isFinite(V.audio.duration) && V.audio.duration > 10)
        ? V.audio.duration
        : track().total;
      V.time = ratio * total;
      if (V.audio) { try { V.audio.currentTime = V.time; } catch {} }
      renderFrame();
    },
    toggleVoice() {
      V.muted = !V.muted;
      if (V.audio) V.audio.muted = V.muted;
      if (V.muted) stopAmbientPad();
      else if (V.playing) startAmbientPad();
      syncUiControls();
    },
    fullscreen() {
      const wrap = document.getElementById("about-cinema-shell");
      if (!wrap) return;
      if (document.fullscreenElement) document.exitFullscreen?.();
      else wrap.requestFullscreen?.();
    },
    recordWebm() {
      this.init();
      if (!V.canvas.captureStream || typeof MediaRecorder === "undefined") {
        window.showToast?.("Tarayıcınız doğrudan video kaydını desteklemiyor.");
        return;
      }
      if (V.recorder && V.recorder.state === "recording") {
        V.recorder.stop();
        return;
      }
      try {
        const aud = ensureAudio();
        const videoStream = V.canvas.captureStream(30);
        const tracks = [...videoStream.getVideoTracks()];
        if (typeof aud.captureStream === "function") {
          tracks.push(...aud.captureStream().getAudioTracks());
        }
        const combined = new MediaStream(tracks);
        V.chunks = [];
        V.recorder = new MediaRecorder(combined, { mimeType: "video/webm" });
        V.recorder.ondataavailable = (e) => { if (e.data.size > 0) V.chunks.push(e.data); };
        V.recorder.onstop = () => {
          const blob = new Blob(V.chunks, { type: "video/webm" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `karbontr-tanitim-${V.lang}-hd.webm`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          window.showToast?.(`HD Tanıtım Videosu (${V.lang.toUpperCase()} .webm) indirildi!`);
        };
        V.time = 0;
        V.playing = true;
        V.lastTs = 0;
        try { aud.currentTime = 0; } catch {}
        aud.muted = false;
        V.muted = false;
        aud.play().catch(() => {});
        syncUiControls();
        V.recorder.start();
        window.showToast?.("HD sesli video kaydı başladı — bittiğinde otomatik inecek!");
      } catch {
        window.showToast?.("Video kaydı başlatılamadı.");
      }
    }
  };
})();
