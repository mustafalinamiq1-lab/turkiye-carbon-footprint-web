/* KarbonTR PRO — 60 FPS HD Interactive Cinema Explainer Video Player (Site Hakkında)
 * Features: 4 Motion-Graphics Chapters (36s), Scrubbable Timeline, Turkish Subtitles,
 * Synchronized Optional Turkish Voiceover, Fullscreen & 1-Click .webm Video Recording Export.
 */

(function () {
  const TOTAL_DUR = 36.0; // seconds
  const CHAPTERS = [
    {
      id: 0, start: 0.0, end: 9.0,
      label: "1. Hedeflerimiz",
      title: "Neden KarbonTR PRO?",
      subtitle: "Yabancı karbon hesaplayıcıları Türkiye elektriğini AB-27 (0.251) ile ölçerek -%47,05 hata yapar. KarbonTR, resmi T.C. ETKB EVÇED 0.474 faktörüyle %100 ücretsiz ve KVKK uyumlu bilimsel ölçüm sunar."
    },
    {
      id: 1, start: 9.0, end: 18.0,
      label: "2. Nasıl Kullanılır?",
      title: "3 Basit Adımda Hesapla ve Azalt",
      subtitle: "1) Ulaşım, Elektrik, Isınma, Beslenme ve Atık adımlarını gir. 2) Anlık yıllık ton, ağaç eşdeğeri ve kişisel hedef farkını gör. 3) What-If Simülatöründe 10 yıllık TL tasarrufunu hesaplayıp PDF rapor indir."
    },
    {
      id: 2, start: 18.0, end: 27.0,
      label: "3. 81 İl, 3D & AI",
      title: "81 İl Canlı Veri, 3D Stüdyo & KarbonAI v8",
      subtitle: "01 Adana'dan 81 Düzce'ye Open-Meteo, NOAA CO₂ ve World Bank canlı akışları; 360° 3D Kuleler, 3D Biyosfer Gezegeni, 3D Orman ve 25 niyetli sıfır halüsinasyonlu KarbonAI v8 seninle."
    },
    {
      id: 3, start: 27.0, end: 36.0,
      label: "4. Bilimsel Kanıt",
      title: "Akademik Şeffaflık & Paris 2050 Hedefi",
      subtitle: "40 JSON Schema doğrulamalı faktör, RSS + 2.000 Monte Carlo belirsizlik analizi, %91,4 motor test kapsamı ve 0 High OWASP ZAP güvenliği. Hemen kendi profilini hesaplayarak iklim yolculuğuna başla."
    }
  ];

  const V = {
    canvas: null,
    ctx: null,
    playing: false,
    time: 0,
    lastTs: 0,
    voiceOn: true,
    spokenChap: -1,
    rafId: null,
    recorder: null,
    chunks: []
  };

  function easeOutCubic(x) {
    const c = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - c, 3);
  }

  function currentChapter(t) {
    return CHAPTERS.find(c => t >= c.start && t < c.end) || CHAPTERS[CHAPTERS.length - 1];
  }

  function speakChapter(ch) {
    if (!V.voiceOn || !window.speechSynthesis) return;
    if (V.spokenChap === ch.id) return;
    V.spokenChap = ch.id;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${ch.title}. ${ch.subtitle}`);
    u.lang = "tr-TR";
    u.rate = 1.04;
    window.speechSynthesis.speak(u);
  }

  function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  }

  /* ========== SCENE RENDERERS (1280x720 LOGICAL COORDINATE SPACE) ========== */
  function drawScene0(ctx, lt) {
    const p1 = easeOutCubic(lt / 1.4);
    const p2 = easeOutCubic((lt - 1.2) / 1.5);
    const p3 = easeOutCubic((lt - 2.6) / 1.6);

    // Subtle animated grid
    ctx.strokeStyle = "rgba(16,185,129,0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1280; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 720); ctx.stroke(); }
    for (let y = 0; y <= 720; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }

    // Left narrative title
    ctx.save();
    ctx.globalAlpha = p1;
    drawRoundedRect(ctx, 84, 96, 250, 34, 17, "rgba(16,185,129,0.16)", "rgba(16,185,129,0.45)");
    ctx.fillStyle = "#34d399";
    ctx.font = "700 14px 'JetBrains Mono', monospace";
    ctx.fillText("BÖLÜM 01 · HEDEFLERİMİZ", 104, 118);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 50px 'Space Grotesk', sans-serif";
    ctx.fillText("Neden KarbonTR?", 84, 198 - (1 - p1) * 18);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Türkiye'ye özgü yaşam tarzı emisyonları için", 84, 246);
    ctx.fillText("şeffaf, 0 TL ve bilimsel karbon hesaplama sistemi.", 84, 278);
    ctx.restore();

    // Right animated EVÇED vs AB-27 ablation visual card
    ctx.save();
    ctx.globalAlpha = p2;
    drawRoundedRect(ctx, 680, 120, 516, 405, 22, "rgba(15,23,42,0.85)", "rgba(148,163,184,0.22)");
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Elektrik Şebeke Faktörü Farkı (kg CO₂e / kWh)", 716, 168);

    // Bar 1: EVÇED TR LV
    ctx.fillStyle = "#34d399";
    ctx.font = "700 16px 'JetBrains Mono', monospace";
    ctx.fillText("T.C. ETKB EVÇED (Türkiye LV)", 716, 226);
    ctx.fillText("0.474 kg/kWh", 1030, 226);
    drawRoundedRect(ctx, 716, 242, 444, 34, 10, "rgba(30,41,59,0.9)", null);
    drawRoundedRect(ctx, 716, 242, Math.max(12, 444 * p2), 34, 10, "#10b981", null);

    // Bar 2: EU-27 Foreign Calculators
    ctx.fillStyle = "#fb7185";
    ctx.fillText("Yabancı Araçlar (AB-27 Ort.)", 716, 326);
    ctx.fillText("0.251 kg/kWh", 1030, 326);
    drawRoundedRect(ctx, 716, 342, 444, 34, 10, "rgba(30,41,59,0.9)", null);
    drawRoundedRect(ctx, 716, 342, Math.max(12, 444 * 0.529 * p2), 34, 10, "#f43f5e", null);

    // Callout badge
    ctx.globalAlpha = p3;
    drawRoundedRect(ctx, 716, 412, 444, 76, 14, "rgba(244,63,94,0.14)", "rgba(244,63,94,0.4)");
    ctx.fillStyle = "#fda4af";
    ctx.font = "700 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("-%47,05 Eksik Ölçüm Hatasını Giderir", 740, 446);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 14px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Resmi Türkiye T&D kayıpları + LPG, kömür, dolmuş, YHT dahil", 740, 472);
    ctx.restore();

    // Bottom 3 Goal Pills on left
    ctx.save();
    ctx.globalAlpha = p3;
    [
      ["Paris 2050", "2.0 t/kişi hedefi"],
      ["KVKK 6698", "Varsayılan anonim mod"],
      ["%100 Ücretsiz", "0 TL · Açık kaynak"]
    ].forEach(([h, s], i) => {
      const bx = 84 + i * 184;
      drawRoundedRect(ctx, bx, 355, 170, 96, 14, "rgba(15,23,42,0.78)", "rgba(16,185,129,0.32)");
      ctx.fillStyle = "#10b981";
      ctx.font = "800 20px 'Space Grotesk', sans-serif";
      ctx.fillText(h, bx + 16, 395);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 13px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(s, bx + 16, 424);
    });
    ctx.restore();
  }

  function drawScene1(ctx, lt) {
    const p1 = easeOutCubic(lt / 1.2);
    drawRoundedRect(ctx, 84, 86, 268, 34, 17, "rgba(6,182,212,0.16)", "rgba(6,182,212,0.45)");
    ctx.fillStyle = "#22d3ee";
    ctx.font = "700 14px 'JetBrains Mono', monospace";
    ctx.fillText("BÖLÜM 02 · NASIL KULLANILIR?", 102, 108);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 46px 'Space Grotesk', sans-serif";
    ctx.fillText("3 Basit Adımda Kişisel Analiz", 84, 178);

    const steps = [
      { n: "01", t: "Bilgilerini Gir", d: "5 Adım: Ulaşım, Elektrik,\nIsınma, Beslenme & Atık.\nİstersen TL faturanı yaz.", col: "#10b981", delay: 0.4 },
      { n: "02", t: "Canlı Sonucunu Gör", d: "Anlık yıllık ton (CO₂e),\nağaç eşdeğeri, 5-eksenli\nradar ve kişisel hedefin.", col: "#22d3ee", delay: 1.8 },
      { n: "03", t: "Azalt & Rapor İndir", d: "What-If şelalesinde 10\nyıllık TL kazancını gör;\nPDF & JSON dışa aktar.", col: "#a78bfa", delay: 3.2 }
    ];
    steps.forEach((st, i) => {
      const sp = easeOutCubic((lt - st.delay) / 1.1);
      ctx.save();
      ctx.globalAlpha = sp;
      const x = 84 + i * 380;
      const y = 230 + (1 - sp) * 24;
      drawRoundedRect(ctx, x, y, 348, 280, 20, "rgba(15,23,42,0.88)", st.col);
      drawRoundedRect(ctx, x + 24, y + 26, 56, 36, 10, st.col, null);
      ctx.fillStyle = "#031510";
      ctx.font = "800 18px 'JetBrains Mono', monospace";
      ctx.fillText(st.n, x + 40, y + 50);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 26px 'Space Grotesk', sans-serif";
      ctx.fillText(st.t, x + 24, y + 106);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 17px 'Plus Jakarta Sans', sans-serif";
      st.d.split("\n").forEach((line, li) => ctx.fillText(line, x + 24, y + 148 + li * 28));

      // Live animated progress pill at bottom of card
      drawRoundedRect(ctx, x + 24, y + 240, 300, 10, 5, "rgba(30,41,59,0.9)", null);
      drawRoundedRect(ctx, x + 24, y + 240, Math.max(10, 300 * sp), 10, 5, st.col, null);
      ctx.restore();
    });

    // Animated connecting arrows
    ctx.globalAlpha = p1;
    ctx.fillStyle = "#64748b";
    ctx.font = "800 28px sans-serif";
    ctx.fillText("→", 440, 376);
    ctx.fillText("→", 820, 376);
  }

  function drawScene2(ctx, lt) {
    const p1 = easeOutCubic(lt / 1.2);
    drawRoundedRect(ctx, 84, 86, 310, 34, 17, "rgba(16,185,129,0.16)", "rgba(16,185,129,0.45)");
    ctx.fillStyle = "#34d399";
    ctx.font = "700 14px 'JetBrains Mono', monospace";
    ctx.fillText("BÖLÜM 03 · 81 İL, 3D & KARBONAI v8", 102, 108);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 44px 'Space Grotesk', sans-serif";
    ctx.fillText("Canlı Veri, 3D Stüdyo & Yapay Zeka", 84, 174);

    // Left: Animated 3D Holographic Rotating Globe + 81 Orbital Nodes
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

    // Orbiting dots
    for (let i = 0; i < 24; i++) {
      const ang = i * 0.62 + lt * 0.7;
      const ox = cx + Math.cos(ang) * (R * 0.84) * Math.sin(i * 0.4 + 0.5);
      const oy = cy + Math.sin(i * 0.7) * (R * 0.78);
      ctx.beginPath(); ctx.arc(ox, oy, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? "#34d399" : "#38bdf8";
      ctx.fill();
    }
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 15px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("81 İL CANLI · 60 FPS 3D", cx, cy + R + 34);
    ctx.textAlign = "left";

    // Right: 4 Live Capability Modules animating in
    const mods = [
      ["81 İl Canlı Telemetri", "Open-Meteo + MET Norway hava, EAQI/PM2.5 & NOAA 429 ppm", "#38bdf8"],
      ["Türkiye Ulusal Veri Merkezi", "World Bank (EDGAR AR5) Günlük · Aylık · Yıllık grafikler", "#10b981"],
      ["KarbonAI v8 Neural (25 Niyet)", "EV/Isı Pompası ROI, Orman, Beslenme, SKDM & 3D Komuta", "#22d3ee"],
      ["3D Biyosfer & Dengeleme Ormanı", "360° 3D Kuleler, 3D Gezegen, 3D Orman + PNG çıktı", "#a78bfa"]
    ];
    mods.forEach(([h, d, col], idx) => {
      const mp = easeOutCubic((lt - idx * 0.9) / 1.0);
      ctx.save();
      ctx.globalAlpha = mp * p1;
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

  function drawScene3(ctx, lt) {
    const p1 = easeOutCubic(lt / 1.2);
    drawRoundedRect(ctx, 84, 86, 290, 34, 17, "rgba(139,92,246,0.18)", "rgba(139,92,246,0.5)");
    ctx.fillStyle = "#c4b5fd";
    ctx.font = "700 14px 'JetBrains Mono', monospace";
    ctx.fillText("BÖLÜM 04 · BİLİMSEL KANIT", 104, 108);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 46px 'Space Grotesk', sans-serif";
    ctx.fillText("Doğrulanmış Mühendislik Kalitesi", 84, 180);

    const kpis = [
      ["40", "JSON Schema Faktör", "#10b981"],
      ["55 / 55", "Referans Vaka Doğruluğu", "#22d3ee"],
      ["%91.4", "Motor Test Kapsamı", "#38bdf8"],
      ["0 High", "OWASP ZAP Güvenlik", "#a78bfa"]
    ];
    kpis.forEach(([v, l, col], i) => {
      const kp = easeOutCubic((lt - i * 0.5) / 1.0);
      ctx.save();
      ctx.globalAlpha = kp;
      const x = 84 + i * 282;
      drawRoundedRect(ctx, x, 224, 260, 140, 18, "rgba(15,23,42,0.88)", col);
      ctx.fillStyle = col;
      ctx.font = "800 44px 'Space Grotesk', sans-serif";
      ctx.fillText(v, x + 24, 294);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 16px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(l, x + 24, 336);
      ctx.restore();
    });

    // Closing Banner
    const pEnd = easeOutCubic((lt - 2.2) / 1.2);
    ctx.save();
    ctx.globalAlpha = pEnd * p1;
    drawRoundedRect(ctx, 84, 404, 1106, 134, 22, "rgba(16,185,129,0.12)", "rgba(16,185,129,0.5)");
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 30px 'Space Grotesk', sans-serif";
    ctx.fillText("İstanbul Aydın Üniversitesi · Bitirme Projesi", 118, 456);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Namig Mustafayev (B2105.010145) · Danışman: Dr. Öğr. Üyesi Selçuk Şener · karbontr-web.onrender.com", 118, 496);
    ctx.restore();
  }

  function renderFrame() {
    if (!V.canvas || !V.ctx) return;
    const ctx = V.ctx;
    ctx.save();

    // Rich cinema dark gradient backdrop (1280x720)
    const bg = ctx.createLinearGradient(0, 0, 1280, 720);
    bg.addColorStop(0, "#050912");
    bg.addColorStop(0.55, "#0a1524");
    bg.addColorStop(1, "#061816");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1280, 720);

    const ch = currentChapter(V.time);
    const lt = Math.max(0, V.time - ch.start);

    if (ch.id === 0) drawScene0(ctx, lt);
    else if (ch.id === 1) drawScene1(ctx, lt);
    else if (ch.id === 2) drawScene2(ctx, lt);
    else drawScene3(ctx, lt);

    // Cinema bottom subtitle bar (burned right into canvas so .webm export includes subtitles!)
    drawRoundedRect(ctx, 56, 588, 1168, 92, 16, "rgba(3,7,14,0.82)", "rgba(148,163,184,0.2)");
    ctx.fillStyle = "#34d399";
    ctx.font = "700 13px 'JetBrains Mono', monospace";
    ctx.fillText(`KARBONTR TANITIM · ${ch.label.toUpperCase()}`, 80, 614);
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "500 17px 'Plus Jakarta Sans', sans-serif";
    // Word-wrap subtitle to 2 crisp lines
    const words = ch.subtitle.split(" ");
    let l1 = "", l2 = "";
    words.forEach(w => {
      if ((l1 + " " + w).length <= 96 && !l2) l1 = (l1 + " " + w).trim();
      else l2 = (l2 + " " + w).trim();
    });
    ctx.fillText(l1, 80, 642);
    if (l2) ctx.fillText(l2, 80, 666);

    ctx.restore();

    // Sync UI timeline & active chapter pill
    const pct = Math.min(100, (V.time / TOTAL_DUR) * 100);
    const fill = document.getElementById("vid-prog-fill");
    const tLbl = document.getElementById("vid-time-lbl");
    if (fill) fill.style.width = `${pct.toFixed(2)}%`;
    if (tLbl) {
      const s = Math.floor(V.time);
      tLbl.textContent = `0:${String(s).padStart(2, "0")} / 0:${String(Math.floor(TOTAL_DUR)).padStart(2, "0")}`;
    }
    CHAPTERS.forEach(c => {
      document.getElementById(`vid-ch-${c.id}`)?.classList.toggle("active", c.id === ch.id);
    });
  }

  function loop(ts) {
    V.rafId = requestAnimationFrame(loop);
    if (!V.lastTs) V.lastTs = ts;
    const dt = Math.min(0.1, (ts - V.lastTs) / 1000);
    V.lastTs = ts;
    if (V.playing) {
      V.time += dt;
      const ch = currentChapter(V.time);
      speakChapter(ch);
      if (V.time >= TOTAL_DUR) {
        V.time = 0;
        V.playing = false;
        V.spokenChap = -1;
        syncPlayButtons();
        if (V.recorder && V.recorder.state === "recording") V.recorder.stop();
      }
    }
    renderFrame();
  }

  function syncPlayButtons() {
    const btn = document.getElementById("vid-play-btn");
    const ov = document.getElementById("vid-center-overlay");
    if (btn) btn.textContent = V.playing ? "Duraklat" : "Oynat";
    if (ov) ov.classList.toggle("hidden", V.playing);
  }

  window.KarbonCinema = {
    init() {
      const c = document.getElementById("about-video-canvas");
      if (!c) return;
      if (V.canvas === c) { renderFrame(); return; }
      V.canvas = c;
      c.width = 1280;
      c.height = 720;
      V.ctx = c.getContext("2d");
      renderFrame();
      if (!V.rafId) V.rafId = requestAnimationFrame(loop);
    },
    play() {
      this.init();
      if (!V.playing) this.togglePlay();
    },
    togglePlay() {
      this.init();
      V.playing = !V.playing;
      V.lastTs = 0;
      if (V.playing) {
        if (V.time < 0.2 && typeof window.playNetflixIntroSound === "function") {
          window.playNetflixIntroSound();
        }
        V.spokenChap = -1;
        speakChapter(currentChapter(V.time));
      } else if (window.speechSynthesis?.speaking) {
        window.speechSynthesis.cancel();
      }
      syncPlayButtons();
    },
    jumpChapter(idx) {
      this.init();
      const ch = CHAPTERS[idx];
      if (!ch) return;
      V.time = ch.start + 0.05;
      V.spokenChap = -1;
      V.playing = true;
      V.lastTs = 0;
      speakChapter(ch);
      syncPlayButtons();
      renderFrame();
    },
    scrub(ev) {
      const bar = document.getElementById("vid-prog-bar");
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      V.time = ratio * TOTAL_DUR;
      V.spokenChap = -1;
      if (V.playing) speakChapter(currentChapter(V.time));
      renderFrame();
    },
    toggleVoice() {
      V.voiceOn = !V.voiceOn;
      const b = document.getElementById("vid-voice-btn");
      if (b) b.textContent = V.voiceOn ? "Sesli Anlatım: Açık" : "Sesli Anlatım: Kapalı";
      if (!V.voiceOn && window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
      else if (V.voiceOn && V.playing) { V.spokenChap = -1; speakChapter(currentChapter(V.time)); }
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
        const stream = V.canvas.captureStream(30);
        V.chunks = [];
        V.recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
        V.recorder.ondataavailable = (e) => { if (e.data.size > 0) V.chunks.push(e.data); };
        V.recorder.onstop = () => {
          const blob = new Blob(V.chunks, { type: "video/webm" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "karbontr-tanitim-hd.webm";
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          window.showToast?.("HD Tanıtım Videosu (.webm) indirildi!");
        };
        V.time = 0;
        V.playing = true;
        V.lastTs = 0;
        syncPlayButtons();
        V.recorder.start();
        window.showToast?.("36 sn HD video kaydı başladı — bittiğinde otomatik inecek!");
      } catch {
        window.showToast?.("Video kaydı başlatılamadı.");
      }
    }
  };
})();
