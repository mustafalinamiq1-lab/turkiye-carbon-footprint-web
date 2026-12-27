/* KarbonTR PRO — True 3D Carbon Towers, Shaded 3D Biosphere & Closed-Mesh 3D Offset Forest Engine (Zero Z-Fighting, 60/120 FPS) */

(function () {
  const S3D = {
    canvas: null,
    ctx: null,
    mode: "towers",       // towers | biosphere | forest
    scenario: "current",  // current | balanced | paris
    yaw: 0.62,
    pitch: 0.44,
    zoom: 1.0,
    autoOrbit: true,
    dragging: false,
    lastX: 0,
    lastY: 0,
    rafId: null,
    lastTs: 0,
    t: 0,
    targetCats: [
      { key: "transport", labelTr: "Ulaşım", labelEn: "Transport", val: 1.45, color: "#38bdf8" },
      { key: "electricity", labelTr: "Elektrik", labelEn: "Electricity", val: 0.68, color: "#22d3ee" },
      { key: "heating", labelTr: "Isınma", labelEn: "Heating", val: 0.82, color: "#fb7185" },
      { key: "diet", labelTr: "Beslenme", labelEn: "Diet", val: 1.78, color: "#10b981" },
      { key: "waste", labelTr: "Atık", labelEn: "Waste", val: 0.16, color: "#a78bfa" }
    ],
    curVals: [1.45, 0.68, 0.82, 1.78, 0.16],
    totalT: 4.89,
    particles: [],
    forestTrees: [],
    provincePts: []
  };

  function isEn() {
    return (document.documentElement.getAttribute("lang") || "tr").toLowerCase().startsWith("en");
  }

  function seedSceneData() {
    S3D.particles = Array.from({ length: 70 }, (_, i) => ({
      towerIdx: i % 5,
      ox: Math.sin(i * 12.7) * 0.22,
      oz: Math.cos(i * 9.3) * 0.22,
      y: (i % 18) / 18,
      speed: 0.24 + (i % 7) * 0.06,
      size: 1.5 + (i % 3) * 0.65
    }));
    const golden = Math.PI * (3 - Math.sqrt(5));
    S3D.provincePts = Array.from({ length: 81 }, (_, i) => {
      const y = 1 - (i / 80) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, phase: i * 0.37 };
    });
    S3D.forestTrees = Array.from({ length: 36 }, (_, i) => {
      const ang = i * 2.39996;
      const rad = 0.28 + Math.sqrt((i + 0.5) / 36) * 1.92;
      return {
        x: Math.cos(ang) * rad,
        z: Math.sin(ang) * rad,
        scale: 0.66 + ((i * 17) % 10) * 0.058,
        hue: i % 3 === 0 ? "#10b981" : (i % 3 === 1 ? "#059669" : "#14b8a6")
      };
    });
  }

  // Right-handed camera projection (y-up, camera looking from -z toward +z depth)
  function project(x, y, z, w, h) {
    const cy = Math.cos(S3D.yaw), sy = Math.sin(S3D.yaw);
    const cp = Math.cos(S3D.pitch), sp = Math.sin(S3D.pitch);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const camDist = 7.8 / S3D.zoom;
    const fov = Math.min(w, h) * 0.84;
    const depth = Math.max(1.4, camDist + z2);
    const scale = fov / depth;
    return { sx: w * 0.5 + x1 * scale, sy: h * 0.59 - y2 * scale, depth, z2, scale };
  }

  // 2D screen-space signed area for backface culling (CCW in 3D projects to signed2DArea < 0 because screen Y is down)
  function isFrontFacing(p0, p1, p2) {
    const cross = (p1.sx - p0.sx) * (p2.sy - p0.sy) - (p1.sy - p0.sy) * (p2.sx - p0.sx);
    return cross < 0;
  }

  function hexToRgba(hex, a) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "#10b981");
    if (!m) return `rgba(16,185,129,${a})`;
    return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})`;
  }

  function shadeHex(hex, factor, alpha = 1) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "#10b981");
    if (!m) return hex;
    const r = Math.min(255, Math.max(0, Math.round(parseInt(m[1], 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(m[2], 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(m[3], 16) * factor)));
    return alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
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
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineW; ctx.lineJoin = "round"; ctx.stroke(); }
  }

  /* ========== SCENE 1: 3D CARBON TOWERS (BACKFACE-CULLED, ZERO Z-FIGHTING) ========== */
  function renderTowers(ctx, w, h, dt, isLight) {
    const mult = scenarioMultiplier();
    const gridN = 6, gridR = 2.6;
    ctx.lineWidth = 1;
    for (let i = -gridN; i <= gridN; i++) {
      const k = (i / gridN) * gridR;
      const a1 = project(k, -1.0, -gridR, w, h);
      const a2 = project(k, -1.0, gridR, w, h);
      ctx.strokeStyle = i === 0
        ? "rgba(16,185,129,0.34)"
        : (isLight ? "rgba(15,23,42,0.09)" : "rgba(148,163,184,0.12)");
      ctx.beginPath(); ctx.moveTo(a1.sx, a1.sy); ctx.lineTo(a2.sx, a2.sy); ctx.stroke();
      const b1 = project(-gridR, -1.0, k, w, h);
      const b2 = project(gridR, -1.0, k, w, h);
      ctx.beginPath(); ctx.moveTo(b1.sx, b1.sy); ctx.lineTo(b2.sx, b2.sy); ctx.stroke();
    }

    const lerp = Math.min(1, dt * 7.5);
    let activeTotal = 0;
    for (let i = 0; i < 5; i++) {
      const tgt = Math.max(0.06, (S3D.targetCats[i]?.val || 0.2) * mult);
      S3D.curVals[i] += (tgt - S3D.curVals[i]) * lerp;
      activeTotal += S3D.curVals[i];
    }
    const maxVal = Math.max(2.2, ...S3D.curVals);
    const positions = [
      { x: -1.90, z: -0.58 },
      { x: -0.96, z: 0.78 },
      { x: 0.0, z: -0.92 },
      { x: 0.98, z: 0.76 },
      { x: 1.90, z: -0.48 }
    ];

    // Paris 2050 fair-share reference plane (~0.40 t/category) drawn behind front elements
    const parisY = -1.0 + 0.22 + (0.42 / maxVal) * 2.25;
    const pPlane = [
      project(-2.35, parisY, -1.55, w, h),
      project(2.35, parisY, -1.55, w, h),
      project(2.35, parisY, 1.55, w, h),
      project(-2.35, parisY, 1.55, w, h)
    ];
    drawPoly(ctx, pPlane, "rgba(16,185,129,0.07)", "rgba(16,185,129,0.44)", 1.15);

    // Sort towers strictly back-to-front by their 3D center depth; cull backfaces per tower
    const halfW = 0.33;
    const towerItems = [];
    for (let i = 0; i < 5; i++) {
      const cat = S3D.targetCats[i];
      const val = S3D.curVals[i];
      const ht = 0.22 + (val / maxVal) * 2.25;
      const { x, z } = positions[i];
      const centerP = project(x, -1.0 + ht * 0.5, z, w, h);
      towerItems.push({ i, cat, val, ht, x, z, depth: centerP.depth });
    }
    towerItems.sort((a, b) => b.depth - a.depth);

    const labels = [];
    towerItems.forEach(({ cat, val, ht, x, z }) => {
      const y0 = -1.0, y1 = y0 + ht;
      // 8 corners: 0..3 bottom, 4..7 top
      const v = [
        project(x - halfW, y0, z - halfW, w, h), // 0: -x, -z
        project(x + halfW, y0, z - halfW, w, h), // 1: +x, -z
        project(x + halfW, y0, z + halfW, w, h), // 2: +x, +z
        project(x - halfW, y0, z + halfW, w, h), // 3: -x, +z
        project(x - halfW, y1, z - halfW, w, h), // 4: -x, -z top
        project(x + halfW, y1, z - halfW, w, h), // 5: +x, -z top
        project(x + halfW, y1, z + halfW, w, h), // 6: +x, +z top
        project(x - halfW, y1, z + halfW, w, h)  // 7: -x, +z top
      ];
      // Outward CCW faces when viewed from outside (remember camera is toward -z looking +z)
      const faces = [
        { pts: [v[0], v[1], v[5], v[4]], shade: 0.92 }, // front (-z)
        { pts: [v[1], v[2], v[6], v[5]], shade: 0.76 }, // right (+x)
        { pts: [v[2], v[3], v[7], v[6]], shade: 0.58 }, // back (+z)
        { pts: [v[3], v[0], v[4], v[7]], shade: 0.72 }, // left (-x)
        { pts: [v[4], v[5], v[6], v[7]], shade: 1.14, isTop: true } // top (+y)
      ];
      faces.forEach((f) => {
        if (!isFrontFacing(f.pts[0], f.pts[1], f.pts[2])) return;
        const fill = f.isTop ? shadeHex(cat.color, 1.12, 0.97) : shadeHex(cat.color, f.shade, 0.93);
        const stroke = hexToRgba("#ffffff", f.isTop ? 0.55 : 0.22);
        drawPoly(ctx, f.pts, fill, stroke, 1);
      });

      const topCenter = project(x, y1 + 0.22, z, w, h);
      labels.push({
        sx: topCenter.sx,
        sy: Math.max(66, topCenter.sy), // prevent colliding with top-left HUD box
        depth: topCenter.depth,
        text: isEn() ? cat.labelEn : cat.labelTr,
        val: `${val.toFixed(2)} t`,
        color: cat.color
      });
    });

    // Rising CO2 emission particles
    S3D.particles.forEach((p) => {
      const idx = p.towerIdx;
      const val = S3D.curVals[idx];
      const ht = 0.22 + (val / maxVal) * 2.25;
      p.y += p.speed * dt * (0.65 + (val / maxVal) * 1.1);
      if (p.y > 1) p.y -= 1;
      const pos = positions[idx];
      const py = -1.0 + ht + p.y * 0.95;
      const pr = project(pos.x + p.ox, py, pos.z + p.oz, w, h);
      ctx.beginPath();
      ctx.arc(pr.sx, pr.sy, p.size, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(S3D.targetCats[idx].color, (1 - p.y) * 0.78);
      ctx.fill();
    });

    // Crisp pill-backed tower labels with 2D screen-space de-collision so labels NEVER overlap
    labels.sort((a, b) => a.sx - b.sx);
    for (let i = 0; i < labels.length; i++) {
      for (let j = i + 1; j < labels.length; j++) {
        if (Math.abs(labels[i].sx - labels[j].sx) < 58 && Math.abs(labels[i].sy - labels[j].sy) < 26) {
          if (labels[i].sy <= labels[j].sy) {
            labels[i].sy = Math.max(66, labels[i].sy - 14);
            labels[j].sy += 14;
          } else {
            labels[j].sy = Math.max(66, labels[j].sy - 14);
            labels[i].sy += 14;
          }
        }
      }
    }
    labels.sort((a, b) => b.depth - a.depth);
    ctx.textAlign = "center";
    labels.forEach((l) => {
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      const valW = ctx.measureText(l.val).width;
      ctx.font = "600 10.5px 'Inter', -apple-system, sans-serif";
      const lblW = ctx.measureText(l.text).width;
      const boxW = Math.max(valW, lblW) + 12;
      ctx.fillStyle = isLight ? "rgba(255,255,255,0.84)" : "rgba(6,11,20,0.74)";
      ctx.beginPath();
      ctx.roundRect?.(l.sx - boxW / 2, l.sy - 15, boxW, 28, 6);
      ctx.fill();
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.fillStyle = isLight ? shadeHex(l.color, 0.72) : l.color;
      ctx.fillText(l.val, l.sx, l.sy - 3);
      ctx.font = "600 10.5px 'Inter', -apple-system, sans-serif";
      ctx.fillStyle = isLight ? "#0f172a" : "#e2e8f0";
      ctx.fillText(l.text, l.sx, l.sy + 9);
    });

    updateHudStats(
      activeTotal,
      isEn() ? "3D Carbon Towers · Paris 2050 Reference Plane" : "3D Karbon Kuleleri · Paris 2050 Referans Düzlemi"
    );
  }

  /* ========== SCENE 2: 3D LIVE BIOSPHERE PLANET (TRUE DEPTH OCCLUSION) ========== */
  function renderBiosphere(ctx, w, h, isLight) {
    const mult = scenarioMultiplier();
    const activeTotal = Math.max(0.4, S3D.totalT * mult);
    const R = 1.64;
    const auraHex = activeTotal <= 2.8 ? "#10b981" : (activeTotal <= 6.4 ? "#f59e0b" : "#fb7185");
    const center = project(0, 0, 0, w, h);
    const screenR = R * center.scale;

    const rings = [
      { rx: 2.34, tilt: 0.42, col: "#22d3ee", spd: 0.85 },
      { rx: 2.64, tilt: -0.50, col: "#10b981", spd: -0.62 }
    ];

    function drawRingHalf(ring, idx, wantFront) {
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = hexToRgba(ring.col, wantFront ? 0.58 : 0.18);
      let prev = null;
      for (let s = 0; s <= 64; s++) {
        const a = (s / 64) * Math.PI * 2;
        const x = ring.rx * Math.cos(a);
        const y = Math.sin(a) * ring.rx * Math.sin(ring.tilt);
        const z = ring.rx * Math.sin(a) * Math.cos(ring.tilt);
        const p = project(x, y, z, w, h);
        const isFront = p.depth <= center.depth;
        if (isFront === wantFront && prev && prev.isFront === wantFront) {
          ctx.beginPath();
          ctx.moveTo(prev.p.sx, prev.p.sy);
          ctx.lineTo(p.sx, p.sy);
          ctx.stroke();
        }
        prev = { p, isFront };
      }

      const sa = S3D.t * ring.spd + idx * 2.1;
      const sat = project(
        ring.rx * Math.cos(sa),
        Math.sin(sa) * ring.rx * Math.sin(ring.tilt),
        ring.rx * Math.sin(sa) * Math.cos(ring.tilt),
        w, h
      );
      if ((sat.depth <= center.depth) === wantFront) {
        ctx.beginPath();
        ctx.arc(sat.sx, sat.sy, wantFront ? 4.4 : 2.8, 0, Math.PI * 2);
        ctx.fillStyle = wantFront ? ring.col : hexToRgba(ring.col, 0.35);
        ctx.fill();
      }
    }

    // 1. Back half of orbital rings (occluded behind planet)
    rings.forEach((rg, idx) => drawRingHalf(rg, idx, false));

    // 2. Atmospheric halo + solid volumetric shaded 3D sphere body
    const haloR = screenR * 1.42;
    const halo = ctx.createRadialGradient(center.sx, center.sy, screenR * 0.65, center.sx, center.sy, haloR);
    halo.addColorStop(0, hexToRgba(auraHex, 0.25));
    halo.addColorStop(0.65, hexToRgba(auraHex, 0.08));
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(center.sx, center.sy, haloR, 0, Math.PI * 2); ctx.fill();

    const coreGrad = ctx.createRadialGradient(
      center.sx - screenR * 0.32, center.sy - screenR * 0.32, screenR * 0.1,
      center.sx, center.sy, screenR
    );
    if (isLight) {
      coreGrad.addColorStop(0, hexToRgba(auraHex, 0.34));
      coreGrad.addColorStop(0.7, "#0f293a");
      coreGrad.addColorStop(1, "#081520");
    } else {
      coreGrad.addColorStop(0, hexToRgba(auraHex, 0.36));
      coreGrad.addColorStop(0.68, "#081827");
      coreGrad.addColorStop(1, "#040a12");
    }
    ctx.fillStyle = coreGrad;
    ctx.beginPath(); ctx.arc(center.sx, center.sy, screenR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = hexToRgba(auraHex, 0.52);
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // 3. Front-hemisphere meridians & latitude parallels
    ctx.lineWidth = 0.95;
    for (let m = 0; m < 10; m++) {
      const phi = (m / 10) * Math.PI;
      let prev = null;
      for (let s = 0; s <= 36; s++) {
        const th = (s / 36) * Math.PI * 2;
        const p = project(R * Math.sin(th) * Math.cos(phi), R * Math.cos(th), R * Math.sin(th) * Math.sin(phi), w, h);
        const front = p.depth <= center.depth + 0.03;
        if (front && prev) {
          ctx.strokeStyle = hexToRgba(auraHex, 0.24);
          ctx.beginPath(); ctx.moveTo(prev.sx, prev.sy); ctx.lineTo(p.sx, p.sy); ctx.stroke();
        }
        prev = front ? p : null;
      }
    }
    for (let lat = -2; lat <= 2; lat++) {
      const y = (lat / 3) * R;
      const rLat = Math.sqrt(Math.max(0, R * R - y * y));
      let prev = null;
      for (let s = 0; s <= 40; s++) {
        const th = (s / 40) * Math.PI * 2;
        const p = project(rLat * Math.cos(th), y, rLat * Math.sin(th), w, h);
        const front = p.depth <= center.depth + 0.03;
        if (front && prev) {
          ctx.strokeStyle = lat === 0 ? hexToRgba(auraHex, 0.45) : "rgba(148,163,184,0.20)";
          ctx.beginPath(); ctx.moveTo(prev.sx, prev.sy); ctx.lineTo(p.sx, p.sy); ctx.stroke();
        }
        prev = front ? p : null;
      }
    }

    // 4. 81 Türkiye province nodes on front hemisphere
    const projectedNodes = S3D.provincePts
      .map((pt) => ({ ...project(pt.x * R, pt.y * R, pt.z * R, w, h), phase: pt.phase }))
      .filter((n) => n.depth <= center.depth + 0.05)
      .sort((a, b) => b.depth - a.depth);
    projectedNodes.forEach((n) => {
      const pulse = 0.65 + 0.35 * Math.sin(S3D.t * 2.4 + n.phase);
      ctx.beginPath();
      ctx.arc(n.sx, n.sy, 2.2 + pulse * 1.1, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(auraHex, 0.92);
      ctx.fill();
    });

    // 5. Front half of orbital rings & satellites
    rings.forEach((rg, idx) => drawRingHalf(rg, idx, true));

    updateHudStats(
      activeTotal,
      isEn() ? "3D Live Biosphere · 81-Province Orbital Network" : "3D Canlı Biyosfer Gezegeni · 81 İl Yörünge Ağı"
    );
  }

  /* ========== SCENE 3: 3D OFFSET FOREST ISLAND (CLOSED 360° HEXAGONAL CONE MESHES) ========== */
  function renderForest(ctx, w, h, dt) {
    const mult = scenarioMultiplier();
    const activeTotal = Math.max(0.4, S3D.totalT * mult);
    const treesNeeded = Math.round((activeTotal * 1000) / 22);
    const visibleTreeCount = Math.min(36, Math.max(6, Math.round((treesNeeded / 320) * 36)));

    // 1. Floating 12-sided 3D Terrarium Island Prism (depth-sorted cliff faces)
    const sides = 12, rTop = 2.42, yTop = -0.62, yBot = -1.10;
    const topPts = [], botPts = [];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      topPts.push(project(Math.cos(a) * rTop, yTop, Math.sin(a) * rTop, w, h));
      botPts.push(project(Math.cos(a) * (rTop * 0.80), yBot, Math.sin(a) * (rTop * 0.80), w, h));
    }
    const cliffs = [];
    for (let i = 0; i < sides; i++) {
      const ni = (i + 1) % sides;
      const quad = [topPts[ni], topPts[i], botPts[i], botPts[ni]];
      const avgD = (quad[0].depth + quad[1].depth + quad[2].depth + quad[3].depth) * 0.25;
      cliffs.push({ quad, avgD, shade: 0.7 + 0.3 * Math.cos((i / sides) * Math.PI * 2 + S3D.yaw) });
    }
    cliffs.sort((a, b) => b.avgD - a.avgD);
    cliffs.forEach((c) => {
      const lum = Math.round(28 * c.shade);
      drawPoly(ctx, c.quad, `rgba(${lum}, ${lum + 14}, ${lum + 26}, 0.92)`, "rgba(16,185,129,0.22)", 1);
    });
    drawPoly(ctx, topPts, "rgba(6, 78, 59, 0.88)", "rgba(52, 211, 153, 0.68)", 1.5);

    // 2. Closed 6-sided 3D Pine Trees (looks solid from ALL 360° angles!)
    const trees = S3D.forestTrees.slice(0, visibleTreeCount).map((tr) => {
      const base = project(tr.x, yTop, tr.z, w, h);
      return { ...tr, depth: base.depth };
    });
    trees.sort((a, b) => b.depth - a.depth);

    const segs = 6;
    trees.forEach((tr) => {
      const sc = tr.scale;
      const b0 = project(tr.x, yTop, tr.z, w, h);
      const b1 = project(tr.x, yTop + 0.24 * sc, tr.z, w, h);
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = Math.max(2.2, b0.scale * 0.065 * sc);
      ctx.beginPath(); ctx.moveTo(b0.sx, b0.sy); ctx.lineTo(b1.sx, b1.sy); ctx.stroke();

      [
        { yL: yTop + 0.19 * sc, yH: yTop + 0.72 * sc, rad: 0.26 * sc, col: tr.hue },
        { yL: yTop + 0.50 * sc, yH: yTop + 1.04 * sc, rad: 0.19 * sc, col: "#34d399" }
      ].forEach((tier) => {
        const apex = project(tr.x, tier.yH, tr.z, w, h);
        const ringPts = [];
        for (let k = 0; k < segs; k++) {
          const a = (k / segs) * Math.PI * 2;
          ringPts.push({
            nx: Math.cos(a),
            nz: Math.sin(a),
            p: project(tr.x + Math.cos(a) * tier.rad, tier.yL, tr.z + Math.sin(a) * tier.rad, w, h)
          });
        }
        const tris = [];
        for (let k = 0; k < segs; k++) {
          const nk = (k + 1) % segs;
          const pA = ringPts[k].p, pB = ringPts[nk].p;
          // Outward triangle around +Y cone: [apex, pB, pA]
          if (!isFrontFacing(apex, pB, pA)) continue;
          const lightDot = 0.5 + 0.5 * ((ringPts[k].nx + ringPts[nk].nx) * -0.35 + (ringPts[k].nz + ringPts[nk].nz) * -0.35);
          const avgD = (apex.depth + pA.depth + pB.depth) / 3;
          tris.push({ pts: [apex, pB, pA], avgD, shade: Math.max(0.58, Math.min(1.12, 0.66 + lightDot * 0.44)) });
        }
        tris.sort((a, b) => b.avgD - a.avgD);
        tris.forEach((tFace) => {
          drawPoly(ctx, tFace.pts, shadeHex(tier.col, tFace.shade, 0.96), "rgba(167,243,208,0.22)", 0.75);
        });
      });
    });

    // 3. Rising O2 Firefly Particles
    for (let i = 0; i < 26; i++) {
      const p = S3D.particles[i];
      p.y += 0.30 * dt;
      if (p.y > 1) p.y -= 1;
      const ang = i * 1.1 + S3D.t * 0.4;
      const rad = 0.38 + (i % 6) * 0.32;
      const pr = project(Math.cos(ang) * rad, yTop + 0.3 + p.y * 1.35, Math.sin(ang) * rad, w, h);
      ctx.beginPath(); ctx.arc(pr.sx, pr.sy, 2.1, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(52,211,153,${(1 - p.y) * 0.85})`;
      ctx.fill();
    }

    updateHudStats(
      activeTotal,
      isEn()
        ? `3D Offset Forest · ${treesNeeded} Mature Trees (${(activeTotal / 6.5).toFixed(2)} ha)`
        : `3D Dengeleme Ormanı · ${treesNeeded} Yetişkin Ağaç (${(activeTotal / 6.5).toFixed(2)} ha)`
    );
  }

  function updateHudStats(activeTotal, subtitle) {
    const tEl = document.getElementById("s3d-hud-total");
    const subEl = document.getElementById("s3d-hud-sub");
    if (tEl) tEl.textContent = `${activeTotal.toFixed(2)} t CO₂e/${isEn() ? "yr" : "yıl"}`;
    if (subEl) subEl.textContent = subtitle;
  }

  function frame(ts) {
    S3D.rafId = requestAnimationFrame(frame);
    if (!S3D.canvas || !S3D.ctx) return;
    if (S3D.canvas.offsetParent === null || document.hidden) {
      S3D.lastTs = ts;
      return;
    }

    const dt = Math.min(0.05, S3D.lastTs ? (ts - S3D.lastTs) / 1000 : 0.016);
    S3D.lastTs = ts;

    // Use layout clientWidth/clientHeight (immune to CSS entrance transform scale() jitter!)
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = S3D.canvas.clientWidth;
    const h = S3D.canvas.clientHeight;
    if (w < 40 || h < 40) return;
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (S3D.canvas.width !== targetW || S3D.canvas.height !== targetH) {
      S3D.canvas.width = targetW;
      S3D.canvas.height = targetH;
    }

    const ctx = S3D.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    if (isLight) {
      bg.addColorStop(0, "#f4fbf8");
      bg.addColorStop(0.65, "#e8f1f8");
      bg.addColorStop(1, "#dde8f3");
    } else {
      bg.addColorStop(0, "#0b1726");
      bg.addColorStop(0.65, "#060b14");
      bg.addColorStop(1, "#04070d");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    S3D.t += dt;
    if (S3D.autoOrbit && !S3D.dragging) {
      S3D.yaw += 0.36 * dt;
    }

    if (S3D.mode === "biosphere") renderBiosphere(ctx, w, h, isLight);
    else if (S3D.mode === "forest") renderForest(ctx, w, h, dt);
    else renderTowers(ctx, w, h, dt, isLight);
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
      S3D.pitch = Math.max(-0.12, Math.min(1.12, S3D.pitch + dy * 0.008));
    });
    const endDrag = () => { S3D.dragging = false; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("dblclick", () => {
      S3D.yaw = 0.62;
      S3D.pitch = 0.44;
      S3D.zoom = 1.0;
    });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      S3D.zoom = Math.max(0.68, Math.min(1.62, S3D.zoom + delta));
    }, { passive: false });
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
      if (!S3D.rafId) S3D.rafId = requestAnimationFrame(frame);
    },
    syncFromResult(res) {
      if (!res || !Array.isArray(res.categories)) return;
      S3D.totalT = Number(res.total_annual_t_co2e || 4.89);
      const map = Object.fromEntries(res.categories.map((c) => [c.category, Number(c.annual_t_co2e || 0)]));
      S3D.targetCats.forEach((tc) => { tc.val = map[tc.key] ?? tc.val; });
    },
    setMode(mode) {
      if (!["towers", "biosphere", "forest"].includes(mode)) return;
      S3D.mode = mode;
      ["towers", "biosphere", "forest"].forEach((m) => {
        document.getElementById(`s3d-mode-${m}`)?.classList.toggle("active", m === mode);
      });
    },
    setScenario(scen) {
      if (!["current", "balanced", "paris"].includes(scen)) return;
      S3D.scenario = scen;
      ["current", "balanced", "paris"].forEach((s) => {
        document.getElementById(`s3d-scen-${s}`)?.classList.toggle("active-scen", s === scen);
        document.getElementById(`s3d-scen-${s}`)?.classList.toggle("active", s === scen);
      });
    },
    zoomBy(delta) {
      S3D.zoom = Math.max(0.68, Math.min(1.62, S3D.zoom + delta));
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
