/* KarbonTR PRO — Interactive 3D Biosphere, 3D Carbon Towers & 3D Offset Forest Engine (60 FPS, Zero External CDN) */

(function () {
  const S3D = {
    canvas: null,
    ctx: null,
    mode: "towers",       // towers | biosphere | forest
    scenario: "current",  // current | balanced | paris
    yaw: 0.62,
    pitch: 0.46,
    zoom: 1.0,
    autoOrbit: true,
    dragging: false,
    lastX: 0,
    lastY: 0,
    rafId: null,
    t: 0,
    // Smoothed live category emissions (t CO2e/yr)
    targetCats: [
      { key: "transport", label: "Ulaşım", val: 1.45, color: "#38bdf8" },
      { key: "electricity", label: "Elektrik", val: 0.68, color: "#22d3ee" },
      { key: "heating", label: "Isınma", val: 0.82, color: "#fb7185" },
      { key: "diet", label: "Beslenme", val: 1.78, color: "#10b981" },
      { key: "waste", label: "Atık", val: 0.16, color: "#a78bfa" }
    ],
    curVals: [1.45, 0.68, 0.82, 1.78, 0.16],
    totalT: 4.89,
    particles: [],
    forestTrees: [],
    provincePts: []
  };

  // Seed deterministic 3D particles, forest trees & 81 orbital province nodes
  function seedSceneData() {
    S3D.particles = Array.from({ length: 72 }, (_, i) => ({
      towerIdx: i % 5,
      ox: (Math.sin(i * 12.7) * 0.24),
      oz: (Math.cos(i * 9.3) * 0.24),
      y: (i % 18) / 18,
      speed: 0.004 + (i % 7) * 0.0012,
      size: 1.6 + (i % 3) * 0.7
    }));
    // 81 glowing nodes distributed via Fibonacci sphere (representing 81 Türkiye provinces)
    const golden = Math.PI * (3 - Math.sqrt(5));
    S3D.provincePts = Array.from({ length: 81 }, (_, i) => {
      const y = 1 - (i / 80) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, phase: i * 0.37 };
    });
    // 36 procedural low-poly trees on floating island
    S3D.forestTrees = Array.from({ length: 36 }, (_, i) => {
      const ang = i * 2.39996;
      const rad = 0.28 + Math.sqrt((i + 0.5) / 36) * 1.95;
      return {
        x: Math.cos(ang) * rad,
        z: Math.sin(ang) * rad,
        scale: 0.65 + ((i * 17) % 10) * 0.065,
        hue: i % 3 === 0 ? "#10b981" : (i % 3 === 1 ? "#059669" : "#14b8a6")
      };
    });
  }

  function project(x, y, z, w, h) {
    const cy = Math.cos(S3D.yaw), sy = Math.sin(S3D.yaw);
    const cp = Math.cos(S3D.pitch), sp = Math.sin(S3D.pitch);
    // Rotate Y (yaw)
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    // Rotate X (pitch)
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const camDist = 7.4 / S3D.zoom;
    const fov = Math.min(w, h) * 0.86;
    const depth = camDist + z2;
    const scale = fov / Math.max(1.2, depth);
    return { sx: w * 0.5 + x1 * scale, sy: h * 0.55 - y2 * scale, depth, scale };
  }

  function hexToRgba(hex, a) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "#10b981");
    if (!m) return `rgba(16,185,129,${a})`;
    return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})`;
  }

  function shadeHex(hex, factor) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "#10b981");
    if (!m) return hex;
    const r = Math.min(255, Math.max(0, Math.round(parseInt(m[1], 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(m[2], 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(m[3], 16) * factor)));
    return `rgb(${r},${g},${b})`;
  }

  function scenarioMultiplier() {
    if (S3D.scenario === "balanced") return 0.68;
    if (S3D.scenario === "paris") return Math.min(1.0, 2.0 / Math.max(S3D.totalT, 0.5));
    return 1.0;
  }

  function drawPoly(ctx, pts, fill, stroke, lineW = 1) {
    ctx.beginPath();
    ctx.moveTo(pts[0].sx, pts[0].sy);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineW; ctx.stroke(); }
  }

  /* ========== SCENE 1: 3D CARBON TOWERS (HOLOGRAPHIC EMISSIONS CITY) ========== */
  function renderTowers(ctx, w, h) {
    const mult = scenarioMultiplier();
    const gridN = 6, gridR = 2.65;
    // 1. Holographic 3D floor grid
    ctx.lineWidth = 1;
    for (let i = -gridN; i <= gridN; i++) {
      const k = (i / gridN) * gridR;
      const a1 = project(k, -1.0, -gridR, w, h);
      const a2 = project(k, -1.0, gridR, w, h);
      ctx.strokeStyle = i === 0 ? "rgba(16,185,129,0.28)" : "rgba(148,163,184,0.11)";
      ctx.beginPath(); ctx.moveTo(a1.sx, a1.sy); ctx.lineTo(a2.sx, a2.sy); ctx.stroke();
      const b1 = project(-gridR, -1.0, k, w, h);
      const b2 = project(gridR, -1.0, k, w, h);
      ctx.beginPath(); ctx.moveTo(b1.sx, b1.sy); ctx.lineTo(b2.sx, b2.sy); ctx.stroke();
    }

    // 2. Smoothly lerp tower values
    let activeTotal = 0;
    for (let i = 0; i < 5; i++) {
      const tgt = Math.max(0.06, (S3D.targetCats[i]?.val || 0.2) * mult);
      S3D.curVals[i] += (tgt - S3D.curVals[i]) * 0.09;
      activeTotal += S3D.curVals[i];
    }
    const maxVal = Math.max(2.2, ...S3D.curVals);
    const positions = [
      { x: -1.75, z: -0.55 },
      { x: -0.88, z: 0.65 },
      { x: 0.0, z: -0.75 },
      { x: 0.92, z: 0.62 },
      { x: 1.75, z: -0.45 }
    ];

    // 3. Collect all 3D faces of 5 extruded towers + sort back-to-front (painter's algorithm)
    const faces = [];
    const labels = [];
    const halfW = 0.34;
    for (let i = 0; i < 5; i++) {
      const cat = S3D.targetCats[i];
      const val = S3D.curVals[i];
      const ht = 0.25 + (val / maxVal) * 2.45;
      const { x, z } = positions[i];
      const y0 = -1.0;
      const y1 = y0 + ht;

      const v = [
        project(x - halfW, y0, z - halfW, w, h), // 0
        project(x + halfW, y0, z - halfW, w, h), // 1
        project(x + halfW, y0, z + halfW, w, h), // 2
        project(x - halfW, y0, z + halfW, w, h), // 3
        project(x - halfW, y1, z - halfW, w, h), // 4
        project(x + halfW, y1, z - halfW, w, h), // 5
        project(x + halfW, y1, z + halfW, w, h), // 6
        project(x - halfW, y1, z + halfW, w, h)  // 7
      ];
      const quads = [
        { pts: [v[0], v[1], v[5], v[4]], shade: 0.68 },
        { pts: [v[1], v[2], v[6], v[5]], shade: 0.85 },
        { pts: [v[2], v[3], v[7], v[6]], shade: 0.58 },
        { pts: [v[3], v[0], v[4], v[7]], shade: 0.76 },
        { pts: [v[4], v[5], v[6], v[7]], shade: 1.18, isTop: true }
      ];
      quads.forEach(q => {
        const avgD = (q.pts[0].depth + q.pts[1].depth + q.pts[2].depth + q.pts[3].depth) / 4;
        faces.push({
          depth: avgD,
          pts: q.pts,
          fill: q.isTop ? shadeHex(cat.color, 1.15) : hexToRgba(cat.color, q.shade * 0.82),
          stroke: hexToRgba(cat.color, q.isTop ? 0.95 : 0.45)
        });
      });

      const topCenter = project(x, y1 + 0.24, z, w, h);
      labels.push({
        sx: topCenter.sx,
        sy: topCenter.sy,
        depth: topCenter.depth,
        text: `${cat.label}`,
        val: `${val.toFixed(2)} t`,
        color: cat.color
      });
    }

    // Paris 2050 per-category fair-share translucent laser plane (~0.40 t/cat)
    const parisY = -1.0 + 0.25 + (0.45 / maxVal) * 2.45;
    const pPlane = [
      project(-2.35, parisY, -1.6, w, h),
      project(2.35, parisY, -1.6, w, h),
      project(2.35, parisY, 1.6, w, h),
      project(-2.35, parisY, 1.6, w, h)
    ];
    drawPoly(ctx, pPlane, "rgba(16,185,129,0.06)", "rgba(16,185,129,0.42)", 1.2);

    faces.sort((a, b) => b.depth - a.depth);
    faces.forEach(f => drawPoly(ctx, f.pts, f.fill, f.stroke, 1));

    // 4. Rising glowing 3D CO2 emission particles
    S3D.particles.forEach(p => {
      const idx = p.towerIdx;
      const val = S3D.curVals[idx];
      const ht = 0.25 + (val / maxVal) * 2.45;
      p.y += p.speed * (0.65 + (val / maxVal) * 1.4);
      if (p.y > 1) p.y = 0;
      const pos = positions[idx];
      const py = -1.0 + ht + p.y * 1.15;
      const pr = project(pos.x + p.ox, py, pos.z + p.oz, w, h);
      ctx.beginPath();
      ctx.arc(pr.sx, pr.sy, p.size, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(S3D.targetCats[idx].color, (1 - p.y) * 0.78);
      ctx.fill();
    });

    // 5. Crisp floating 3D tower labels
    labels.sort((a, b) => b.depth - a.depth);
    ctx.textAlign = "center";
    labels.forEach(l => {
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.fillStyle = l.color;
      ctx.fillText(l.val, l.sx, l.sy - 4);
      ctx.font = "600 10.5px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = document.documentElement.getAttribute("data-theme") === "light" ? "#0f172a" : "#e2e8f0";
      ctx.fillText(l.text, l.sx, l.sy + 9);
    });

    updateHudStats(activeTotal, "3D Karbon Kuleleri · Paris 2050 Lazer Düzlemi");
  }

  /* ========== SCENE 2: 3D LIVE BIOSPHERE PLANET (81 PROVINCE ORBITAL NETWORK) ========== */
  function renderBiosphere(ctx, w, h) {
    const mult = scenarioMultiplier();
    const activeTotal = Math.max(0.4, S3D.totalT * mult);
    const R = 1.68;
    const auraHex = activeTotal <= 2.8 ? "#10b981" : (activeTotal <= 6.4 ? "#f59e0b" : "#fb7185");
    const center = project(0, 0, 0, w, h);

    // 1. Volumetric Atmospheric Halo
    const haloR = R * center.scale * 1.42;
    const grad = ctx.createRadialGradient(center.sx, center.sy, haloR * 0.35, center.sx, center.sy, haloR);
    grad.addColorStop(0, hexToRgba(auraHex, 0.28));
    grad.addColorStop(0.68, hexToRgba(auraHex, 0.08));
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(center.sx, center.sy, haloR, 0, Math.PI * 2); ctx.fill();

    // 2. Sphere Meridians & Latitude Rings
    ctx.lineWidth = 1;
    for (let m = 0; m < 12; m++) {
      const phi = (m / 12) * Math.PI;
      ctx.beginPath();
      for (let s = 0; s <= 32; s++) {
        const th = (s / 32) * Math.PI * 2;
        const p = project(R * Math.sin(th) * Math.cos(phi), R * Math.cos(th), R * Math.sin(th) * Math.sin(phi), w, h);
        if (s === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = hexToRgba(auraHex, 0.16);
      ctx.stroke();
    }
    for (let lat = -2; lat <= 2; lat++) {
      const y = (lat / 3) * R;
      const rLat = Math.sqrt(Math.max(0, R * R - y * y));
      ctx.beginPath();
      for (let s = 0; s <= 36; s++) {
        const th = (s / 36) * Math.PI * 2;
        const p = project(rLat * Math.cos(th), y, rLat * Math.sin(th), w, h);
        if (s === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = lat === 0 ? hexToRgba(auraHex, 0.38) : "rgba(148,163,184,0.14)";
      ctx.stroke();
    }

    // 3. 2 Tilted Orbital Satellite Telemetry Rings
    [
      { rx: 2.38, tilt: 0.42, col: "#22d3ee", spd: 0.9 },
      { rx: 2.68, tilt: -0.52, col: "#10b981", spd: -0.65 }
    ].forEach((ring, idx) => {
      ctx.beginPath();
      for (let s = 0; s <= 48; s++) {
        const a = (s / 48) * Math.PI * 2;
        const x = ring.rx * Math.cos(a);
        const z = ring.rx * Math.sin(a);
        const y = Math.sin(a) * ring.rx * Math.sin(ring.tilt);
        const p = project(x, y, z * Math.cos(ring.tilt), w, h);
        if (s === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = hexToRgba(ring.col, 0.28);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Orbiting telemetry satellite dot
      const sa = S3D.t * ring.spd + idx * 2.1;
      const sat = project(
        ring.rx * Math.cos(sa),
        Math.sin(sa) * ring.rx * Math.sin(ring.tilt),
        ring.rx * Math.sin(sa) * Math.cos(ring.tilt),
        w, h
      );
      ctx.beginPath(); ctx.arc(sat.sx, sat.sy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = ring.col; ctx.fill();
    });

    // 4. 81 Glowing Province Nodes on the 3D Sphere Surface
    const projectedNodes = S3D.provincePts.map(pt => {
      const p = project(pt.x * R, pt.y * R, pt.z * R, w, h);
      return { ...p, phase: pt.phase };
    });
    projectedNodes.sort((a, b) => b.depth - a.depth);
    projectedNodes.forEach(n => {
      const front = n.depth < (7.4 / S3D.zoom);
      const pulse = 0.65 + 0.35 * Math.sin(S3D.t * 2.4 + n.phase);
      ctx.beginPath();
      ctx.arc(n.sx, n.sy, front ? 2.5 + pulse : 1.4, 0, Math.PI * 2);
      ctx.fillStyle = front ? hexToRgba(auraHex, 0.92) : hexToRgba(auraHex, 0.22);
      ctx.fill();
    });

    updateHudStats(activeTotal, "3D Canlı Biyosfer Gezegeni · 81 İl Yörünge Ağı");
  }

  /* ========== SCENE 3: 3D OFFSET FOREST ISLAND (MATURE TREES ECOSYSTEM) ========== */
  function renderForest(ctx, w, h) {
    const mult = scenarioMultiplier();
    const activeTotal = Math.max(0.4, S3D.totalT * mult);
    const treesNeeded = Math.round((activeTotal * 1000) / 22);
    const visibleTreeCount = Math.min(36, Math.max(6, Math.round((treesNeeded / 320) * 36)));

    // 1. Floating Isometric 3D Terrarium Island Base (octagon prism)
    const rTop = 2.45, yTop = -0.65, yBot = -1.12;
    const topPts = [], botPts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      topPts.push(project(Math.cos(a) * rTop, yTop, Math.sin(a) * rTop, w, h));
      botPts.push(project(Math.cos(a) * (rTop * 0.82), yBot, Math.sin(a) * (rTop * 0.82), w, h));
    }
    // Cliff sides
    for (let i = 0; i < 10; i++) {
      const ni = (i + 1) % 10;
      drawPoly(ctx, [topPts[i], topPts[ni], botPts[ni], botPts[i]], "rgba(30,41,59,0.72)", "rgba(16,185,129,0.22)", 1);
    }
    drawPoly(ctx, topPts, "rgba(6,78,59,0.58)", "rgba(16,185,129,0.65)", 1.5);

    // 2. Depth-sorted 3D Pine Trees
    const trees = S3D.forestTrees.slice(0, visibleTreeCount).map(tr => {
      const base = project(tr.x, yTop, tr.z, w, h);
      return { ...tr, depth: base.depth };
    });
    trees.sort((a, b) => b.depth - a.depth);

    trees.forEach(tr => {
      const sc = tr.scale;
      // Trunk
      const b0 = project(tr.x, yTop, tr.z, w, h);
      const b1 = project(tr.x, yTop + 0.25 * sc, tr.z, w, h);
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = Math.max(2, b0.scale * 0.06 * sc);
      ctx.beginPath(); ctx.moveTo(b0.sx, b0.sy); ctx.lineTo(b1.sx, b1.sy); ctx.stroke();

      // 2-tier 3D shaded pine foliage cones
      [
        { yL: yTop + 0.2 * sc, yH: yTop + 0.72 * sc, rad: 0.26 * sc, col: tr.hue },
        { yL: yTop + 0.52 * sc, yH: yTop + 1.04 * sc, rad: 0.19 * sc, col: "#34d399" }
      ].forEach(tier => {
        const apex = project(tr.x, tier.yH, tr.z, w, h);
        const lPt = project(tr.x - tier.rad, tier.yL, tr.z, w, h);
        const rPt = project(tr.x + tier.rad, tier.yL, tr.z, w, h);
        const fPt = project(tr.x, tier.yL, tr.z + tier.rad, w, h);
        drawPoly(ctx, [apex, lPt, fPt], hexToRgba(tier.col, 0.88), hexToRgba("#a7f3d0", 0.3), 0.8);
        drawPoly(ctx, [apex, fPt, rPt], shadeHex(tier.col, 0.72), hexToRgba("#a7f3d0", 0.25), 0.8);
      });
    });

    // 3. Rising O2 Firefly Particles
    for (let i = 0; i < 28; i++) {
      const p = S3D.particles[i];
      p.y += 0.005;
      if (p.y > 1) p.y = 0;
      const ang = i * 1.1 + S3D.t * 0.4;
      const rad = 0.4 + (i % 6) * 0.32;
      const pr = project(Math.cos(ang) * rad, yTop + 0.3 + p.y * 1.4, Math.sin(ang) * rad, w, h);
      ctx.beginPath(); ctx.arc(pr.sx, pr.sy, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(52,211,153,${(1 - p.y) * 0.85})`;
      ctx.fill();
    }

    updateHudStats(activeTotal, `3D Dengeleme Ormanı · ${treesNeeded} Yetişkin Ağaç (${(activeTotal / 6.5).toFixed(2)} ha)`);
  }

  function updateHudStats(activeTotal, subtitle) {
    const tEl = document.getElementById("s3d-hud-total");
    const subEl = document.getElementById("s3d-hud-sub");
    if (tEl) tEl.textContent = `${activeTotal.toFixed(2)} t CO₂e/yıl`;
    if (subEl) subEl.textContent = subtitle;
  }

  function frame() {
    S3D.rafId = requestAnimationFrame(frame);
    if (!S3D.canvas || !S3D.ctx) return;
    // Pause work if view is hidden to keep battery/CPU 0%
    if (S3D.canvas.offsetParent === null) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = S3D.canvas.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (S3D.canvas.width !== targetW || S3D.canvas.height !== targetH) {
      S3D.canvas.width = targetW;
      S3D.canvas.height = targetH;
    }

    const ctx = S3D.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);
    const w = rect.width, h = rect.height;

    // Adaptive Light/Dark Aurora Canvas Background
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    if (isLight) {
      bg.addColorStop(0, "#f0fdf9");
      bg.addColorStop(0.65, "#e6f0f9");
      bg.addColorStop(1, "#dce7f4");
    } else {
      bg.addColorStop(0, "#0b1726");
      bg.addColorStop(0.65, "#060b14");
      bg.addColorStop(1, "#04070d");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    S3D.t += 0.016;
    if (S3D.autoOrbit && !S3D.dragging) {
      S3D.yaw += 0.0055;
    }

    if (S3D.mode === "biosphere") renderBiosphere(ctx, w, h);
    else if (S3D.mode === "forest") renderForest(ctx, w, h);
    else renderTowers(ctx, w, h);

    ctx.restore();
  }

  function attachControls(canvas) {
    canvas.addEventListener("pointerdown", (e) => {
      S3D.dragging = true;
      S3D.lastX = e.clientX;
      S3D.lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!S3D.dragging) return;
      const dx = e.clientX - S3D.lastX;
      const dy = e.clientY - S3D.lastY;
      S3D.lastX = e.clientX;
      S3D.lastY = e.clientY;
      S3D.yaw += dx * 0.01;
      S3D.pitch = Math.max(-0.15, Math.min(1.15, S3D.pitch + dy * 0.008));
    });
    const endDrag = () => { S3D.dragging = false; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
  }

  window.Studio3D = {
    init() {
      const c = document.getElementById("studio-3d-canvas");
      if (!c) return;
      if (S3D.canvas === c) return;
      seedSceneData();
      S3D.canvas = c;
      S3D.ctx = c.getContext("2d");
      attachControls(c);
      if (!S3D.rafId) frame();
    },
    syncFromResult(res) {
      if (!res || !Array.isArray(res.categories)) return;
      S3D.totalT = Number(res.total_annual_t_co2e || 4.89);
      const map = Object.fromEntries(res.categories.map(c => [c.category, Number(c.annual_t_co2e || 0)]));
      S3D.targetCats.forEach(tc => { tc.val = map[tc.key] ?? tc.val; });
    },
    setMode(mode) {
      if (!["towers", "biosphere", "forest"].includes(mode)) return;
      S3D.mode = mode;
      ["towers", "biosphere", "forest"].forEach(m => {
        document.getElementById(`s3d-mode-${m}`)?.classList.toggle("active", m === mode);
      });
    },
    setScenario(scen) {
      if (!["current", "balanced", "paris"].includes(scen)) return;
      S3D.scenario = scen;
      ["current", "balanced", "paris"].forEach(s => {
        document.getElementById(`s3d-scen-${s}`)?.classList.toggle("active", s === scen);
      });
    },
    zoomBy(delta) {
      S3D.zoom = Math.max(0.65, Math.min(1.65, S3D.zoom + delta));
    },
    toggleOrbit() {
      S3D.autoOrbit = !S3D.autoOrbit;
      const btn = document.getElementById("s3d-orbit-btn");
      if (btn) btn.classList.toggle("active", S3D.autoOrbit);
    },
    exportPng() {
      if (!S3D.canvas) return;
      const a = document.createElement("a");
      a.href = S3D.canvas.toDataURL("image/png");
      a.download = `karbontr-3d-${S3D.mode}-${S3D.scenario}.png`;
      a.click();
    }
  };
})();
