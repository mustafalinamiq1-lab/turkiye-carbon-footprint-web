/* KarbonTR — ReconLab Admin OS v12 Logic (/admin & /yonetim) */

const $ = (id) => document.getElementById(id);
const TOKEN_KEY = "karbontr_admin_jwt";
const MAIN_TOKEN_KEY = "karbontr_jwt";
const THEME_KEY = "karbontr_admin_theme";
const MAIN_THEME_KEY = "karbontr_theme_v2";

// Seamless SSO: accept either dedicated admin JWT or main site's signed-in JWT
let adminToken = localStorage.getItem(TOKEN_KEY) || localStorage.getItem(MAIN_TOKEN_KEY) || null;
let adminUser = null;
let currentSection = "dashboard";
let userFilter = "all";
let currentConfig = null;
let cachedFactors = [];
let factorCatFilter = "all";

const SECTION_TITLES = {
  dashboard: "Genel Bakış",
  users: "Kullanıcılar (CRM)",
  features: "Özellik & Duyuru CMS",
  factors: "40 Faktör & Kaynaklar",
  records: "Hesaplamalar & SUS",
  audit: "Denetim Günlüğü",
  system: "Sistem & Canlı Tanılama"
};

const FACTOR_CAT_LABELS = {
  electricity: "Elektrik Şebekesi",
  heating: "Isınma & Yakıt",
  transport: "Ulaşım",
  diet: "Beslenme",
  waste: "Atık & Geri Dönüşüm"
};

const FLAG_META = [
  { key: "live_telemetry_bar", cat: "Canlı Veri", title: "Canlı Telemetri Çubuğu", desc: "Hava durumu, AQI/PM2.5, NOAA CO₂ ve elektrik şeridi." },
  { key: "turkiye_map_81", cat: "Canlı Veri", title: "81 İl Türkiye İklim Haritası", desc: "İnteraktif 81 il haritası, rota ve GEPA güneş katmanı." },
  { key: "national_data_center", cat: "Canlı Veri", title: "Türkiye Ulusal Veri Merkezi", desc: "Günlük / Aylık / Yıllık World Bank & Open-Meteo grafikleri." },
  { key: "radar_chart", cat: "Analitik", title: "5-Eksenli İklim Radarı", desc: "Profili Türkiye ortalamasıyla kıyaslayan 5 eksenli radar." },
  { key: "karbon_ai", cat: "Yapay Zeka", title: "KarbonAI v8 Neural Copilot", desc: "BM25 + bağlamsal ML iklim asistanı ve sesli komutlar." },
  { key: "monte_carlo", cat: "Analitik", title: "2.000 İterasyon Monte Carlo", desc: "Metodoloji sayfasındaki olasılıksal IPCC simülasyon grafiği." },
  { key: "climate_passport_png", cat: "Paylaşım", title: "İklim Pasaportu PNG & Paylaşım", desc: "1200×630 PNG kart indirme ve paylaşılabilir URL." },
  { key: "sus_survey", cat: "Akademik", title: "Canlı SUS & C4 Kullanıcı Anketi", desc: "10 soruluk Brooke SUS bulut kullanılabilirlik anketi." },
  { key: "live_ticker", cat: "Canlı Veri", title: "Canlı Emisyon Akış Şeridi", desc: "Hero kartındaki anlık saniye/dakika/gün akış sayacı." },
  { key: "allow_registrations", cat: "Güvenlik", title: "Yeni Üye Kayıtları", desc: "Kapatıldığında yeni kullanıcı kaydı sunucu tarafından engellenir." }
];

function escHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${adminToken}`
  };
}

function showToast(msg) {
  const t = $("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2700);
}

function togglePassVis(id) {
  const inp = $(id);
  if (!inp) return;
  inp.type = inp.type === "password" ? "text" : "password";
}

function clearAdminPasswordFields() {
  ["adm-pass", "adm-reg-pass", "cu-pass", "ed-new-pass"].forEach((id) => {
    const el = $(id);
    if (el) {
      el.value = "";
      el.type = "password";
    }
  });
}

function applyTheme() {
  const cur = localStorage.getItem(THEME_KEY) || localStorage.getItem(MAIN_THEME_KEY) || "dark";
  document.documentElement.setAttribute("data-theme", cur);
  const label = cur === "dark" ? "Açık Mod" : "Koyu Mod";
  if ($("theme-btn")) $("theme-btn").textContent = label;
  if ($("login-theme-btn")) $("login-theme-btn").textContent = label;
}

function playAdminIntroChord() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.18, now);
    master.connect(ctx.destination);
    [
      [0, 110, 146.8, 0.22, 0.55],
      [0.14, 146.8, 220.0, 0.55, 0.7]
    ].forEach(([delay, f0, f1, dur, vol]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f0, now + delay);
      o.frequency.exponentialRampToValueAtTime(f1, now + delay + dur);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      o.connect(g); g.connect(master);
      o.start(now + delay); o.stop(now + delay + dur + 0.03);
    });
  } catch {}
}

let _adminThemeTimer = null;
function toggleTheme(ev) {
  const cur = document.documentElement.getAttribute("data-theme") || "dark";
  const next = cur === "dark" ? "light" : "dark";
  const x = ev?.clientX || window.innerWidth - 120;
  const y = ev?.clientY || 30;
  const wave = $("theme-ripple-wave");
  if (wave) {
    wave.classList.remove("active", "to-dark", "to-light");
    wave.style.setProperty("--tx", `${Math.round(x)}px`);
    wave.style.setProperty("--ty", `${Math.round(y)}px`);
    void wave.offsetWidth;
    wave.classList.add(next === "dark" ? "to-dark" : "to-light", "active");
  }
  document.documentElement.classList.add("theme-instant-swap");
  localStorage.setItem(THEME_KEY, next);
  localStorage.setItem(MAIN_THEME_KEY, next);
  applyTheme();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => document.documentElement.classList.remove("theme-instant-swap"));
  });
  clearTimeout(_adminThemeTimer);
  _adminThemeTimer = setTimeout(() => {
    wave?.classList.remove("active");
  }, 520);
}

function openAdminPasswordReset() {
  const email = ($("adm-email")?.value || "").trim();
  switchGateTab("setup");
  if (email && $("adm-reg-email")) $("adm-reg-email").value = email;
  if ($("gate-heading")) $("gate-heading").textContent = "Yönetici Parolasını Sıfırla / Belirle";
  setTimeout(() => ($("adm-reg-email")?.value ? $("adm-reg-pass") : $("adm-reg-email"))?.focus(), 60);
}

function switchGateTab(mode) {
  const isSetup = mode === "setup";
  $("gtab-login")?.classList.toggle("active", !isSetup);
  $("gtab-login")?.setAttribute("aria-selected", isSetup ? "false" : "true");
  $("gtab-setup")?.classList.toggle("active", isSetup);
  $("gtab-setup")?.setAttribute("aria-selected", isSetup ? "true" : "false");

  $("admin-login-form")?.classList.toggle("hidden", isSetup);
  $("admin-setup-form")?.classList.toggle("hidden", !isSetup);
  $("login-err")?.classList.add("hidden");
  $("setup-err")?.classList.add("hidden");
  clearAdminPasswordFields();

  if ($("gate-heading")) {
    $("gate-heading").textContent = isSetup ? "Yetkili Yönetici Aktivasyonu" : "Yönetici Oturumu Aç";
  }
  if ($("gate-sub")) {
    $("gate-sub").textContent = isSetup
      ? "Sunucu beyaz listesindeki (ADMIN_EMAILS) yönetici hesabınızı oluşturun veya şifrenizi yenileyin."
      : "Yalnızca yetkili sistem yöneticisi hesapları kabul edilir.";
  }
}

async function checkBootstrapStatus() {
  try {
    const res = await fetch("/api/v1/admin/bootstrap-status");
    if (!res.ok) return;
    const st = await res.json();
    const pill = $("bootstrap-pill");
    if (pill) {
      pill.textContent = st.has_admin_in_db ? "ADMİN HAZIR" : "İLK KURULUM HAZIR";
    }
    if (!st.has_admin_in_db && st.owner_whitelist_configured) {
      switchGateTab("setup");
    }
  } catch {}
}

function showLoginScreen(errMsg = "") {
  clearAdminPasswordFields();
  $("login-screen").classList.remove("hidden");
  $("console-shell").classList.add("hidden");
  const err = $("login-err");
  if (errMsg) {
    switchGateTab("login");
    err.textContent = errMsg;
    err.classList.remove("hidden");
  } else {
    err.classList.add("hidden");
    err.textContent = "";
    checkBootstrapStatus();
  }
}

function showConsoleShell() {
  clearAdminPasswordFields();
  $("login-screen").classList.add("hidden");
  $("console-shell").classList.remove("hidden");
  if (adminUser) {
    $("rail-actor-name").textContent = adminUser.display_name || "Sistem Yöneticisi";
    $("rail-actor-email").textContent = adminUser.email;
  }
}

async function submitAdminLogin(ev) {
  ev.preventDefault();
  const email = ($("adm-email").value || "").trim();
  const password = $("adm-pass").value || "";
  const err = $("login-err");
  const btn = $("login-submit-btn");
  err.classList.add("hidden");
  btn.disabled = true;
  btn.textContent = "Doğrulanıyor...";
  try {
    const res = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    clearAdminPasswordFields();
    if (!res.ok) {
      err.textContent = data.detail || "E-posta veya parola hatalı. Hesabınızı henüz oluşturmadıysanız 'Yetkili Hesap Aktivasyonu' sekmesini kullanın.";
      err.classList.remove("hidden");
      return;
    }
    if (!data.user || !data.user.is_admin) {
      err.textContent = "Erişim Reddedildi (403): Bu hesap yönetici yetkisine sahip değil.";
      err.classList.remove("hidden");
      return;
    }
    adminToken = data.access_token;
    adminUser = data.user;
    localStorage.setItem(TOKEN_KEY, adminToken);
    localStorage.setItem(MAIN_TOKEN_KEY, adminToken);
    showConsoleShell();
    playAdminIntroChord();
    await refreshAll();
    showToast(`Hoş geldiniz, ${adminUser.display_name || adminUser.email}!`);
  } catch {
    clearAdminPasswordFields();
    err.textContent = "Sunucuya bağlanılamadı.";
    err.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    btn.textContent = "Yönetim Konsoluna Gir →";
  }
}

async function submitAdminBootstrap(ev) {
  ev.preventDefault();
  const displayName = ($("adm-reg-name").value || "").trim();
  const email = ($("adm-reg-email").value || "").trim();
  const password = $("adm-reg-pass").value || "";
  const err = $("setup-err");
  const btn = $("setup-submit-btn");
  err.classList.add("hidden");
  btn.disabled = true;
  btn.textContent = "Yetki kontrol ediliyor...";
  try {
    const res = await fetch("/api/v1/admin/bootstrap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        display_name: displayName,
        preferred_language: "tr",
        kvkk_accepted: true
      })
    });
    const data = await res.json();
    clearAdminPasswordFields();
    if (!res.ok) {
      err.textContent = data.detail || "Hesap oluşturulamadı. Zaten kayıtlıysanız 'Yönetici Girişi' sekmesinden giriş yapın.";
      err.classList.remove("hidden");
      return;
    }
    if (!data.user || !data.user.is_admin) {
      err.textContent = "Yetkisiz E-posta (403): Girdiğiniz adres sunucu ADMIN_EMAILS beyaz listesinde yönetici olarak tanımlı değil.";
      err.classList.remove("hidden");
      return;
    }
    adminToken = data.access_token;
    adminUser = data.user;
    localStorage.setItem(TOKEN_KEY, adminToken);
    localStorage.setItem(MAIN_TOKEN_KEY, adminToken);
    showConsoleShell();
    playAdminIntroChord();
    await refreshAll();
    showToast("Yönetici hesabınız doğrulandı ve konsol açıldı!");
  } catch {
    clearAdminPasswordFields();
    err.textContent = "Sunucuya bağlanılamadı.";
    err.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    btn.textContent = "Yetkili Hesabı Aktifleştir & Konsolu Aç →";
  }
}

function adminLogout() {
  adminToken = null;
  adminUser = null;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(MAIN_TOKEN_KEY);
  localStorage.removeItem("karbontr_preview_code");
  closeOverlays();
  showLoginScreen();
  showToast("Yönetici oturumu güvenli şekilde kapatıldı.");
}

async function verifyExistingSession() {
  localStorage.removeItem("karbontr_preview_code");
  if (!adminToken) {
    showLoginScreen();
    return;
  }
  try {
    const res = await fetch("/api/v1/auth/me", { headers: authHeaders() });
    if (!res.ok) {
      localStorage.removeItem(TOKEN_KEY);
      adminToken = null;
      showLoginScreen();
      return;
    }
    const me = await res.json();
    if (!me.is_admin) {
      localStorage.removeItem(TOKEN_KEY);
      adminToken = null;
      showLoginScreen("Bu sayfa yalnızca sistem yöneticilerine açıktır (RBAC 403).");
      return;
    }
    adminUser = me;
    localStorage.setItem(TOKEN_KEY, adminToken);
    localStorage.setItem(MAIN_TOKEN_KEY, adminToken);
    showConsoleShell();
    await refreshAll();
  } catch {
    showLoginScreen("Oturum doğrulanamadı.");
  }
}

function toggleMobileRail(force) {
  const rail = $("rail");
  if (!rail) return;
  const open = typeof force === "boolean" ? force : !rail.classList.contains("open");
  rail.classList.toggle("open", open);
  $("backdrop")?.classList.toggle("open", open);
  document.body.classList.toggle("rail-open", open && window.innerWidth <= 980);
}

/* ========== NAVIGATION ========== */
function switchSection(sec) {
  currentSection = sec;
  toggleMobileRail(false);
  Object.keys(SECTION_TITLES).forEach(k => {
    $(`sec-${k}`)?.classList.toggle("hidden", k !== sec);
    document.querySelector(`.nav-btn[data-sec="${k}"]`)?.classList.toggle("active", k === sec);
  });
  $("sec-title").textContent = SECTION_TITLES[sec] || "Yönetim";
  if (sec === "users") loadUsers();
  if (sec === "factors") loadFactorsRegistry();
  if (sec === "records") { loadAllCalculations(); loadSusList(); }
  if (sec === "audit") loadAuditLogs();
  if (sec === "system" && $("diag-body")?.children.length <= 1) runSystemDiagnostics();
}

async function refreshAll() {
  await loadOverview();
  if (currentSection === "users") await loadUsers();
  if (currentSection === "factors") await loadFactorsRegistry();
  if (currentSection === "records") { await loadAllCalculations(); await loadSusList(); }
  if (currentSection === "audit") await loadAuditLogs();
}

/* ========== DASHBOARD & CHARTS ========== */
async function loadOverview() {
  const res = await fetch("/api/v1/admin/overview", { headers: authHeaders() });
  if (res.status === 401 || res.status === 403) {
    adminLogout();
    return;
  }
  if (!res.ok) return;
  const d = await res.json();
  const st = d.stats || {};
  const sys = d.system || {};

  $("k-users").textContent = String(st.total_users ?? 0);
  $("k-users-sub").textContent = `${st.verified_users ?? 0} doğrulandı · ${st.unverified_users ?? 0} bekliyor`;
  $("k-calcs").textContent = String(st.total_calculations ?? 0);
  $("k-calcs-sub").textContent = `Ort. ${Number(st.mean_saved_footprint_t || 0).toFixed(2)} t CO₂e`;
  $("k-flags").textContent = `${st.active_flags ?? 0} / ${st.total_flags ?? 10}`;
  $("k-mods-sub").textContent = `${st.custom_modules_count ?? 0} özel modül kartı`;
  $("k-sus").textContent = st.mean_sus != null ? String(st.mean_sus) : "—";
  $("k-sus-sub").textContent = `${st.sus_count ?? 0} anket yanıtı`;
  $("k-admins").textContent = String(st.admin_users ?? 1);
  $("k-audits").textContent = String(st.audit_count ?? 0);

  $("nb-users").textContent = String(st.total_users ?? 0);
  $("nb-flags").textContent = String(st.active_flags ?? 0);
  $("nb-calcs").textContent = String(st.total_calculations ?? 0);
  $("nb-audit").textContent = String(st.audit_count ?? 0);
  $("top-env-pill").textContent = String(sys.environment || "production").toUpperCase();
  if ($("crm-db-pill")) $("crm-db-pill").textContent = sys.database || "SQL Engine";

  renderActivityChart(d.activity_14d || []);
  renderFootprintBins(d.footprint_bins || []);

  // Recent calcs preview
  const recent = d.recent_calculations || [];
  $("dash-recent-body").innerHTML = recent.length
    ? recent.slice(0, 6).map(c => `
        <tr>
          <td class="mono" style="font-size:12px;">${escHtml(c.user_email)}</td>
          <td>${escHtml(c.label)}</td>
          <td class="mono" style="font-weight:700;color:var(--accent);">${Number(c.total_annual_t_co2e).toFixed(2)} t</td>
          <td class="mono">${escHtml(c.registry_version)}</td>
          <td class="mono" style="font-size:11px;color:var(--ink-3);">${c.created_at ? new Date(c.created_at).toLocaleString("tr-TR") : "—"}</td>
        </tr>
      `).join("")
    : `<tr><td colspan="5" style="text-align:center;color:var(--ink-3);padding:20px;">Henüz bulut hesaplama kaydı yok.</td></tr>`;

  // System panel
  $("sys-grid").innerHTML = `
    <div class="sys-item"><span>Veritabanı Motoru</span><strong class="mono" style="color:var(--accent);">${escHtml(sys.database || "SQLite / SQL")}</strong></div>
    <div class="sys-item"><span>E-posta Doğrulama</span><strong class="mono">${escHtml(sys.email_provider === "in_app_preview" ? "Anında Otomatik Onay" : (sys.email_provider || "—"))}</strong></div>
    <div class="sys-item"><span>Önbellek Katmanı</span><strong class="mono">${escHtml(sys.cache_backend || "—")}</strong></div>
    <div class="sys-item"><span>KarbonAI v8 LOOCV</span><strong class="mono" style="color:var(--accent);">%${escHtml(sys.ai_loocv_pct ?? 89)}</strong></div>
    <div class="sys-item"><span>Kayıtlı İl Kapsamı</span><strong class="mono">${escHtml(sys.provinces ?? 81)} İl</strong></div>
    <div class="sys-item"><span>Çalışma Ortamı</span><strong class="mono">${escHtml(sys.environment || "production")}</strong></div>
  `;
  if ($("sys-admin-path")) $("sys-admin-path").textContent = `/admin · ${sys.admin_path || "/yonetim"} (noindex)`;

  // Config sync
  currentConfig = d.config || {};
  renderFlags(currentConfig);
  renderCustomModules(currentConfig);
  const ann = currentConfig.announcement || {};
  $("ann-enabled").checked = Boolean(ann.enabled);
  $("ann-text").value = ann.text || "";
  if (ann.variant) $("ann-variant").value = ann.variant;
  updateAnnPreview();
}

function renderActivityChart(rows) {
  const svg = $("chart-activity");
  if (!svg || !rows.length) return;
  const W = 640, H = 210, pL = 32, pR = 14, pT = 18, pB = 28;
  const cw = W - pL - pR, ch = H - pT - pB;
  const maxVal = Math.max(2, ...rows.map(r => Math.max(r.users || 0, r.calculations || 0)));
  const step = cw / rows.length;
  const bw = Math.max(6, (step - 10) / 2);

  let html = "";
  for (let i = 0; i <= 3; i++) {
    const y = pT + (ch / 3) * i;
    const val = Math.round(maxVal - (maxVal / 3) * i);
    html += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="rgba(148,163,184,0.13)" stroke-dasharray="3 4"/>`;
    html += `<text x="${pL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#64748b" class="mono">${val}</text>`;
  }

  rows.forEach((r, i) => {
    const x0 = pL + i * step + 4;
    const hCalc = Math.max(3, ((r.calculations || 0) / maxVal) * ch);
    const hUser = Math.max(3, ((r.users || 0) / maxVal) * ch);
    const delay = (i * 0.024).toFixed(3);
    html += `<rect class="adm-bar" style="animation-delay:${delay}s" x="${x0.toFixed(1)}" y="${(pT + ch - hCalc).toFixed(1)}" width="${bw.toFixed(1)}" height="${hCalc.toFixed(1)}" rx="3" fill="#10b981"><title>${r.date}: ${r.calculations} hesaplama</title></rect>`;
    html += `<rect class="adm-bar" style="animation-delay:${delay}s" x="${(x0 + bw + 2).toFixed(1)}" y="${(pT + ch - hUser).toFixed(1)}" width="${bw.toFixed(1)}" height="${hUser.toFixed(1)}" rx="3" fill="#06b6d4"><title>${r.date}: ${r.users} yeni kullanıcı</title></rect>`;
    if (i % 2 === 0 || i === rows.length - 1) {
      html += `<text x="${(x0 + bw).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="#64748b" class="mono">${escHtml(r.label)}</text>`;
    }
  });
  svg.innerHTML = html;
}

function renderFootprintBins(bins) {
  const el = $("chart-fp-bins");
  if (!el) return;
  const maxC = Math.max(1, ...bins.map(b => b.count || 0));
  const colors = ["#10b981", "#06b6d4", "#3b82f6", "#f59e0b", "#f43f5e"];
  el.innerHTML = bins.map((b, i) => {
    const pct = Math.round(((b.count || 0) / maxC) * 100);
    return `
      <div>
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
          <span style="font-weight:600;">${escHtml(b.label)}</span>
          <span class="mono" style="color:var(--ink-2);font-weight:700;">${b.count} kayıt</span>
        </div>
        <div style="height:9px;border-radius:999px;background:var(--bg-2);overflow:hidden;border:1px solid var(--border);">
          <div style="height:100%;width:${pct}%;background:${colors[i % colors.length]};border-radius:999px;transition:width 0.45s cubic-bezier(0.22,1,0.36,1);"></div>
        </div>
      </div>
    `;
  }).join("");
}

/* ========== USERS CRM ========== */
function setUserFilter(f) {
  userFilter = f;
  document.querySelectorAll("#user-filter-pills .fpill").forEach(b => b.classList.toggle("active", b.dataset.f === f));
  loadUsers();
}

async function loadUsers() {
  const q = ($("u-search")?.value || "").trim();
  let role = "all", verified = "all";
  if (userFilter === "admin") role = "admin";
  if (userFilter === "verified") verified = "yes";
  if (userFilter === "unverified") verified = "no";

  const res = await fetch(`/api/v1/admin/users?q=${encodeURIComponent(q)}&role=${role}&verified=${verified}`, { headers: authHeaders() });
  if (!res.ok) return;
  const data = await res.json();
  const list = data.users || [];
  $("u-count").textContent = `${list.length} üye`;
  $("u-body").innerHTML = list.length
    ? list.map(u => {
        const isSelf = adminUser && u.id === adminUser.id;
        const canEditRole = !isSelf && !u.is_owner_admin;
        const verPill = u.email_verified
          ? `<span class="pill pill-emerald">Doğrulandı</span>`
          : `<span class="pill pill-amber">Bekliyor</span>`;
        const rolePill = u.is_owner_admin
          ? `<span class="pill pill-violet mono">ANA ADMİN</span>`
          : (u.is_admin ? `<span class="pill pill-cyan mono">ADMİN</span>` : `<span class="pill mono">ÜYE</span>`);
        return `
          <tr>
            <td>
              <div style="font-weight:700;">#${u.id} · ${escHtml(u.display_name || "İsimsiz")}</div>
              <div class="mono" style="font-size:11px;color:var(--ink-3);">${escHtml(u.email)} · ${escHtml((u.preferred_language || "tr").toUpperCase())}</div>
            </td>
            <td><div style="display:flex;gap:5px;flex-wrap:wrap;">${verPill}${rolePill}</div></td>
            <td class="mono">
              <strong>${u.calculations_count} kayıt</strong>
              <div style="font-size:11px;color:var(--ink-3);">${u.latest_footprint_t != null ? `Son: ${u.latest_footprint_t} t` : "—"}</div>
            </td>
            <td class="mono" style="font-size:11px;color:var(--ink-3);">
              <div>Kayıt: ${u.created_at ? new Date(u.created_at).toLocaleDateString("tr-TR") : "—"}</div>
              <div>KVKK: ${u.kvkk_consent_at ? new Date(u.kvkk_consent_at).toLocaleDateString("tr-TR") : "—"}</div>
            </td>
            <td>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                ${!u.email_verified ? `<button type="button" class="btn btn-sm btn-primary" onclick="verifyUser(${u.id})">✓ Doğrula</button>` : ""}
                <button type="button" class="btn btn-sm" onclick="openUserDrawer(${u.id})">İncele / Parola</button>
                ${canEditRole ? `<button type="button" class="btn btn-sm" onclick="toggleUserRole(${u.id})">${u.is_admin ? "Yetkiyi Al" : "Admin Yap"}</button>` : ""}
                ${canEditRole ? `<button type="button" class="btn btn-sm btn-danger" onclick="deleteUser(${u.id}, '${escHtml(u.email)}')">Sil</button>` : ""}
              </div>
            </td>
          </tr>
        `;
      }).join("")
    : `<tr><td colspan="5" style="text-align:center;color:var(--ink-3);padding:24px;">Eşleşen kullanıcı bulunamadı.</td></tr>`;
}

async function verifyUser(id) {
  const res = await fetch(`/api/v1/admin/users/${id}/verify`, { method: "POST", headers: authHeaders() });
  if (!res.ok) { showToast("Doğrulama başarısız."); return; }
  showToast("Kullanıcı manuel olarak doğrulandı!");
  await refreshAll();
}

async function toggleUserRole(id) {
  const res = await fetch(`/api/v1/admin/users/${id}/toggle-admin`, { method: "POST", headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) { showToast(data.detail || "Rol güncellenemedi."); return; }
  showToast(data.is_admin ? "Yönetici yetkisi verildi!" : "Yönetici yetkisi kaldırıldı.");
  await refreshAll();
}

async function deleteUser(id, email) {
  if (!window.confirm(`${email} kullanıcısı ve tüm kayıtlı karbon hesaplamaları kalıcı olarak silinsin mi?`)) return;
  const res = await fetch(`/api/v1/admin/users/${id}`, { method: "DELETE", headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) { showToast(data.detail || "Silinemedi."); return; }
  showToast(`${email} silindi ve aktif oturumları iptal edildi.`);
  await refreshAll();
}

function openCreateUserModal() {
  $("cu-err").classList.add("hidden");
  $("cu-name").value = "";
  $("cu-email").value = "";
  $("cu-pass").value = "";
  $("cu-ver").checked = true;
  $("cu-adm").checked = false;
  $("backdrop").classList.add("open");
  $("create-user-modal").classList.add("open");
}

async function submitCreateUser(ev) {
  ev.preventDefault();
  const err = $("cu-err");
  err.classList.add("hidden");
  const payload = {
    display_name: $("cu-name").value.trim(),
    email: $("cu-email").value.trim(),
    password: $("cu-pass").value,
    email_verified: $("cu-ver").checked,
    is_admin: $("cu-adm").checked,
    preferred_language: "tr"
  };
  const res = await fetch("/api/v1/admin/users", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  clearAdminPasswordFields();
  if (!res.ok) {
    err.textContent = data.detail || "Kullanıcı oluşturulamadı.";
    err.classList.remove("hidden");
    return;
  }
  closeOverlays();
  showToast(`${payload.email} hesabı oluşturuldu!`);
  await refreshAll();
}

async function openUserDrawer(userId) {
  const res = await fetch(`/api/v1/admin/users/${userId}/calculations`, { headers: authHeaders() });
  if (!res.ok) { showToast("Kullanıcı bilgisi alınamadı."); return; }
  const data = await res.json();
  const u = data.user || {};
  const calcs = data.calculations || [];
  $("dr-title").textContent = `${u.display_name || u.email} (#${u.id})`;
  $("dr-body").innerHTML = `
    <div class="card" style="padding:14px;display:flex;flex-direction:column;gap:10px;">
      <div class="mono" style="font-size:12px;color:var(--accent);">${escHtml(u.email)}</div>
      <div>
        <label class="field-lbl" for="ed-name">Ad Soyad</label>
        <input type="text" id="ed-name" class="inp" value="${escHtml(u.display_name || "")}" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <div>
          <label class="field-lbl" for="ed-lang">Dil</label>
          <select id="ed-lang" class="inp">
            <option value="tr" ${u.preferred_language === "tr" ? "selected" : ""}>Türkçe (TR)</option>
            <option value="en" ${u.preferred_language === "en" ? "selected" : ""}>English (EN)</option>
          </select>
        </div>
        <div style="display:flex;align-items:flex-end;padding-bottom:8px;">
          <label style="display:flex;align-items:center;gap:7px;font-size:12.5px;cursor:pointer;">
            <input type="checkbox" id="ed-ver" ${u.email_verified ? "checked" : ""} style="accent-color:var(--accent);" />
            <span>Doğrulanmış</span>
          </label>
        </div>
      </div>
      <button type="button" class="btn btn-primary" style="justify-content:center;" onclick="saveUserEdit(${u.id})">Profili Güncelle</button>
    </div>

    <div class="card" style="padding:14px;display:flex;flex-direction:column;gap:9px;">
      <div style="font-size:12.5px;font-weight:700;">Parola Yenile (Yönetici İşlemi)</div>
      <div style="font-size:11.5px;color:var(--ink-2);">Yeni parola PBKDF2-SHA256 ile şifrelenir ve ekranda asla açık metin olarak saklanmaz.</div>
      <div class="inp-wrap">
        <input type="password" id="ed-new-pass" class="inp" placeholder="Yeni parola (en az 8 karakter)" minlength="8" autocomplete="new-password" style="padding-right:38px;" />
        <button type="button" class="inp-eye" onclick="togglePassVis('ed-new-pass')" aria-label="Parolayı göster">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
      </div>
      <button type="button" class="btn" style="justify-content:center;" onclick="resetUserPasswordByAdmin(${u.id})">Parolayı Güncelle</button>
    </div>

    <div>
      <div style="font-size:12px;font-weight:700;margin-bottom:8px;color:var(--ink-2);">Bulut Hesaplama Geçmişi (${calcs.length})</div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${calcs.length ? calcs.map(c => `
          <div style="padding:10px 12px;border-radius:10px;background:var(--bg-2);border:1px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:12.5px;">${escHtml(c.label)}</strong>
              <span class="mono" style="color:var(--accent);font-weight:800;">${Number(c.total_annual_t_co2e).toFixed(2)} t</span>
            </div>
            <div class="mono" style="font-size:11px;color:var(--ink-3);margin-top:3px;">RSS: ${Number(c.rss_low_annual_t_co2e).toFixed(2)}–${Number(c.rss_high_annual_t_co2e).toFixed(2)} t · ${escHtml(c.registry_version)}</div>
          </div>
        `).join("") : `<div style="font-size:12px;color:var(--ink-3);">Henüz kayıtlı bulut hesaplaması yok.</div>`}
      </div>
    </div>
  `;
  $("backdrop").classList.add("open");
  $("user-drawer").classList.add("open");
  $("user-drawer").setAttribute("aria-hidden", "false");
}

async function saveUserEdit(userId) {
  const payload = {
    display_name: ($("ed-name")?.value || "").trim(),
    preferred_language: $("ed-lang")?.value || "tr",
    email_verified: Boolean($("ed-ver")?.checked)
  };
  const res = await fetch(`/api/v1/admin/users/${userId}`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) { showToast("Güncelleme başarısız."); return; }
  closeOverlays();
  showToast("Kullanıcı profili güncellendi!");
  await refreshAll();
}

async function resetUserPasswordByAdmin(userId) {
  const inp = $("ed-new-pass");
  const newPassword = inp?.value || "";
  if (newPassword.length < 8) {
    showToast("Yeni parola en az 8 karakter olmalıdır.");
    return;
  }
  const res = await fetch(`/api/v1/admin/users/${userId}/reset-password`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ new_password: newPassword })
  });
  clearAdminPasswordFields();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    showToast(data.detail || "Parola güncellenemedi.");
    return;
  }
  showToast("Kullanıcı parolası güvenli şekilde yenilendi!");
  await loadAuditLogs();
}

function closeOverlays() {
  clearAdminPasswordFields();
  $("backdrop")?.classList.remove("open");
  $("rail")?.classList.remove("open");
  document.body.classList.remove("rail-open");
  $("user-drawer")?.classList.remove("open");
  $("user-drawer")?.setAttribute("aria-hidden", "true");
  $("create-user-modal")?.classList.remove("open");
}

/* ========== FEATURE FLAGS, ANNOUNCEMENT & CUSTOM MODULES ========== */
function renderFlags(cfg) {
  const grid = $("flags-grid");
  if (!grid) return;
  const flags = (cfg && cfg.flags) || {};
  grid.innerHTML = FLAG_META.map(item => {
    const on = flags[item.key] !== false;
    return `
      <div class="flag-card ${on ? "is-on" : "is-off"}" onclick="toggleFlag('${item.key}')">
        <div style="min-width:0;">
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
            <span class="pill mono" style="font-size:10px;">${escHtml(item.cat)}</span>
            <strong style="font-size:13px;">${escHtml(item.title)}</strong>
          </div>
          <div style="font-size:11.5px;color:var(--ink-2);margin-top:4px;line-height:1.45;">${escHtml(item.desc)}</div>
        </div>
        <div class="sw ${on ? "on" : ""}" role="switch" aria-checked="${on ? "true" : "false"}"></div>
      </div>
    `;
  }).join("");
}

async function toggleFlag(key) {
  const cur = currentConfig?.flags?.[key] !== false;
  const res = await fetch("/api/v1/admin/config/flags", {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ flags: { [key]: !cur } })
  });
  if (!res.ok) { showToast("Özellik güncellenemedi."); return; }
  currentConfig = await res.json();
  renderFlags(currentConfig);
  const activeCount = Object.values(currentConfig.flags || {}).filter(Boolean).length;
  $("k-flags").textContent = `${activeCount} / ${Object.keys(currentConfig.flags || {}).length}`;
  $("nb-flags").textContent = String(activeCount);
  showToast(!cur ? "Özellik ana sitede AKTİF edildi!" : "Özellik ana siteden GİZLENDİ!");
}

async function bulkSetFlags(enableAll) {
  const patch = {};
  FLAG_META.forEach(item => {
    patch[item.key] = Boolean(enableAll);
  });
  if (!enableAll && !window.confirm("Tüm ekstra modüller geçici olarak kapatılıp Minimal Bakım Moduna geçilsin mi?")) return;
  const res = await fetch("/api/v1/admin/config/flags", {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ flags: patch })
  });
  if (!res.ok) return;
  currentConfig = await res.json();
  renderFlags(currentConfig);
  await loadOverview();
  showToast(enableAll ? "Tüm 10 platform özelliği açıldı!" : "Minimal bakım modu etkinleştirildi.");
}

function updateAnnPreview() {
  const txt = ($("ann-text")?.value || "").trim() || "Önizleme metni burada görünür.";
  const v = $("ann-variant")?.value || "emerald";
  const on = Boolean($("ann-enabled")?.checked);
  const prev = $("ann-preview");
  if (!prev) return;
  prev.className = `ann-preview ${v}`;
  prev.style.opacity = on ? "1" : "0.5";
  prev.innerHTML = `<span class="pill mono">${on ? "YAYINDA" : "PASİF"}</span><span>${escHtml(txt)}</span>`;
}

async function saveAnnouncement() {
  const enabled = Boolean($("ann-enabled").checked);
  const text = ($("ann-text").value || "").trim();
  const variant = $("ann-variant").value || "emerald";
  const res = await fetch("/api/v1/admin/config/announcement", {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ enabled, text, variant })
  });
  if (!res.ok) { showToast("Duyuru kaydedilemedi."); return; }
  currentConfig = await res.json();
  updateAnnPreview();
  showToast(enabled && text ? "Canlı duyuru bandı ana sitede yayına alındı!" : "Duyuru bandı kapatıldı.");
}

function renderCustomModules(cfg) {
  const wrap = $("mods-list");
  if (!wrap) return;
  const mods = (cfg && Array.isArray(cfg.custom_modules)) ? cfg.custom_modules : [];
  if (!mods.length) {
    wrap.innerHTML = `<div style="font-size:12px;color:var(--ink-3);padding:6px 0;">Henüz özel modül kartı eklenmedi.</div>`;
    return;
  }
  const labels = { overview: "Genel Bakış", about: "Site Hakkında", both: "Her İki Sayfa" };
  wrap.innerHTML = mods.map(m => `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;background:var(--bg-2);border:1px solid var(--border);">
      <div style="min-width:0;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="pill pill-emerald mono">${escHtml(m.badge || "YENİ")}</span>
          <strong style="font-size:12.5px;">${escHtml(m.title)}</strong>
          <span class="mono" style="font-size:10.5px;color:var(--ink-3);">(${escHtml(labels[m.target_page] || m.target_page)})</span>
        </div>
        <div style="font-size:11.5px;color:var(--ink-2);margin-top:3px;">${escHtml(m.description)}</div>
      </div>
      <button type="button" class="btn btn-sm btn-danger" onclick="deleteCustomModule('${escHtml(m.id)}')">Çıkar</button>
    </div>
  `).join("");
}

async function addCustomModule() {
  const title = ($("mod-title").value || "").trim();
  const description = ($("mod-desc").value || "").trim();
  if (title.length < 2 || description.length < 4) {
    showToast("Lütfen başlık ve açıklama girin.");
    return;
  }
  const res = await fetch("/api/v1/admin/config/modules", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      title,
      badge: ($("mod-badge").value || "YENİ").trim(),
      description,
      metric: ($("mod-metric").value || "").trim(),
      target_page: $("mod-target").value || "overview",
      link_url: ($("mod-link").value || "").trim()
    })
  });
  const data = await res.json();
  if (!res.ok) { showToast(data.detail || "Modül eklenemedi."); return; }
  $("mod-title").value = "";
  $("mod-desc").value = "";
  $("mod-metric").value = "";
  $("mod-link").value = "";
  currentConfig = data.config;
  renderCustomModules(currentConfig);
  await loadOverview();
  showToast(`"${title}" ana siteye eklendi!`);
}

async function deleteCustomModule(id) {
  const res = await fetch(`/api/v1/admin/config/modules/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: authHeaders()
  });
  if (!res.ok) { showToast("Silinemedi."); return; }
  currentConfig = await res.json();
  renderCustomModules(currentConfig);
  await loadOverview();
  showToast("Özel modül ana siteden kaldırıldı.");
}

/* ========== 40 EMISSION FACTORS REGISTRY INSPECTOR ========== */
function setFactorCat(cat) {
  factorCatFilter = cat;
  document.querySelectorAll("#fac-cat-pills .fpill").forEach(b => b.classList.toggle("active", b.dataset.cat === cat));
  renderFactorsTable();
}

async function loadFactorsRegistry() {
  const ver = $("fac-version")?.value || "v2024.1";
  if ($("fac-ver-pill")) $("fac-ver-pill").textContent = ver;
  try {
    const res = await fetch(`/api/v1/factors?version=${encodeURIComponent(ver)}`);
    if (!res.ok) return;
    const data = await res.json();
    cachedFactors = Array.isArray(data.factors) ? data.factors : (Array.isArray(data) ? data : []);
    if ($("nb-factors")) $("nb-factors").textContent = String(cachedFactors.length || 40);
    renderFactorsTable();
  } catch {}
}

function renderFactorsTable() {
  const body = $("fac-body");
  if (!body) return;
  const q = ($("fac-search")?.value || "").trim().toLowerCase();
  const filtered = cachedFactors.filter((f) => {
    if (factorCatFilter !== "all" && f.category !== factorCatFilter) return false;
    if (!q) return true;
    const hay = `${f.id || ""} ${f.name_tr || ""} ${f.name_en || ""} ${f.source || ""} ${f.source_citation || ""} ${f.unit || ""}`.toLowerCase();
    return hay.includes(q);
  });
  if ($("fac-count")) $("fac-count").textContent = `${filtered.length} faktör`;
  body.innerHTML = filtered.length
    ? filtered.map((f) => {
        const uncLow = Math.abs(Number(f.uncertainty_pct_low ?? 10));
        const uncHigh = Math.abs(Number(f.uncertainty_pct_high ?? uncLow));
        const uncLabel = uncLow === uncHigh ? `±%${uncLow.toFixed(1)}` : `-%${uncLow.toFixed(1)} / +%${uncHigh.toFixed(1)}`;
        return `
        <tr>
          <td>
            <div style="font-weight:700;">${escHtml(f.name_tr || f.name_en || f.id)}</div>
            <div class="mono" style="font-size:11px;color:var(--ink-3);">${escHtml(f.id)}</div>
          </td>
          <td><span class="pill mono">${escHtml(FACTOR_CAT_LABELS[f.category] || f.category)}</span></td>
          <td class="mono"><strong style="color:var(--accent);">${Number(f.value).toFixed(4)}</strong> <span style="color:var(--ink-2);font-size:11.5px;">${escHtml(f.unit)}</span></td>
          <td class="mono"><span class="pill pill-amber">${escHtml(uncLabel)}</span></td>
          <td style="font-size:12px;">
            <div style="font-weight:600;">${escHtml(f.source || "Resmi Kaynak")}</div>
            <div class="mono" style="font-size:10.5px;color:var(--ink-3);">${escHtml(f.year || "2024")} · ${escHtml(f.region || "TR")}</div>
          </td>
        </tr>
      `;
      }).join("")
    : `<tr><td colspan="5" style="text-align:center;color:var(--ink-3);padding:22px;">Filtreyle eşleşen emisyon faktörü bulunamadı.</td></tr>`;
}

/* ========== RECORDS (ALL CALCULATIONS & SUS) ========== */
async function loadAllCalculations() {
  const q = ($("calc-search")?.value || "").trim();
  const res = await fetch(`/api/v1/admin/calculations?q=${encodeURIComponent(q)}`, { headers: authHeaders() });
  if (!res.ok) return;
  const data = await res.json();
  const rows = data.calculations || [];
  $("calcs-body").innerHTML = rows.length
    ? rows.map(c => `
        <tr>
          <td class="mono">#${c.id}</td>
          <td class="mono" style="font-size:12px;">${escHtml(c.user_email)}</td>
          <td>${escHtml(c.label)}</td>
          <td class="mono"><strong style="color:var(--accent);">${Number(c.total_annual_t_co2e).toFixed(2)} t</strong> <span style="font-size:11px;color:var(--ink-3);">(${Number(c.rss_low_annual_t_co2e).toFixed(2)}–${Number(c.rss_high_annual_t_co2e).toFixed(2)})</span></td>
          <td class="mono">${escHtml(c.registry_version)}</td>
          <td class="mono" style="font-size:11px;color:var(--ink-3);">${c.created_at ? new Date(c.created_at).toLocaleString("tr-TR") : "—"}</td>
          <td><button type="button" class="btn btn-sm btn-danger" onclick="deleteCalcRecord(${c.id})">Sil</button></td>
        </tr>
      `).join("")
    : `<tr><td colspan="7" style="text-align:center;color:var(--ink-3);padding:20px;">Kayıt bulunamadı.</td></tr>`;
}

async function deleteCalcRecord(id) {
  if (!window.confirm(`#${id} hesaplama kaydı kalıcı olarak silinsin mi?`)) return;
  const res = await fetch(`/api/v1/admin/calculations/${id}`, { method: "DELETE", headers: authHeaders() });
  if (!res.ok) return;
  showToast("Hesaplama kaydı silindi.");
  await refreshAll();
}

async function loadSusList() {
  const res = await fetch("/api/v1/admin/sus", { headers: authHeaders() });
  if (!res.ok) return;
  const data = await res.json();
  const rows = data.responses || [];
  $("sus-body").innerHTML = rows.length
    ? rows.map(r => `
        <tr>
          <td class="mono" style="font-size:11.5px;">${escHtml(r.participant_id)}</td>
          <td><span class="pill">${escHtml(r.role_group)} · ${escHtml(r.language.toUpperCase())}</span></td>
          <td class="mono" style="font-weight:800;color:${r.sus_score >= 68 ? "var(--accent)" : "var(--amber)"};">${r.sus_score} / 100</td>
          <td class="mono" style="font-size:11.5px;">C4:${r.recommendation_usefulness} · Şef:${r.transparency_rating} · KVKK:${r.kvkk_comfort}</td>
          <td style="max-width:240px;font-size:12px;color:var(--ink-2);">${escHtml(r.comment || "—")}</td>
          <td><button type="button" class="btn btn-sm btn-danger" onclick="deleteSusRow(${r.id})">Sil</button></td>
        </tr>
      `).join("")
    : `<tr><td colspan="6" style="text-align:center;color:var(--ink-3);padding:20px;">Henüz SUS anket yanıtı yok.</td></tr>`;
}

async function deleteSusRow(id) {
  if (!window.confirm("Bu SUS anket kaydı silinsin mi?")) return;
  const res = await fetch(`/api/v1/admin/sus/${id}`, { method: "DELETE", headers: authHeaders() });
  if (!res.ok) return;
  showToast("SUS kaydı silindi.");
  await refreshAll();
}

/* ========== AUDIT LOGS & LIVE API DIAGNOSTICS ========== */
async function loadAuditLogs() {
  const res = await fetch("/api/v1/admin/audit-logs?limit=100", { headers: authHeaders() });
  if (!res.ok) return;
  const data = await res.json();
  const rows = data.logs || [];
  const badgeClass = (act) => {
    if (act.includes("DELETE")) return "pill-rose";
    if (act.includes("CREATE") || act.includes("ADD") || act.includes("VERIFY")) return "pill-emerald";
    if (act.includes("FLAG") || act.includes("ANNOUNCEMENT")) return "pill-cyan";
    return "pill-amber";
  };
  $("audit-body").innerHTML = rows.length
    ? rows.map(l => `
        <tr>
          <td class="mono" style="font-size:11px;color:var(--ink-3);white-space:nowrap;">${l.created_at ? new Date(l.created_at).toLocaleString("tr-TR") : "—"}</td>
          <td class="mono" style="font-size:12px;">${escHtml(l.actor_email)}</td>
          <td><span class="pill ${badgeClass(l.action)} mono">${escHtml(l.action)}</span></td>
          <td class="mono" style="font-size:12px;">${escHtml(l.target)}</td>
          <td style="font-size:12px;color:var(--ink-2);">${escHtml(l.details)}</td>
        </tr>
      `).join("")
    : `<tr><td colspan="5" style="text-align:center;color:var(--ink-3);padding:20px;">Henüz denetim kaydı yok.</td></tr>`;
}

async function runSystemDiagnostics() {
  const body = $("diag-body");
  const btn = $("btn-run-diag");
  if (!body) return;
  if (btn) { btn.disabled = true; btn.textContent = "Test ediliyor..."; }

  const checks = [
    { name: "Çekirdek Sağlık Servisi", url: "/api/v1/health", summarize: (d) => `Durum: ${d.status || "ok"} · DB: ${d.database || "sql"} · Faktör: ${d.default_factor_version || "v2024.1"}` },
    { name: "Canlı CMS & Özellik Anahtarları", url: "/api/v1/site-config", summarize: (d) => `${Object.values(d.flags || {}).filter(Boolean).length} aktif özellik · ${(d.custom_modules || []).length} özel modül` },
    { name: "Emisyon Faktör Kayıt Defteri", url: "/api/v1/factors/versions", summarize: (d) => `Sürümler: ${(d.versions || []).map(v => v.registry_version || v.version || v).join(", ") || "v2024.1"}` },
    { name: "Canlı Türkiye İklim Telemetrisi", url: "/api/v1/live/climate?city=ankara", summarize: (d) => `Ankara: ${d.weather?.temperature_c ?? d.temperature_c ?? "—"}°C · AQI: ${d.air_quality?.european_aqi ?? d.european_aqi ?? "—"}` },
    { name: "KarbonAI v8 Neural Motoru", url: "/api/v1/ai/model-info", summarize: (d) => `${d.model_name || "KarbonAI v8"} · LOOCV: %${d.loocv_accuracy_pct ?? 89}` }
  ];

  body.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--ink-2);padding:18px;">5 uç nokta eşzamanlı test ediliyor...</td></tr>`;

  const results = await Promise.all(checks.map(async (chk) => {
    const t0 = performance.now();
    try {
      const res = await fetch(chk.url, { headers: { Accept: "application/json" } });
      const ms = Math.round(performance.now() - t0);
      const data = await res.json().catch(() => ({}));
      return {
        name: chk.name,
        url: chk.url,
        ok: res.ok,
        status: res.status,
        ms,
        summary: res.ok ? chk.summarize(data) : (data.detail || "Hata yanıtı")
      };
    } catch {
      return {
        name: chk.name,
        url: chk.url,
        ok: false,
        status: 0,
        ms: Math.round(performance.now() - t0),
        summary: "Bağlantı hatası"
      };
    }
  }));

  body.innerHTML = results.map((r) => {
    const pillCls = r.ok ? "pill-emerald" : "pill-rose";
    const msColor = r.ms < 250 ? "var(--accent)" : (r.ms < 700 ? "var(--amber)" : "var(--rose)");
    return `
      <tr>
        <td>
          <div style="font-weight:700;">${escHtml(r.name)}</div>
          <div class="mono" style="font-size:11px;color:var(--ink-3);">${escHtml(r.url)}</div>
        </td>
        <td><span class="pill ${pillCls} mono">${r.status ? `HTTP ${r.status}` : "ERR"}</span></td>
        <td class="mono" style="font-weight:800;color:${msColor};">${r.ms} ms</td>
        <td style="font-size:12px;color:var(--ink-2);">${escHtml(r.summary)}</td>
      </tr>
    `;
  }).join("");

  if (btn) { btn.disabled = false; btn.textContent = "⚡ Tüm Servisleri Test Et"; }
}

/* ========== EXPORTS ========== */
async function downloadUsersCsv() {
  const res = await fetch("/api/v1/admin/export/users.csv", { headers: authHeaders() });
  if (!res.ok) { showToast("CSV indirilemedi."); return; }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "karbontr-users.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Kullanıcı listesi CSV olarak indirildi!");
}

async function downloadSnapshotJson() {
  const res = await fetch("/api/v1/admin/export/snapshot.json", { headers: authHeaders() });
  if (!res.ok) { showToast("Yedek indirilemedi."); return; }
  const data = await res.json();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `karbontr-platform-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Tam platform JSON yedeği indirildi!");
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeOverlays();
});

window.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  verifyExistingSession();
});
