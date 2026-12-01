/* KarbonTR — Interactive Emission Analysis Studio Logic */

const I18N = {
  tr: {
    brandTag: "Emisyon Stüdyosu", sideWorkspace: "Çalışma Alanı",
    navOverview: "Genel Bakış", navWhatIf: "What-If Simülatör", navAudit: "Hesaplama Dökümü",
    navRegistry: "Faktör Defteri", navPrivacy: "Kıyaslama & KVKK", navAcademic: "Tez & Metodoloji", cmdSearch: "Hızlı ara...",
    acadTitle: "Türkiye'ye Özgü Yaşam Tarzı Emisyonları İçin Kişisel Karbon Ayak İzi Hesaplama Sistemi",
    liveLabel: "CANLI MODEL", themeDark: "Koyu Mod", themeLight: "Açık Mod",
    btnSaveShort: "Kaydet", btnLogout: "Çıkış Yap", anonBadge: "Anonim Mod · KVKK 6698",
    pStudent: "İstanbul Öğrenci", pAnkara: "Ankara Aile", pIzmir: "İzmir Sık Uçan", pEco: "Düşük Karbon", pAnatolia: "Anadolu (LPG+Kömür)",
    kpiAnnual: "Yıllık Toplam Ayak İzi", kpiMonthly: "Aylık Ortalama & Mevsimsellik", kpiSeasonNote: "Oca–Ara tahmini mevsimsel eğri",
    kpiUnc: "Belirsizlik Bandı (RSS)", kpiUncNote: "Kareler toplamı (quadrature) yayılımı",
    kpiPot: "Azaltım Potansiyeli (İlk 3)", kpiSimBtn: "Simülatör →",
    catTransport: "Ulaşım", catElec: "Elektrik", catHeat: "Isınma", catDiet: "Beslenme", catWaste: "Atık",
    hTransport: "Bireysel ve Toplu Ulaşım Parametreleri", nTransport: "Kaydırma çubukları ve rota kısayolları ile anlık modelleme.",
    carFuelLbl: "Otomobil Yakıt Tipi", fuelPetrol: "Benzin", fuelDiesel: "Dizel", fuelHybrid: "Hibrit", fuelEv: "Elektrikli (BEV)", fuelNone: "Araç Yok",
    carKmLbl: "Otomobil Mesafesi", carOccLbl: "Araç Doluluğu", unitPpl: "kişi",
    metroLbl: "Metro / Marmaray", busLbl: "Otobüs / Metrobüs", dolmusLbl: "Minibüs / Dolmuş", yhtLbl: "Şehirlerarası Otobüs / YHT",
    fltDomLbl: "Yurt İçi & Uluslararası Uçuşlar (Yıllık)", fltHint: "DESNZ 2024 yüksek irtifa ışınım zorlaması (RF) dahil",
    fltDomShort: "Yurt İçi", fltShortShort: "Avrupa / Kısa", fltLongShort: "Kıtalararası Uzun Mesafe", btnZeroFlt: "Uçuşları Sıfırla",
    hElec: "Konut Elektriği (EVÇED Şebeke Modeli)", nElec: "Hane tüketimi kişi sayısına bölünür. TL fatura modunda +%10 tarife belirsizliği eklenir.",
    segKwh: "Sayaç (kWh)", segBill: "TL Fatura", elecKwhLbl: "Aylık Hane Elektrik Tüketimi", elecKwhHint: "Türkiye mesken ortalaması ≈ 240 kWh/ay",
    elecBillLbl: "Aylık Elektrik Faturası", hhLbl: "Hane Kişi Sayısı", solarLbl: "Çatı GES / YEK-G Payı",
    gridModeLbl: "Şebeke Emisyon Faktörü Hesaplama Sınırı (Ablasyon)",
    hHeat: "Konut Isınma ve Mutfak Yakıtları", nHeat: "12 aylık ortalama doğalgaz, LPG tüp, kömür ve odun tüketimi.",
    ngM3Lbl: "Doğalgaz (12 Aylık Ortalama)", ngBillLbl: "Doğalgaz Faturası (Aylık Ort.)", coalLbl: "Konut Kömürü / Linyit", woodLbl: "Yakacak Odun / Pelet",
    hDiet: "Beslenme Alışkanlıkları", nDiet: "Poore & Nemecek (Science, 2018) LCA meta-analizi.", segProf: "Profil", segSrv: "Haftalık Porsiyon",
    dHeavy: "Yoğun Et", dMed: "Ortalama Karma", dLow: "Az Etli Akdeniz", dPesc: "Pesketaryen", dVeg: "Vejetaryen", dVegan: "Vegan / Bitkisel",
    srvBeef: "Kırmızı Et (150g)", srvPoultry: "Tavuk / Hindi", srvFish: "Balık / Deniz Ürünü", srvDairy: "Süt / Yoğurt / Peynir", srvEggs: "Yumurta (2 adet)",
    hWaste: "Evsel Atık ve Döngüsel Ayrıştırma", nWaste: "Düzenli depolama metan faktörü (0.52 kgCO₂e/kg) vs geri dönüşüm & kompost.",
    wasteKgLbl: "Haftalık Hane Atığı", recPctLbl: "Geri Dönüşüm", compPctLbl: "Organik Kompost",
    vizBreakdown: "Kategori Dağılımı", vizHoverHint: "Detay için dilimlerin üzerine gelin",
    vizBench: "Referans Kıyaslaması & RSS Aralığı", vizQuickRec: "En Yüksek Etkili 3 Aksiyon", vizQuickSub: "Anlık What-If önizlemesi", btnAllRec: "Tümü →",
    wfTitle: "Azaltım Şelalesi (What-If Waterfall Analizi)", wfSub: "Seçtiğiniz her aksiyonun yıllık ayak izinizi Paris 2050 hedefine (2.0 t) nasıl yaklaştırdığını görün.",
    simReset: "Sıfırla", simSummaryH: "Senaryo Karşılaştırması", simBase: "Mevcut Durum", simAfter: "Simülasyon Sonrası",
    auditH: "Şeffaf Hesaplama Dökümü", auditHint: "Tam formül, atıf ve belirsizlik profilini incelemek için herhangi bir satıra tıklayın.",
    allCat: "Tüm Kategoriler", thItem: "Kalem", thFormula: "Formül", thAnnual: "Yıllık (kg)", thRange: "Düşük–Yüksek", thUnc: "Belirsizlik", thSrc: "Kaynak", thVal: "Değer", thYr: "Yıl",
    regH: "Türkiye Emisyon Faktörü Kayıt Defteri (40 Faktör · CC BY 4.0)", regSub: "JSON Schema doğrulamalı; detay çekmecesi için satıra tıklayın.",
    bmTitle: "5 Türkiye Personası × 3 Hesaplayıcı Tutarlılık Matrisi (Katkı C5)", bmSub: "Carbon Footprint Ltd. (MAD: 0.315 t), CoolClimate/EPA (MAD: 1.095 t) ve WWF-UK MRIO (MAD: 1.405 t). Yüklemek için satıra tıklayın.",
    kvkkH: "6698 Sayılı KVKK Gizlilik Merkezi & Yerel Geçmiş", kvkkSub: "Varsayılan Anonim Modda sunucuya sıfır veri yazılır. Tarayıcı geçmişinizi JSON olarak dışa aktarabilir veya silebilirsiniz.",
    kvkkExport: "KVKK JSON İndir", kvkkDelete: "Tüm Kayıtları Sil", drawerTag: "Faktör & Kaynak İnceleyici",
    noHist: "Henüz kaydedilmiş anlık görüntü yok. Üst bardaki Kaydet düğmesiyle kaydedebilirsiniz."
  },
  en: {
    brandTag: "Emissions Studio", sideWorkspace: "Workspace",
    navOverview: "Overview", navWhatIf: "What-If Lab", navAudit: "Audit Ledger",
    navRegistry: "Factor Registry", navPrivacy: "Benchmark & KVKK", navAcademic: "Thesis & Methods", cmdSearch: "Quick search...",
    acadTitle: "Personal Carbon Footprint Calculation System for Türkiye-Specific Lifestyle Emissions",
    liveLabel: "LIVE MODEL", themeDark: "Dark Mode", themeLight: "Light Mode",
    btnSaveShort: "Save", btnLogout: "Sign Out", anonBadge: "Anonymous · KVKK 6698",
    pStudent: "Istanbul Student", pAnkara: "Ankara Family", pIzmir: "Izmir Flyer", pEco: "Low-Carbon", pAnatolia: "Anatolia (LPG+Coal)",
    kpiAnnual: "Annual Total Footprint", kpiMonthly: "Monthly Avg & Seasonality", kpiSeasonNote: "Jan–Dec estimated seasonal curve",
    kpiUnc: "Uncertainty Band (RSS)", kpiUncNote: "Root-sum-square (quadrature) bounds",
    kpiPot: "Reduction Potential (Top 3)", kpiSimBtn: "Simulator →",
    catTransport: "Transport", catElec: "Electricity", catHeat: "Heating", catDiet: "Diet", catWaste: "Waste",
    hTransport: "Personal & Public Transport Parameters", nTransport: "Real-time modeling with precision sliders and Türkiye route presets.",
    carFuelLbl: "Passenger Car Fuel", fuelPetrol: "Petrol", fuelDiesel: "Diesel", fuelHybrid: "Hybrid", fuelEv: "Electric (BEV)", fuelNone: "No Car",
    carKmLbl: "Monthly Car Distance", carOccLbl: "Car Occupancy", unitPpl: "ppl",
    metroLbl: "Metro / Marmaray", busLbl: "City Bus / Metrobüs", dolmusLbl: "Minibus / Dolmuş", yhtLbl: "Intercity Coach / YHT",
    fltDomLbl: "Domestic & International Aviation (Annual)", fltHint: "Includes DESNZ 2024 high-altitude radiative forcing (RF)",
    fltDomShort: "Domestic", fltShortShort: "Europe / Short-Haul", fltLongShort: "Intercontinental Long-Haul", btnZeroFlt: "Reset Flights",
    hElec: "Home Electricity (EVÇED Grid Model)", nElec: "Divided across household size. TL bill mode adds ±10% tariff uncertainty.",
    segKwh: "Metered (kWh)", segBill: "TL Bill", elecKwhLbl: "Monthly Household Electricity", elecKwhHint: "Türkiye residential average ≈ 240 kWh/mo",
    elecBillLbl: "Monthly Electricity Bill", hhLbl: "Household Size", solarLbl: "Solar PV / Green Tariff",
    gridModeLbl: "Grid Emission Factor Boundary (Ablation)",
    hHeat: "Home Heating & Cooking Fuels", nHeat: "12-month average natural gas, bottled LPG, coal, and firewood.",
    ngM3Lbl: "Natural Gas (12-Month Avg)", ngBillLbl: "Natural Gas Bill (Monthly Avg)", coalLbl: "Residential Coal / Lignite", woodLbl: "Firewood / Pellets",
    hDiet: "Dietary Habits", nDiet: "Poore & Nemecek (Science, 2018) food LCA meta-analysis.", segProf: "Profile", segSrv: "Weekly Servings",
    dHeavy: "Heavy Meat", dMed: "Medium Meat", dLow: "Low Meat / Med", dPesc: "Pescatarian", dVeg: "Vegetarian", dVegan: "Vegan / Plant",
    srvBeef: "Beef / Lamb (150g)", srvPoultry: "Poultry", srvFish: "Fish / Seafood", srvDairy: "Milk / Yogurt / Cheese", srvEggs: "Eggs (2 eggs)",
    hWaste: "Household Waste & Diversion", nWaste: "Landfill methane factor (0.52 kgCO₂e/kg) vs. recycling & composting.",
    wasteKgLbl: "Weekly Household Waste", recPctLbl: "Recycling", compPctLbl: "Composting",
    vizBreakdown: "Category Breakdown", vizHoverHint: "Hover any slice for live details",
    vizBench: "Reference Benchmarks & RSS Range", vizQuickRec: "Top 3 High-Impact Actions", vizQuickSub: "Instant What-If preview", btnAllRec: "All →",
    wfTitle: "Reduction Waterfall (What-If Bridge Analysis)", wfSub: "See how each selected mitigation step brings your footprint closer to Paris 2050 (2.0 t).",
    simReset: "Reset", simSummaryH: "Scenario Comparison", simBase: "Baseline", simAfter: "Simulated Result",
    auditH: "Transparent Calculation Ledger", auditHint: "Click any row to open the slide-over factor provenance & citation inspector.",
    allCat: "All Categories", thItem: "Line Item", thFormula: "Formula", thAnnual: "Annual (kg)", thRange: "Low–High", thUnc: "Uncertainty", thSrc: "Source", thVal: "Value", thYr: "Year",
    regH: "Türkiye Emission-Factor Registry (40 Factors · CC BY 4.0)", regSub: "JSON Schema validated; click any row to inspect full provenance.",
    bmTitle: "5 Türkiye Personas × 3 Calculators Consistency Matrix (C5)", bmSub: "Carbon Footprint Ltd. (MAD: 0.315 t), CoolClimate/EPA (MAD: 1.095 t), WWF-UK MRIO (MAD: 1.405 t). Click any row to load.",
    kvkkH: "KVKK (Law No. 6698) Privacy Center & Local History", kvkkSub: "Zero server persistence in Anonymous Mode. Export your browser snapshots as JSON or permanently erase anytime.",
    kvkkExport: "Export KVKK JSON", kvkkDelete: "Erase All Local Data", drawerTag: "Factor & Provenance Inspector",
    noHist: "No saved snapshots yet. Use the Save button in the top bar to record one."
  }
};

const CAT_COLORS = {
  transport: "#10b981",
  electricity: "#2563eb",
  heating: "#f59e0b",
  diet: "#06b6d4",
  waste: "#8b5cf6"
};
const CAT_KEYS = { transport: "catTransport", electricity: "catElec", heating: "catHeat", diet: "catDiet", waste: "catWaste" };
const VIEW_KEYS = { overview: "navOverview", whatif: "navWhatIf", audit: "navAudit", registry: "navRegistry", privacy: "navPrivacy", academic: "navAcademic" };

const PERSONAS = {
  student: {
    fuel: "none", car_km_per_month: 0, car_occupancy: 1, bus_km_per_month: 180, minibus_dolmus_km_per_month: 60,
    metro_tram_km_per_month: 320, rail_yht_km_per_month: 0, intercity_coach_km_per_month: 100, ferry_km_per_month: 40,
    flight_domestic_km_per_year: 700, flight_short_haul_km_per_year: 0, flight_long_haul_km_per_year: 0,
    monthly_kwh: 210, hh: 3, renewable_share_pct: 0, natural_gas_m3_per_month: 85, lpg_kg_per_month: 0, coal_kg_per_month: 0,
    wood_kg_per_month: 0, fuel_oil_liters_per_month: 0, diet: "low_meat", weekly_waste_kg_household: 12, recycling_rate_pct: 20, compost_rate_pct: 0
  },
  ankara: {
    fuel: "petrol", car_km_per_month: 600, car_occupancy: 1.5, bus_km_per_month: 120, minibus_dolmus_km_per_month: 40,
    metro_tram_km_per_month: 150, rail_yht_km_per_month: 0, intercity_coach_km_per_month: 50, ferry_km_per_month: 0,
    flight_domestic_km_per_year: 1400, flight_short_haul_km_per_year: 0, flight_long_haul_km_per_year: 0,
    monthly_kwh: 260, hh: 3, renewable_share_pct: 0, natural_gas_m3_per_month: 95, lpg_kg_per_month: 0, coal_kg_per_month: 0,
    wood_kg_per_month: 0, fuel_oil_liters_per_month: 0, diet: "medium_meat", weekly_waste_kg_household: 14, recycling_rate_pct: 15, compost_rate_pct: 0
  },
  izmir: {
    fuel: "diesel", car_km_per_month: 1200, car_occupancy: 1, bus_km_per_month: 0, minibus_dolmus_km_per_month: 0,
    metro_tram_km_per_month: 30, rail_yht_km_per_month: 0, intercity_coach_km_per_month: 0, ferry_km_per_month: 20,
    flight_domestic_km_per_year: 4800, flight_short_haul_km_per_year: 9000, flight_long_haul_km_per_year: 16000,
    monthly_kwh: 380, hh: 2, renewable_share_pct: 0, natural_gas_m3_per_month: 75, lpg_kg_per_month: 0, coal_kg_per_month: 0,
    wood_kg_per_month: 0, fuel_oil_liters_per_month: 0, diet: "heavy_meat", weekly_waste_kg_household: 11, recycling_rate_pct: 10, compost_rate_pct: 0
  },
  eco: {
    fuel: "none", car_km_per_month: 0, car_occupancy: 1, bus_km_per_month: 60, minibus_dolmus_km_per_month: 0,
    metro_tram_km_per_month: 240, rail_yht_km_per_month: 150, intercity_coach_km_per_month: 0, ferry_km_per_month: 0,
    flight_domestic_km_per_year: 0, flight_short_haul_km_per_year: 0, flight_long_haul_km_per_year: 0,
    monthly_kwh: 180, hh: 2, renewable_share_pct: 80, natural_gas_m3_per_month: 55, lpg_kg_per_month: 0, coal_kg_per_month: 0,
    wood_kg_per_month: 0, fuel_oil_liters_per_month: 0, diet: "vegetarian", weekly_waste_kg_household: 8, recycling_rate_pct: 50, compost_rate_pct: 25
  },
  anatolia: {
    fuel: "lpg", car_km_per_month: 900, car_occupancy: 2, bus_km_per_month: 60, minibus_dolmus_km_per_month: 80,
    metro_tram_km_per_month: 0, rail_yht_km_per_month: 0, intercity_coach_km_per_month: 120, ferry_km_per_month: 0,
    flight_domestic_km_per_year: 0, flight_short_haul_km_per_year: 0, flight_long_haul_km_per_year: 0,
    monthly_kwh: 290, hh: 4, renewable_share_pct: 0, natural_gas_m3_per_month: 0, lpg_kg_per_month: 12, coal_kg_per_month: 250,
    wood_kg_per_month: 40, fuel_oil_liters_per_month: 0, diet: "medium_meat", weekly_waste_kg_household: 18, recycling_rate_pct: 5, compost_rate_pct: 10
  }
};

const BENCHMARK_MATRIX = [
  { key: "student", name: "İstanbul Öğrenci (Toplu Taşıma)", ours: 3.54, rss: "3.02 – 4.22", cfl: 3.25, wwf: 5.40, epa: 4.85 },
  { key: "ankara", name: "Ankara Aile (Otomobil + Doğalgaz)", ours: 4.89, rss: "4.25 – 5.84", cfl: 4.75, wwf: 6.80, epa: 6.35 },
  { key: "izmir", name: "İzmir Sık Uçan Profesyonel", ours: 12.22, rss: "11.06 – 13.98", cfl: 11.60, wwf: 13.40, epa: 12.90 },
  { key: "eco", name: "Düşük Karbon Kentli", ours: 2.44, rss: "2.10 – 2.92", cfl: 2.35, wwf: 4.10, epa: 3.80 },
  { key: "anatolia", name: "Anadolu 4 Kişilik Aile (LPG + Kömür)", ours: 5.79, rss: "5.10 – 6.81", cfl: 5.35, wwf: 6.20, epa: 6.45 }
];

let lang = "tr";
let theme = localStorage.getItem("karbontr_theme") || "light";
let currentView = "overview";
let currentStep = 0;
let state = { fuel: "petrol", elecMode: "kwh", gridMode: "consumption_lv", ngMode: "m3", dietMode: "profile", dietProfile: "medium_meat" };
let calcTimer = null;
let lastPayload = null;
let lastResult = null;
let lastWhatIf = null;
let selectedActions = [];
let displayedTotal = 0;
let hoveredCat = null;
let allFactors = [];
let authMode = "login";
let authToken = localStorage.getItem("karbontr_jwt") || null;
let authUser = JSON.parse(localStorage.getItem("karbontr_user") || "null");
let dbHistory = [];

const $ = (id) => document.getElementById(id);
const num = (id) => Math.max(0, Number($(id)?.value || 0));
const t = (k) => (I18N[lang] && I18N[lang][k]) || k;

/* THEME & I18N */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("karbontr_theme", theme);
  $("icon-moon").classList.toggle("hidden", theme === "dark");
  $("icon-sun").classList.toggle("hidden", theme !== "dark");
  $("theme-lbl").textContent = theme === "dark" ? t("themeLight") : t("themeDark");
  if (lastResult) renderWaterfall(lastResult, lastWhatIf);
}
function toggleTheme() {
  theme = theme === "light" ? "dark" : "light";
  applyTheme();
}

function applyI18n() {
  document.documentElement.lang = lang;
  $("lang-btn").textContent = lang === "tr" ? "EN" : "TR";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (I18N[lang][k]) el.textContent = I18N[lang][k];
  });
  $("crumb-title").textContent = t(VIEW_KEYS[currentView]);
  $("theme-lbl").textContent = theme === "dark" ? t("themeLight") : t("themeDark");
  if (lastResult) renderAll(lastResult, lastWhatIf);
  if (allFactors.length) renderFactors();
  renderHistory();
}
function toggleLang() {
  lang = lang === "tr" ? "en" : "tr";
  applyI18n();
}

/* NAVIGATION */
function toggleSidebar() { $("sidebar").classList.toggle("open"); }
function switchView(v) {
  currentView = v;
  $("sidebar").classList.remove("open");
  Object.keys(VIEW_KEYS).forEach(k => {
    $(`view-${k}`).classList.toggle("hidden", k !== v);
    document.querySelector(`.side-item[data-view="${k}"]`).classList.toggle("active", k === v);
  });
  $("crumb-title").textContent = t(VIEW_KEYS[v]);
  if (v === "registry" && !allFactors.length) loadFactors();
  if (v === "privacy") { renderBenchmarkMatrix(); renderHistory(); }
  if (v === "whatif" && lastResult) renderWaterfall(lastResult, lastWhatIf);
  if (v === "audit" && lastResult) renderAuditTable();
  if (v === "academic") renderAcademicView();
}

function setStep(idx) {
  currentStep = idx;
  for (let i = 0; i < 5; i++) {
    $(`step-${i}`).classList.toggle("hidden", i !== idx);
    $(`wt-${i}`).classList.toggle("active", i === idx);
  }
}

/* SLIDER FILL VISUALS */
function paintRange(el) {
  if (!el) return;
  const min = Number(el.min || 0), max = Number(el.max || 100), val = Number(el.value || 0);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  el.style.setProperty("--fill", `${Math.max(0, Math.min(100, pct))}%`);
}
function paintAllRanges() { document.querySelectorAll("input.pro-range").forEach(paintRange); }

function syncInput(id) {
  const r = $(`r_${id}`);
  $(id).value = r.value;
  paintRange(r);
  clearPersonaHighlight();
  scheduleCalc();
}
function syncSlider(id) {
  const r = $(`r_${id}`);
  if (r) {
    r.value = Math.min(Number(r.max), Math.max(Number(r.min), num(id)));
    paintRange(r);
  }
  clearPersonaHighlight();
  scheduleCalc();
}
function setVal(id, v) {
  $(id).value = v;
  syncSlider(id);
}

function addFlight(kind, km) {
  const map = { dom: "flight_domestic_km_per_year", short: "flight_short_haul_km_per_year", long: "flight_long_haul_km_per_year" };
  const id = map[kind];
  setVal(id, num(id) + km);
  showToast(`+${km.toLocaleString()} km`);
}
function resetFlights() {
  ["flight_domestic_km_per_year", "flight_short_haul_km_per_year", "flight_long_haul_km_per_year"].forEach(id => setVal(id, 0));
}

function syncHouseholds(v, keepPersona = false) {
  const n = Math.max(1, Math.min(12, Math.round(Number(v || 1))));
  $("elec_household_size").value = n;
  $("r_elec_household_size").value = Math.min(8, n);
  paintRange($("r_elec_household_size"));
  $("heat_household_size").value = n;
  $("waste_household_size").value = n;
  if (!keepPersona) clearPersonaHighlight();
  scheduleCalc();
}

function clampWaste(which, fromRange = false) {
  if (fromRange) {
    if (which === "rec") $("recycling_rate_pct").value = $("r_recycling_rate_pct").value;
    else $("compost_rate_pct").value = $("r_compost_rate_pct").value;
  }
  let rec = Math.min(100, num("recycling_rate_pct"));
  let comp = Math.min(100, num("compost_rate_pct"));
  if (rec + comp > 100) {
    if (which === "rec") comp = 100 - rec;
    else rec = 100 - comp;
  }
  $("recycling_rate_pct").value = rec; $("r_recycling_rate_pct").value = rec; paintRange($("r_recycling_rate_pct"));
  $("compost_rate_pct").value = comp; $("r_compost_rate_pct").value = comp; paintRange($("r_compost_rate_pct"));
  scheduleCalc();
}

function setFuel(f) {
  state.fuel = f;
  document.querySelectorAll("#fuel-choices .opt-card").forEach(b => b.classList.toggle("active", b.dataset.val === f));
  scheduleCalc();
}
function setGridMode(g) {
  state.gridMode = g;
  document.querySelectorAll("#grid-choices .opt-card").forEach(b => b.classList.toggle("active", b.dataset.grid === g));
  scheduleCalc();
}
function setElecMode(m) {
  state.elecMode = m;
  $("seg-elec-kwh").classList.toggle("active", m === "kwh");
  $("seg-elec-bill").classList.toggle("active", m === "bill_try");
  $("box-elec-kwh").classList.toggle("hidden", m !== "kwh");
  $("box-elec-bill").classList.toggle("hidden", m !== "bill_try");
  scheduleCalc();
}
function setNgMode(m) {
  state.ngMode = m;
  $("seg-ng-m3").classList.toggle("active", m === "m3");
  $("seg-ng-bill").classList.toggle("active", m === "bill_try");
  $("box-ng-m3").classList.toggle("hidden", m !== "m3");
  $("box-ng-bill").classList.toggle("hidden", m !== "bill_try");
  scheduleCalc();
}
function setDietMode(m) {
  state.dietMode = m;
  $("seg-diet-prof").classList.toggle("active", m === "profile");
  $("seg-diet-srv").classList.toggle("active", m === "servings");
  $("box-diet-profile").classList.toggle("hidden", m !== "profile");
  $("box-diet-servings").classList.toggle("hidden", m !== "servings");
  scheduleCalc();
}
function setDiet(p) {
  state.dietProfile = p;
  document.querySelectorAll("#box-diet-profile .opt-card").forEach(b => b.classList.toggle("active", b.dataset.diet === p));
  scheduleCalc();
}

function clearPersonaHighlight() {
  document.querySelectorAll(".p-chip[data-persona]").forEach(c => c.classList.remove("active"));
}
function loadPersona(key, switchToOverview = false) {
  const p = PERSONAS[key];
  if (!p) return;
  if (switchToOverview) switchView("overview");
  setFuel(p.fuel);
  setElecMode("kwh");
  setNgMode("m3");
  setDietMode("profile");
  setDiet(p.diet);
  syncHouseholds(p.hh, true);
  const fields = [
    "car_km_per_month", "car_occupancy", "bus_km_per_month", "minibus_dolmus_km_per_month",
    "metro_tram_km_per_month", "rail_yht_km_per_month", "intercity_coach_km_per_month", "ferry_km_per_month",
    "flight_domestic_km_per_year", "flight_short_haul_km_per_year", "flight_long_haul_km_per_year",
    "monthly_kwh", "renewable_share_pct", "natural_gas_m3_per_month", "lpg_kg_per_month",
    "coal_kg_per_month", "wood_kg_per_month", "fuel_oil_liters_per_month",
    "weekly_waste_kg_household", "recycling_rate_pct", "compost_rate_pct"
  ];
  fields.forEach(f => {
    if ($(f) && p[f] !== undefined) {
      $(f).value = p[f];
      if ($(`r_${f}`)) $(`r_${f}`).value = Math.min(Number($(`r_${f}`).max), p[f]);
    }
  });
  paintAllRanges();
  document.querySelectorAll(".p-chip[data-persona]").forEach(c => c.classList.toggle("active", c.dataset.persona === key));
  selectedActions = [];
  lastWhatIf = null;
  runCalculation();
}

/* API ENGINE CALLS */
function buildPayload() {
  const hh = Math.max(1, Math.round(num("elec_household_size")));
  return {
    transport: {
      car_fuel_type: state.fuel, car_km_per_month: num("car_km_per_month"), car_occupancy: Math.max(1, num("car_occupancy")),
      motorcycle_km_per_month: num("motorcycle_km_per_month"), bus_km_per_month: num("bus_km_per_month"),
      minibus_dolmus_km_per_month: num("minibus_dolmus_km_per_month"), metro_tram_km_per_month: num("metro_tram_km_per_month"),
      rail_yht_km_per_month: num("rail_yht_km_per_month"), intercity_coach_km_per_month: num("intercity_coach_km_per_month"),
      ferry_km_per_month: num("ferry_km_per_month"), flight_domestic_km_per_year: num("flight_domestic_km_per_year"),
      flight_short_haul_km_per_year: num("flight_short_haul_km_per_year"), flight_long_haul_km_per_year: num("flight_long_haul_km_per_year")
    },
    electricity: {
      input_mode: state.elecMode, monthly_kwh: num("monthly_kwh"), monthly_bill_try: num("monthly_bill_try"),
      household_size: hh, renewable_share_pct: num("renewable_share_pct"), grid_accounting_mode: state.gridMode
    },
    heating: {
      natural_gas_input_mode: state.ngMode, natural_gas_m3_per_month: num("natural_gas_m3_per_month"),
      natural_gas_bill_try_per_month: num("natural_gas_bill_try_per_month"), lpg_kg_per_month: num("lpg_kg_per_month"),
      coal_kg_per_month: num("coal_kg_per_month"), fuel_oil_liters_per_month: num("fuel_oil_liters_per_month"),
      wood_kg_per_month: num("wood_kg_per_month"), household_size: hh
    },
    diet: {
      mode: state.dietMode, diet_profile: state.dietProfile,
      beef_lamb_servings_per_week: num("beef_lamb_servings_per_week"), poultry_servings_per_week: num("poultry_servings_per_week"),
      fish_servings_per_week: num("fish_servings_per_week"), dairy_servings_per_week: num("dairy_servings_per_week"),
      eggs_servings_per_week: num("eggs_servings_per_week")
    },
    waste: {
      weekly_waste_kg_household: num("weekly_waste_kg_household"), household_size: hh,
      recycling_rate_pct: num("recycling_rate_pct"), compost_rate_pct: num("compost_rate_pct")
    },
    options: { factor_version: $("opt_version").value, uncertainty_setting: "central" }
  };
}

function scheduleCalc() { clearTimeout(calcTimer); calcTimer = setTimeout(runCalculation, 80); }

async function runCalculation() {
  const payload = buildPayload();
  const res = await fetch("/api/v1/calculate", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
  });
  if (!res.ok) return;
  const data = await res.json();
  lastPayload = payload;
  lastResult = data;
  const valid = new Set(data.recommendations.map(r => r.id));
  selectedActions = selectedActions.filter(id => valid.has(id));
  if (selectedActions.length) await runWhatIf();
  else { lastWhatIf = null; renderAll(data, null); }
}

async function runWhatIf() {
  if (!lastPayload || !selectedActions.length) {
    lastWhatIf = null;
    if (lastResult) renderAll(lastResult, null);
    return;
  }
  const res = await fetch("/api/v1/calculate/what-if", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ calculation: lastPayload, action_ids: selectedActions })
  });
  if (!res.ok) return;
  lastWhatIf = await res.json();
  renderAll(lastResult, lastWhatIf);
}

function toggleWhatIf(id) {
  selectedActions = selectedActions.includes(id)
    ? selectedActions.filter(x => x !== id)
    : [...selectedActions, id];
  runWhatIf();
}
function clearWhatIf() {
  selectedActions = [];
  lastWhatIf = null;
  if (lastResult) renderAll(lastResult, null);
}

/* RENDERERS */
function animateTotal(target) {
  const start = displayedTotal, t0 = performance.now(), dur = 240;
  function step(now) {
    const p = Math.min(1, (now - t0) / dur);
    const v = start + (target - start) * (1 - Math.pow(1 - p, 3));
    $("kpi-total").textContent = v.toFixed(2);
    $("mini-total").textContent = v.toFixed(2);
    if (p < 1) requestAnimationFrame(step);
    else displayedTotal = target;
  }
  requestAnimationFrame(step);
}

function renderAll(r, wif) {
  animateTotal(r.total_annual_t_co2e);
  $("side-ver").textContent = r.registry_version;
  const tier = r.total_annual_t_co2e <= 3.5 ? "eco" : (r.total_annual_t_co2e <= 6.4 ? "mid" : "high");
  document.body.setAttribute("data-tier", tier);

  // KPI 1
  const diff = r.benchmarks.vs_turkiye_avg_pct;
  const vsEl = $("kpi-vs-tr");
  vsEl.textContent = `${diff >= 0 ? "+" : ""}${diff}% TR`;
  vsEl.className = `delta-pill ${diff <= 0 ? "delta-good" : "delta-bad"}`;
  $("kpi-paris").textContent = `Paris 2050: ${r.benchmarks.vs_paris_target_ratio}×`;
  $("kpi-kg-yr").textContent = `${Math.round(r.total_annual_kg_co2e).toLocaleString()} kg/${lang === "tr" ? "yıl" : "yr"}`;

  // KPI 2 + Seasonal Sparkline
  $("kpi-mo").textContent = r.total_monthly_kg_co2e.toFixed(1);
  $("kpi-daily").textContent = `${(r.total_annual_kg_co2e / 365).toFixed(1)} kg/${lang === "tr" ? "gün" : "day"}`;
  renderSparkline(r);

  // KPI 3 (Uncertainty RSS)
  const halfPct = r.total_annual_t_co2e > 0
    ? (((r.rss_high_annual_t_co2e - r.rss_low_annual_t_co2e) / 2) / r.total_annual_t_co2e * 100)
    : 0;
  $("kpi-rss").textContent = `${r.rss_low_annual_t_co2e.toFixed(2)} – ${r.rss_high_annual_t_co2e.toFixed(2)} t`;
  $("kpi-unc-pct").textContent = `±${halfPct.toFixed(1)}%`;

  // KPI 4 (Top-3 Potential)
  const top3 = r.recommendations.slice(0, 3);
  const top3Sum = top3.reduce((s, x) => s + x.estimated_saving_t_co2e_year, 0);
  const potPct = r.total_annual_t_co2e > 0 ? Math.min(95, (top3Sum / r.total_annual_t_co2e) * 100) : 0;
  $("kpi-pot-t").textContent = `-${top3Sum.toFixed(2)}`;
  $("kpi-pot-pct").textContent = `-${potPct.toFixed(0)}%`;
  $("kpi-top-action").textContent = top3[0] ? (lang === "tr" ? top3[0].title_tr : top3[0].title_en) : "—";

  // Sidebar Mini Monitor
  $("mini-rss-pct").textContent = `±${halfPct.toFixed(0)}%`;
  $("mini-monthly").textContent = `${r.total_monthly_kg_co2e.toFixed(0)} kg/${lang === "tr" ? "ay" : "mo"}`;
  $("mini-vs-tr").textContent = `${diff >= 0 ? "+" : ""}${diff}% TR`;
  $("mini-bar").innerHTML = r.categories.filter(c => c.share_pct > 0)
    .map(c => `<div style="width:${c.share_pct}%;background:${CAT_COLORS[c.category]};"></div>`).join("");

  // Per-tab emission badges
  r.categories.forEach(c => {
    const el = $(`tv-${c.category}`);
    if (el) el.textContent = `${c.annual_t_co2e.toFixed(2)}t`;
  });

  renderDonut(r);
  renderBenchmarks(r, wif);
  renderQuickRecs(r);
  renderFullRecs(r, wif);
  if (currentView === "whatif") renderWaterfall(r, wif);
  if (currentView === "audit") renderAuditTable();
  if (currentView === "academic") renderAcademicView();
}

function renderSparkline(r) {
  const heat = (r.categories.find(c => c.category === "heating")?.annual_kg_co2e || 0) / 12;
  const elec = (r.categories.find(c => c.category === "electricity")?.annual_kg_co2e || 0) / 12;
  const base = Math.max(10, r.total_monthly_kg_co2e - heat - elec);
  // Türkiye seasonal heating weights (Jan..Dec) & summer A/C electricity weights
  const hW = [2.1, 1.9, 1.5, 0.9, 0.3, 0.1, 0.1, 0.1, 0.2, 0.7, 1.4, 2.0];
  const eW = [1.05, 1.0, 0.95, 0.9, 0.9, 1.05, 1.25, 1.25, 1.0, 0.9, 0.95, 1.05];
  const pts = hW.map((w, i) => base + heat * w + elec * eW[i]);
  const min = Math.min(...pts) * 0.85, max = Math.max(...pts) * 1.05;
  const W = 94, H = 28;
  const coords = pts.map((v, i) => [
    (i / 11) * W,
    H - ((v - min) / Math.max(1, max - min)) * (H - 4) - 2
  ]);
  const line = coords.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  $("sparkline-svg").innerHTML = `
    <defs><linearGradient id="spGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.0"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#spGrad)"/>
    <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function renderDonut(r) {
  const total = Math.max(r.total_annual_kg_co2e, 0.001);
  const R = 66, C = 2 * Math.PI * R;
  let offset = 0;
  let svg = `<circle cx="90" cy="90" r="${R}" fill="none" stroke="var(--bg-subtle)" stroke-width="20"/>`;
  const stepMap = { transport: 0, electricity: 1, heating: 2, diet: 3, waste: 4 };

  r.categories.forEach(c => {
    const frac = c.annual_kg_co2e / total;
    const len = frac * C;
    const col = CAT_COLORS[c.category];
    const dim = hoveredCat && hoveredCat !== c.category ? 0.28 : 1;
    if (len > 0.5) {
      svg += `<circle class="donut-arc" cx="90" cy="90" r="${R}" fill="none" stroke="${col}"
        stroke-width="${hoveredCat === c.category ? 23 : 20}" opacity="${dim}"
        stroke-dasharray="${Math.max(0.5, len - 2).toFixed(2)} ${(C - len + 2).toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 90 90)"
        onmouseenter="setHoverCat('${c.category}')" onmouseleave="setHoverCat(null)"
        onclick="setStep(${stepMap[c.category]})" />`;
      offset += len;
    }
  });

  const active = hoveredCat ? r.categories.find(c => c.category === hoveredCat) : null;
  const centerVal = active ? `${active.annual_t_co2e.toFixed(2)} t` : `${r.total_annual_t_co2e.toFixed(2)} t`;
  const centerSub = active ? `${t(CAT_KEYS[active.category])} · ${active.share_pct.toFixed(0)}%` : `CO₂e / ${lang === "tr" ? "yıl" : "yr"}`;
  svg += `<text x="90" y="87" text-anchor="middle" font-size="20" font-weight="700" fill="var(--ink)" class="mono">${centerVal}</text>
          <text x="90" y="105" text-anchor="middle" font-size="11" font-weight="500" fill="var(--ink-3)">${centerSub}</text>`;
  $("donut-svg").innerHTML = svg;

  $("cat-legend").innerHTML = r.categories.map(c => `
    <div class="leg-row ${hoveredCat === c.category ? "hl" : ""}"
         onmouseenter="setHoverCat('${c.category}')" onmouseleave="setHoverCat(null)"
         onclick="setStep(${stepMap[c.category]})">
      <div class="leg-left"><span class="dot" style="background:${CAT_COLORS[c.category]}"></span><span>${t(CAT_KEYS[c.category])}</span></div>
      <div class="mono" style="font-size:12px;"><strong>${c.annual_t_co2e.toFixed(2)} t</strong> <span style="color:var(--ink-3)">${c.share_pct.toFixed(0)}%</span></div>
    </div>`).join("");
}

function setHoverCat(cat) {
  hoveredCat = cat;
  if (lastResult) renderDonut(lastResult);
}

function renderBenchmarks(r, wif) {
  $("bench-src").textContent = r.benchmarks.source;
  const rows = [
    { lbl: lang === "tr" ? "Sizin Profiliniz (RSS aralıklı)" : "Your Footprint (w/ RSS)", val: r.total_annual_t_co2e, col: "var(--accent)", low: r.rss_low_annual_t_co2e, high: r.rss_high_annual_t_co2e },
    ...(wif ? [{ lbl: lang === "tr" ? "What-If Simülasyonu" : "What-If Scenario", val: wif.new_annual_t_co2e, col: "var(--cyan)" }] : []),
    { lbl: lang === "tr" ? "Türkiye Kişi Başı Ort." : "Türkiye Per-Capita Avg", val: r.benchmarks.turkiye_per_capita_tco2e_year, col: "var(--amber)" },
    { lbl: lang === "tr" ? "Dünya Ortalaması" : "Global Average", val: r.benchmarks.global_per_capita_tco2e_year, col: "var(--ink-3)" },
    { lbl: "Paris 2050 Hedefi", val: r.benchmarks.paris_2050_target_tco2e_year, col: "var(--blue)" }
  ];
  const maxVal = Math.max(...rows.map(x => Math.max(x.val, x.high || 0)), 7.5);
  $("bench-list").innerHTML = rows.map(b => {
    const w = (b.val / maxVal) * 100;
    const whisker = b.low !== undefined
      ? `<div class="bench-whisker" style="left:${(b.low / maxVal * 100).toFixed(1)}%;width:${Math.max(1, (b.high - b.low) / maxVal * 100).toFixed(1)}%;" title="RSS: ${b.low.toFixed(2)} – ${b.high.toFixed(2)} t"></div>`
      : "";
    return `
      <div class="bench-row">
        <div class="bench-top">
          <span style="color:var(--ink-2);font-weight:500;">${b.lbl}</span>
          <strong class="mono">${b.val.toFixed(2)} t</strong>
        </div>
        <div class="bench-track">
          <div class="bench-fill" style="width:${w.toFixed(1)}%;background:${b.col};"></div>
          ${whisker}
        </div>
      </div>`;
  }).join("");
}

function renderQuickRecs(r) {
  $("quick-rec-list").innerHTML = r.recommendations.slice(0, 3).map(rec => {
    const on = selectedActions.includes(rec.id);
    return `
      <div class="mini-rec ${on ? "on" : ""}" onclick="toggleWhatIf('${rec.id}')">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <div class="sw"></div>
          <div style="min-width:0;">
            <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${lang === "tr" ? rec.title_tr : rec.title_en}</div>
            <div style="font-size:10.5px;color:var(--ink-3);">${rec.source}</div>
          </div>
        </div>
        <span class="mono" style="font-size:12px;font-weight:700;color:var(--accent);white-space:nowrap;">-${rec.estimated_saving_t_co2e_year.toFixed(2)}t</span>
      </div>`;
  }).join("");
}

function renderFullRecs(r, wif) {
  $("lab-base").textContent = `${r.total_annual_t_co2e.toFixed(2)} t`;
  if (wif) {
    $("lab-new").textContent = `${wif.new_annual_t_co2e.toFixed(2)} t`;
    $("wf-delta-pill").textContent = `-${wif.saved_annual_t_co2e.toFixed(2)} t (-${wif.reduction_pct.toFixed(1)}%)`;
    $("lab-note").textContent = lang === "tr"
      ? `${wif.applied_action_ids.length} aksiyon uygulandı. Yıllık ${Math.round(wif.saved_annual_kg_co2e)} kg CO₂e azaltım sağlandı.`
      : `${wif.applied_action_ids.length} actions applied, saving ${Math.round(wif.saved_annual_kg_co2e)} kg CO₂e/yr.`;
  } else {
    $("lab-new").textContent = `${r.total_annual_t_co2e.toFixed(2)} t`;
    $("wf-delta-pill").textContent = lang === "tr" ? "0.00 t tasarruf" : "0.00 t saved";
    $("lab-note").textContent = lang === "tr"
      ? "Aksiyon anahtarlarını açarak şelale grafiğinin anlık güncellenmesini izleyin."
      : "Toggle action switches to watch the waterfall chart step down live.";
  }

  $("full-rec-list").innerHTML = r.recommendations.map((rec, i) => {
    const on = selectedActions.includes(rec.id);
    const costTag = rec.cost_impact === "saves_money"
      ? `<span class="tag tag-emerald">${lang === "tr" ? "Maliyet düşürür" : "Saves money"}</span>`
      : `<span class="tag">${rec.cost_impact === "investment" ? (lang === "tr" ? "Yatırım" : "Investment") : (lang === "tr" ? "Nötr" : "Neutral")}</span>`;
    return `
      <div class="action-row ${on ? "on" : ""}" onclick="toggleWhatIf('${rec.id}')">
        <div style="display:flex;gap:12px;align-items:flex-start;">
          <div class="sw" style="margin-top:2px;"></div>
          <div>
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
              <span class="tag mono">#${i + 1}</span>
              <strong style="font-size:13.5px;">${lang === "tr" ? rec.title_tr : rec.title_en}</strong>
            </div>
            <p style="margin:4px 0 8px;font-size:12px;color:var(--ink-2);">${lang === "tr" ? rec.description_tr : rec.description_en}</p>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${costTag}
              <span class="tag">${t(CAT_KEYS[rec.category])}</span>
              <span class="tag">${rec.source}</span>
            </div>
          </div>
        </div>
        <div style="text-align:right;white-space:nowrap;">
          <div class="mono" style="font-size:14.5px;font-weight:700;color:var(--accent);">-${rec.estimated_saving_t_co2e_year.toFixed(2)} t</div>
          <div class="mono" style="font-size:11px;color:var(--ink-3);">-${rec.percent_of_total.toFixed(1)}%</div>
        </div>
      </div>`;
  }).join("");
}

/* WHAT-IF WATERFALL BRIDGE CHART (SVG) */
function renderWaterfall(r, wif) {
  const base = r.total_annual_t_co2e;
  const endVal = wif ? wif.new_annual_t_co2e : base;
  const picked = r.recommendations.filter(rec => selectedActions.includes(rec.id));
  const rawSum = picked.reduce((s, x) => s + x.estimated_saving_t_co2e_year, 0);
  const actualSaved = Math.max(0, base - endVal);
  const scale = rawSum > 0 ? actualSaved / rawSum : 1;

  const bars = [{ lbl: lang === "tr" ? "Mevcut" : "Baseline", start: 0, end: base, type: "base" }];
  let cur = base;
  picked.forEach((rec, idx) => {
    const step = rec.estimated_saving_t_co2e_year * scale;
    const next = Math.max(endVal, cur - step);
    bars.push({ lbl: `#${idx + 1} ${t(CAT_KEYS[rec.category])}`, start: next, end: cur, drop: step, type: "drop" });
    cur = next;
  });
  bars.push({ lbl: lang === "tr" ? "Yeni İz" : "New Total", start: 0, end: endVal, type: "end" });

  const W = 820, H = 220, padL = 44, padR = 24, padT = 22, padB = 34;
  const chartW = W - padL - padR, chartH = H - padT - padB;
  const yMax = Math.max(base * 1.15, 3.0);
  const yOf = (v) => padT + chartH - (v / yMax) * chartH;

  const slot = chartW / bars.length;
  const bw = Math.min(82, slot * 0.56);

  let svg = "";
  // Gridlines
  for (let i = 0; i <= 4; i++) {
    const val = (yMax / 4) * i;
    const y = yOf(val);
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3"/>
            <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="var(--ink-3)" class="mono">${val.toFixed(1)}</text>`;
  }

  // Paris 2050 dashed target line
  if (2.0 <= yMax) {
    const yp = yOf(2.0);
    svg += `<line x1="${padL}" y1="${yp}" x2="${W - padR}" y2="${yp}" stroke="var(--blue)" stroke-width="1.3" stroke-dasharray="5 4"/>
            <text x="${W - padR}" y="${yp - 5}" text-anchor="end" font-size="10.5" font-weight="600" fill="var(--blue)">Paris 2050 (2.0 t)</text>`;
  }

  bars.forEach((b, i) => {
    const x = padL + i * slot + (slot - bw) / 2;
    const yTop = yOf(b.end), yBot = yOf(b.start);
    const bh = Math.max(2, yBot - yTop);
    const fill = b.type === "base" ? "var(--ink-2)" : b.type === "drop" ? "var(--accent)" : "var(--blue)";
    svg += `<rect x="${x}" y="${yTop}" width="${bw}" height="${bh}" rx="6" fill="${fill}" opacity="${b.type === "base" ? 0.78 : 0.92}"/>`;
    const valTxt = b.type === "drop" ? `-${b.drop.toFixed(2)}t` : `${b.end.toFixed(2)}t`;
    svg += `<text x="${x + bw / 2}" y="${yTop - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="${b.type === "drop" ? "var(--accent)" : "var(--ink)"}" class="mono">${valTxt}</text>`;
    svg += `<text x="${x + bw / 2}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="500" fill="var(--ink-2)">${b.lbl}</text>`;
    if (i < bars.length - 1) {
      const nextX = padL + (i + 1) * slot + (slot - bw) / 2;
      const connY = b.type === "drop" ? yBot : yTop;
      svg += `<line x1="${x + bw}" y1="${connY}" x2="${nextX}" y2="${connY}" stroke="var(--border-strong)" stroke-dasharray="2 2"/>`;
    }
  });
  $("waterfall-svg").innerHTML = svg;
}

/* AUDIT LEDGER & SLIDE-OVER INSPECTOR DRAWER */
function renderAuditTable() {
  if (!lastResult) return;
  const filter = $("audit-cat-filter").value;
  const rows = lastResult.breakdown.filter(r => !filter || r.category === filter);
  $("audit-count").textContent = `${rows.length} ${lang === "tr" ? "kalem" : "items"}`;
  $("audit-body").innerHTML = rows.map((row, idx) => `
    <tr onclick="openAuditDrawer(${lastResult.breakdown.indexOf(row)})">
      <td>
        <div style="font-weight:600;">${lang === "tr" ? row.label_tr : row.label_en}</div>
        <div class="mono" style="font-size:10.5px;color:var(--ink-3);">${row.factor_id}</div>
      </td>
      <td class="mono" style="font-size:11px;color:var(--ink-2);">${row.formula}</td>
      <td class="mono" style="font-weight:700;">${row.annual_kg_co2e.toFixed(1)}</td>
      <td class="mono" style="white-space:nowrap;color:var(--ink-2);">${row.low_annual_kg_co2e.toFixed(0)} – ${row.high_annual_kg_co2e.toFixed(0)}</td>
      <td><span class="u-badge u-${row.uncertainty_class}">${row.uncertainty_class}</span></td>
      <td style="color:var(--ink-2);">${row.factor_source} <span class="mono">(${row.factor_year})</span></td>
    </tr>`).join("");
}

function openAuditDrawer(index) {
  const row = lastResult?.breakdown[index];
  if (!row) return;
  $("drawer-title").textContent = lang === "tr" ? row.label_tr : row.label_en;
  $("drawer-body").innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <span class="tag mono">${row.factor_id}</span>
      <span class="u-badge u-${row.uncertainty_class}">${row.uncertainty_class}</span>
      <span class="tag mono">${row.factor_year}</span>
    </div>
    <div>
      <div class="side-group-lbl" style="padding:0;">${lang === "tr" ? "Hesaplama Formülü" : "Exact Formula"}</div>
      <div class="code-block">${row.formula}</div>
    </div>
    <div class="grid-2">
      <div class="slider-box"><div class="slider-hint">${lang === "tr" ? "Yıllık Merkez" : "Annual Central"}</div><div class="mono" style="font-size:20px;font-weight:700;margin-top:4px;">${row.annual_kg_co2e.toFixed(1)} kg</div></div>
      <div class="slider-box"><div class="slider-hint">${lang === "tr" ? "Aylık Pay" : "Monthly Share"}</div><div class="mono" style="font-size:20px;font-weight:700;margin-top:4px;">${row.monthly_kg_co2e.toFixed(1)} kg</div></div>
    </div>
    <div class="slider-box">
      <div class="slider-hint">${lang === "tr" ? "Belirsizlik Aralığı (Düşük – Yüksek)" : "Uncertainty Range (Low – High)"}</div>
      <div class="mono" style="font-size:15px;font-weight:700;margin-top:4px;">${row.low_annual_kg_co2e.toFixed(1)} kg — ${row.high_annual_kg_co2e.toFixed(1)} kg CO₂e/yıl</div>
    </div>
    <div>
      <div class="side-group-lbl" style="padding:0;">${lang === "tr" ? "Resmi Kaynak & Akademik Atıf" : "Official Source & Citation"}</div>
      <p style="font-size:13px;font-weight:600;margin:6px 0 4px;">${row.factor_source}</p>
      <p style="font-size:12px;color:var(--ink-2);margin:0;">${row.factor_citation}</p>
    </div>
    ${row.notes ? `<div><div class="side-group-lbl" style="padding:0;">${lang === "tr" ? "Metodoloji Notu" : "Methodology Note"}</div><p style="font-size:12px;color:var(--ink-2);margin:6px 0 0;">${row.notes}</p></div>` : ""}
  `;
  $("drawer").classList.add("open");
  $("drawer-backdrop").classList.add("open");
}

function openFactorDrawer(fid) {
  const f = allFactors.find(x => x.id === fid);
  if (!f) return;
  $("drawer-title").textContent = lang === "tr" ? f.name_tr : f.name_en;
  $("drawer-body").innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <span class="tag mono">${f.id}</span>
      <span class="u-badge u-${f.uncertainty_class}">${f.uncertainty_class} (-${f.uncertainty_pct_low}% / +${f.uncertainty_pct_high}%)</span>
      <span class="tag mono">${f.region} · ${f.year}</span>
    </div>
    <div class="slider-box">
      <div class="slider-hint">${lang === "tr" ? "Emisyon Faktörü Değeri" : "Emission Factor Value"}</div>
      <div class="mono" style="font-size:24px;font-weight:700;margin-top:4px;color:var(--accent);">${f.value} <span style="font-size:13px;color:var(--ink-2);">${f.unit}</span></div>
    </div>
    <div>
      <div class="side-group-lbl" style="padding:0;">${lang === "tr" ? "Kaynak & Atıf" : "Source & Citation"}</div>
      <p style="font-size:13px;font-weight:600;margin:6px 0 4px;">${f.source}</p>
      <p style="font-size:12px;color:var(--ink-2);margin:0;">${f.source_citation}</p>
    </div>
    <div>
      <div class="side-group-lbl" style="padding:0;">${lang === "tr" ? "Açıklama" : "Notes"}</div>
      <p style="font-size:12px;color:var(--ink-2);margin:6px 0 0;">${f.notes}</p>
    </div>
  `;
  $("drawer").classList.add("open");
  $("drawer-backdrop").classList.add("open");
}

function closeDrawer() {
  $("drawer").classList.remove("open");
  $("drawer-backdrop").classList.remove("open");
}

/* FACTOR REGISTRY */
async function loadFactors() {
  const v = $("fx-ver").value;
  const res = await fetch(`/api/v1/factors?version=${encodeURIComponent(v)}`);
  const data = await res.json();
  allFactors = data.factors || [];
  renderFactors();
}
function renderFactors() {
  const cat = $("fx-cat").value;
  const q = ($("fx-q").value || "").toLowerCase().trim();
  const rows = allFactors.filter(f =>
    (!cat || f.category === cat) &&
    (!q || f.id.includes(q) || f.name_tr.toLowerCase().includes(q) || f.name_en.toLowerCase().includes(q) || f.source.toLowerCase().includes(q))
  );
  $("fx-body").innerHTML = rows.map(f => `
    <tr onclick="openFactorDrawer('${f.id}')">
      <td><div style="font-weight:600;">${lang === "tr" ? f.name_tr : f.name_en}</div><div class="mono" style="font-size:10.5px;color:var(--ink-3);">${f.id}</div></td>
      <td class="mono" style="white-space:nowrap;"><strong>${f.value}</strong> <span style="color:var(--ink-3)">${f.unit}</span></td>
      <td><span class="u-badge u-${f.uncertainty_class}">${f.uncertainty_class} (-${f.uncertainty_pct_low}%/+${f.uncertainty_pct_high}%)</span></td>
      <td class="mono">${f.year}</td>
      <td style="color:var(--ink-2);">${f.source}</td>
    </tr>`).join("");
}

/* BENCHMARK MATRIX & KVKK */
function renderBenchmarkMatrix() {
  $("bench-matrix-body").innerHTML = BENCHMARK_MATRIX.map(b => `
    <tr onclick="loadPersona('${b.key}', true)">
      <td style="font-weight:600;">${b.name}</td>
      <td class="mono" style="font-weight:700;color:var(--accent);">${b.ours.toFixed(2)} t</td>
      <td class="mono" style="color:var(--ink-2);">${b.rss} t</td>
      <td class="mono">${b.cfl.toFixed(2)} t</td>
      <td class="mono">${b.wwf.toFixed(2)} t</td>
      <td class="mono">${b.epa.toFixed(2)} t</td>
    </tr>`).join("");
}

async function exportCsv() {
  if (!lastPayload) return;
  const res = await fetch("/api/v1/exports/csv", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ calculation: lastPayload, language: lang })
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "karbon-ayak-izi-raporu.csv"; a.click();
  URL.revokeObjectURL(url);
  showToast(lang === "tr" ? "CSV raporu indirildi." : "CSV report downloaded.");
}

async function exportPdf() {
  if (!lastPayload) return;
  try {
    const res = await fetch("/api/v1/exports/pdf", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ calculation: lastPayload, language: lang })
    });
    if (!res.ok) throw new Error("PDF unavailable");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "karbon-ayak-izi-raporu.pdf"; a.click();
    URL.revokeObjectURL(url);
    showToast(lang === "tr" ? "PDF raporu indirildi." : "PDF report downloaded.");
  } catch {
    window.print();
  }
}

async function estimateRoute(lat1, lon1, lat2, lon2, label) {
  const statusEl = $("route-status");
  if (statusEl) statusEl.textContent = `${label} hesaplanıyor...`;
  try {
    const res = await fetch("/api/v1/route-distance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origin_lat: lat1, origin_lon: lon1, dest_lat: lat2, dest_lon: lon2 })
    });
    const data = await res.json();
    const oneWayKm = Number(data.distance_km || 0);
    const monthlyKm = Math.round(oneWayKm * 2 * 22);
    if (state.fuel === "none") setFuel("petrol");
    setVal("car_km_per_month", monthlyKm);
    if (statusEl) {
      statusEl.textContent = `${label}: tek yön ${oneWayKm.toFixed(1)} km (${data.provider}) → aylık ${monthlyKm} km otomobil mesafesi uygulandı.`;
    }
    showToast(`${label}: ${monthlyKm} km/ay`);
  } catch {
    if (statusEl) statusEl.textContent = "Rota servisine ulaşılamadı; mesafeyi manuel girebilirsiniz.";
  }
}

/* REAL FASTAPI AUTH & DATABASE HISTORY */
function authHeaders() {
  return authToken ? { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` } : { "Content-Type": "application/json" };
}

function setAuthMode(mode) {
  authMode = mode;
  const isReg = mode === "register";
  $("auth-name").classList.toggle("hidden", !isReg);
  $("auth-kvkk-wrap").classList.toggle("hidden", !isReg);
  $("auth-submit-btn").textContent = isReg ? "Hesap Oluştur" : "Giriş Yap";
  $("auth-tab-login").style.background = isReg ? "var(--bg-surface)" : "var(--bg-active)";
  $("auth-tab-login").style.color = isReg ? "var(--ink-2)" : "var(--fg-active)";
  $("auth-tab-reg").style.background = isReg ? "var(--bg-active)" : "var(--bg-surface)";
  $("auth-tab-reg").style.color = isReg ? "var(--fg-active)" : "var(--ink-2)";
  $("auth-err").textContent = "";
}

async function demoLogin() {
  $("auth-email").value = "demo@aydin.edu.tr";
  $("auth-pass").value = "DemoKarbon2026!";
  setAuthMode("login");
  await submitAuth();
}

let modalTab = "login";
let serverEmailProvider = "in_app_preview";

async function syncServerHealth() {
  try {
    const res = await fetch("/api/v1/health");
    if (!res.ok) return;
    const h = await res.json();
    serverEmailProvider = h.email_provider || "in_app_preview";
    if (serverEmailProvider !== "in_app_preview") {
      localStorage.removeItem("karbontr_preview_code");
    }
    syncAuthUi();
  } catch {
    // ignore offline health check errors
  }
}

async function refreshSessionUser() {
  if (!authToken) return;
  try {
    const res = await fetch("/api/v1/auth/me", { headers: authHeaders() });
    if (res.status === 401) {
      logoutUser();
      return;
    }
    if (res.ok) {
      authUser = await res.json();
      localStorage.setItem("karbontr_user", JSON.stringify(authUser));
      if (authUser.email_verified) {
        localStorage.removeItem("karbontr_preview_code");
      }
      syncAuthUi();
    }
  } catch {
    // ignore transient network errors
  }
}

function openAuthView() {
  if (authToken && authUser && authUser.email_verified) {
    switchView("privacy");
    return;
  }
  $("auth-modal-backdrop")?.classList.add("open");
  if (authToken && authUser && !authUser.email_verified) {
    showModalVerifyPane();
  } else {
    setModalTab("register");
  }
}

function closeAuthModal() {
  $("auth-modal-backdrop")?.classList.remove("open");
  $("m-err").textContent = "";
}

function setModalTab(tab) {
  modalTab = tab;
  $("m-err").textContent = "";
  ["login", "register", "forgot"].forEach(k => {
    $(`m-tab-${k}`)?.classList.toggle("active", k === tab);
  });
  $("m-pane-auth").classList.toggle("hidden", tab === "forgot");
  $("m-pane-verify").classList.add("hidden");
  $("m-pane-forgot").classList.toggle("hidden", tab !== "forgot");
  const isReg = tab === "register";
  $("m-name").classList.toggle("hidden", !isReg);
  $("m-kvkk-wrap").classList.toggle("hidden", !isReg);
  $("m-submit-btn").textContent = isReg ? "Kayıt Ol ve Doğrulama Kodu Gönder" : "Giriş Yap";
}

function showModalVerifyPane(deliveryMsg, errorMsg = "") {
  $("m-pane-auth").classList.add("hidden");
  $("m-pane-forgot").classList.add("hidden");
  $("m-pane-verify").classList.remove("hidden");
  $("m-err").textContent = errorMsg || "";
  const prevCode = serverEmailProvider === "in_app_preview"
    ? localStorage.getItem("karbontr_preview_code")
    : null;
  const emailLabel = authUser?.email || "e-posta";
  $("m-verify-msg").textContent = deliveryMsg || (prevCode
    ? `Doğrulama kodu (yerel geliştirme önizleme kodu: ${prevCode}):`
    : `${emailLabel} gelen kutunuza gönderilen 6 haneli doğrulama kodunu girin (gelmediyse Spam/Tanıtımlar klasörünü kontrol edip "Tekrar Gönder"e basın):`);
  setTimeout(() => $("m-otp")?.focus(), 80);
}

async function demoLoginFromModal() {
  $("m-email").value = "demo@aydin.edu.tr";
  $("m-pass").value = "DemoKarbon2026!";
  setModalTab("login");
  await submitModalAuth();
}

async function submitModalAuth() {
  $("m-err").textContent = "";
  const email = ($("m-email").value || "").trim();
  const password = $("m-pass").value || "";
  if (!email || !password) { $("m-err").textContent = "E-posta ve parola gerekli."; return; }
  const isReg = modalTab === "register";
  if (isReg && !$("m-kvkk").checked) { $("m-err").textContent = "Kayıt için KVKK onay kutusunu işaretlemelisiniz."; return; }
  const endpoint = isReg ? "/api/v1/auth/register" : "/api/v1/auth/login";
  const body = isReg
    ? { email, password, display_name: $("m-name").value || "", preferred_language: lang, kvkk_accepted: true }
    : { email, password };
  try {
    const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) { $("m-err").textContent = data.detail || "İşlem başarısız"; return; }
    authToken = data.access_token;
    authUser = data.user;
    localStorage.setItem("karbontr_jwt", authToken);
    localStorage.setItem("karbontr_user", JSON.stringify(authUser));
    if (data.preview_verification_code) {
      localStorage.setItem("karbontr_preview_code", data.preview_verification_code);
    } else {
      localStorage.removeItem("karbontr_preview_code");
    }
    syncAuthUi();
    await loadDbHistory();
    if (isReg && !authUser.email_verified) {
      if (data.verification_delivery === "delivery_failed") {
        showModalVerifyPane(
          `${authUser.email} adresine doğrulama e-postası iletilemedi. Lütfen aşağıdaki hata mesajını kontrol edin veya doğru e-posta adresiyle tekrar deneyin:`,
          data.verification_error || "E-posta sağlayıcısı gönderimi reddetti."
        );
        showToast("E-posta gönderilemedi — hata detayını inceleyin.");
      } else if (data.verification_delivery && data.verification_delivery !== "in_app_preview") {
        showModalVerifyPane(
          `6 haneli doğrulama kodu ${authUser.email} gelen kutunuza gönderildi (${data.verification_delivery}). Spam/Tanıtımlar klasörünü de kontrol edin:`
        );
        showToast("Doğrulama e-postası gönderildi!");
      } else {
        showModalVerifyPane(`Hesabınız oluşturuldu! 6 haneli doğrulama kodunuz: ${data.preview_verification_code}`);
        showToast("Hesap oluşturuldu — doğrulama bekleniyor.");
      }
    } else {
      closeAuthModal();
      showToast(`${authUser.display_name || authUser.email} oturumu açıldı.`);
    }
  } catch {
    $("m-err").textContent = "Sunucuya bağlanılamadı.";
  }
}

async function submitModalVerify() {
  const code = ($("m-otp").value || "").trim();
  if (!code || !authToken) return;
  $("m-err").textContent = "";
  const res = await fetch("/api/v1/auth/verify-email", {
    method: "POST", headers: authHeaders(), body: JSON.stringify({ code })
  });
  const data = await res.json();
  if (!res.ok) { $("m-err").textContent = data.detail || "Kod hatalı."; return; }
  authUser = data;
  localStorage.setItem("karbontr_user", JSON.stringify(authUser));
  localStorage.removeItem("karbontr_preview_code");
  syncAuthUi();
  closeAuthModal();
  showToast("E-posta adresiniz başarıyla doğrulandı!");
}

async function resendVerifyCode(inModal = false) {
  if (!authToken) return;
  $("m-err").textContent = "";
  const res = await fetch("/api/v1/auth/resend-verification", { method: "POST", headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) { showToast(data.detail || "Kod gönderilemedi."); return; }
  if (data.preview_verification_code) {
    localStorage.setItem("karbontr_preview_code", data.preview_verification_code);
  } else {
    localStorage.removeItem("karbontr_preview_code");
  }
  syncAuthUi();
  if (inModal) {
    if (data.delivery === "delivery_failed") {
      showModalVerifyPane(
        `${authUser.email} adresine e-posta iletilemedi:`,
        data.error || "E-posta sağlayıcısı gönderimi reddetti."
      );
      showToast("E-posta gönderilemedi.");
      return;
    }
    const msg = data.delivery && data.delivery !== "in_app_preview"
      ? `Yeni 6 haneli kod ${authUser.email} gelen kutunuza gönderildi (${data.delivery}). Spam/Tanıtımlar klasörünü de kontrol edin:`
      : `Yeni 6 haneli doğrulama kodunuz: ${data.preview_verification_code}`;
    showModalVerifyPane(msg);
  }
  showToast(data.delivery === "delivery_failed" ? "E-posta gönderilemedi." : "Yeni 6 haneli doğrulama kodu gönderildi.");
}

async function sendResetCode() {
  $("m-err").textContent = "";
  const email = ($("m-fp-email").value || "").trim();
  if (!email) { $("m-err").textContent = "E-posta adresinizi girin."; return; }
  const res = await fetch("/api/v1/auth/forgot-password", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email })
  });
  const data = await res.json();
  if (data.delivery === "delivery_failed") {
    $("m-err").textContent = data.error || "Parola sıfırlama e-postası gönderilemedi.";
    return;
  }
  $("m-fp-step2").classList.remove("hidden");
  $("m-fp-hint").textContent = data.preview_reset_code
    ? `Sıfırlama kodunuz (önizleme): ${data.preview_reset_code}`
    : "E-posta gelen kutunuza 6 haneli parola sıfırlama kodu gönderildi (15 dk geçerli).";
}

async function confirmPasswordReset() {
  $("m-err").textContent = "";
  const email = ($("m-fp-email").value || "").trim();
  const code = ($("m-fp-code").value || "").trim();
  const new_password = $("m-fp-newpass").value || "";
  const res = await fetch("/api/v1/auth/reset-password", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code, new_password })
  });
  const data = await res.json();
  if (!res.ok) { $("m-err").textContent = data.detail || "Sıfırlama başarısız."; return; }
  showToast("Parolanız güncellendi! Yeni parolanızla giriş yapabilirsiniz.");
  $("m-email").value = email;
  setModalTab("login");
}

async function submitAuth() {
  $("auth-err").textContent = "";
  const email = ($("auth-email").value || "").trim();
  const password = $("auth-pass").value || "";
  if (!email || !password) { $("auth-err").textContent = "E-posta ve parola gerekli."; return; }
  const endpoint = authMode === "register" ? "/api/v1/auth/register" : "/api/v1/auth/login";
  const body = authMode === "register"
    ? { email, password, display_name: $("auth-name").value || "", preferred_language: lang, kvkk_accepted: $("auth-kvkk").checked }
    : { email, password };
  try {
    const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) { $("auth-err").textContent = data.detail || "Giriş başarısız"; return; }
    authToken = data.access_token;
    authUser = data.user;
    localStorage.setItem("karbontr_jwt", authToken);
    localStorage.setItem("karbontr_user", JSON.stringify(authUser));
    if (data.preview_verification_code) {
      localStorage.setItem("karbontr_preview_code", data.preview_verification_code);
    } else {
      localStorage.removeItem("karbontr_preview_code");
    }
    syncAuthUi();
    await loadDbHistory();
    showToast(`${authUser.display_name || authUser.email} oturumu açıldı.`);
  } catch {
    $("auth-err").textContent = "Sunucuya bağlanılamadı.";
  }
}

async function submitEmailVerify() {
  const code = ($("verify-code-input").value || "").trim();
  if (!code || !authToken) return;
  const res = await fetch("/api/v1/auth/verify-email", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ code })
  });
  const data = await res.json();
  if (!res.ok) { showToast(data.detail || "Kod hatalı."); return; }
  authUser = data;
  localStorage.setItem("karbontr_user", JSON.stringify(authUser));
  localStorage.removeItem("karbontr_preview_code");
  syncAuthUi();
  showToast("E-posta adresiniz doğrulandı!");
}

async function resendEmailVerify() {
  if (!authToken) return;
  const res = await fetch("/api/v1/auth/resend-verification", {
    method: "POST",
    headers: authHeaders()
  });
  const data = await res.json();
  if (!res.ok) { showToast(data.detail || "Gönderilemedi."); return; }
  if (data.preview_verification_code) {
    localStorage.setItem("karbontr_preview_code", data.preview_verification_code);
  } else {
    localStorage.removeItem("karbontr_preview_code");
  }
  syncAuthUi();
  if (data.delivery === "delivery_failed") {
    const hint = $("verify-hint");
    if (hint) hint.textContent = `E-posta gönderilemedi: ${data.error || "Sağlayıcı hatası"}`;
    showToast("E-posta gönderilemedi — hata detayına bakın.");
    return;
  }
  showToast(
    data.delivery && data.delivery !== "in_app_preview"
      ? `Yeni doğrulama kodu ${authUser?.email || "e-postanıza"} gönderildi (${data.delivery}).`
      : "Yeni doğrulama kodu oluşturuldu."
  );
}

function logoutUser() {
  authToken = null;
  authUser = null;
  dbHistory = [];
  localStorage.removeItem("karbontr_jwt");
  localStorage.removeItem("karbontr_user");
  localStorage.removeItem("karbontr_preview_code");
  closeAuthModal();
  syncAuthUi();
  renderHistory();
  showToast(lang === "tr" ? "Hesaptan çıkış yapıldı (Anonim Mod)." : "Signed out (Anonymous Mode).");
}

function syncAuthUi() {
  const signedIn = Boolean(authToken && authUser);
  $("auth-panel")?.classList.toggle("hidden", signedIn);
  $("user-bar")?.classList.toggle("hidden", !signedIn);
  $("top-logout-btn")?.classList.toggle("hidden", !signedIn);
  $("kvkk-logout-btn")?.classList.toggle("hidden", !signedIn);
  const topLbl = $("top-auth-lbl");
  if (topLbl) {
    topLbl.textContent = signedIn && authUser
      ? (authUser.display_name || authUser.email.split("@")[0])
      : (lang === "tr" ? "Giriş / Kayıt" : "Sign In / Up");
  }
  const verifyBar = $("verify-bar");
  if (signedIn && authUser) {
    $("user-bar-name").textContent = authUser.display_name || authUser.email;
    $("user-bar-email").textContent = `${authUser.email} · JWT Active (DB Persisted)`;
    const badge = $("user-verified-badge");
    if (badge) {
      badge.textContent = authUser.email_verified ? "E-posta Doğrulandı" : "Doğrulama Bekliyor";
    }
    const needsVerify = !authUser.email_verified;
    verifyBar?.classList.toggle("hidden", !needsVerify);
    if (needsVerify) {
      const prevCode = serverEmailProvider === "in_app_preview"
        ? localStorage.getItem("karbontr_preview_code")
        : null;
      const hint = $("verify-hint");
      if (hint) {
        hint.textContent = prevCode
          ? `Doğrulama kodu (yerel önizleme): ${prevCode}`
          : `${authUser.email} gelen kutunuza gönderilen 6 haneli doğrulama kodunu girin.`;
      }
    }
  } else {
    verifyBar?.classList.add("hidden");
  }
}

async function loadDbHistory() {
  if (!authToken) { dbHistory = []; renderHistory(); return; }
  try {
    const res = await fetch("/api/v1/calculations", { headers: authHeaders() });
    if (res.status === 401) { logoutUser(); return; }
    dbHistory = await res.json();
    renderHistory();
  } catch {
    renderHistory();
  }
}

async function saveSnapshot() {
  if (!lastResult || !lastPayload) return;
  if (authToken) {
    const res = await fetch("/api/v1/calculations", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        label: `KarbonTR ${new Date().toLocaleDateString()} (${lastResult.registry_version})`,
        calculation: lastPayload
      })
    });
    if (res.ok) {
      await loadDbHistory();
      showToast(lang === "tr" ? "Veritabanına kaydedildi." : "Saved to database.");
      return;
    }
  }
  const list = JSON.parse(localStorage.getItem("karbontr_history") || "[]");
  list.unshift({
    saved_at: new Date().toISOString(),
    version: lastResult.registry_version,
    total_t: lastResult.total_annual_t_co2e,
    range: `${lastResult.rss_low_annual_t_co2e.toFixed(2)}–${lastResult.rss_high_annual_t_co2e.toFixed(2)} t`,
    input: lastPayload
  });
  localStorage.setItem("karbontr_history", JSON.stringify(list));
  renderHistory();
  showToast(lang === "tr" ? "Yerel tarayıcı geçmişine kaydedildi." : "Saved to browser history.");
}

async function deleteDbRecord(id) {
  if (!authToken) return;
  await fetch(`/api/v1/calculations/${id}`, { method: "DELETE", headers: authHeaders() });
  await loadDbHistory();
  showToast("Kayıt silindi.");
}

function renderHistoryTrend(records) {
  const wrap = $("history-trend-wrap");
  if (!wrap) return;
  if (!records || records.length < 2) { wrap.classList.add("hidden"); return; }
  wrap.classList.remove("hidden");
  const ordered = [...records].reverse();
  const vals = ordered.map(r => Number(r.total_annual_t_co2e));
  const maxV = Math.max(...vals, 6.6) * 1.08;
  const W = 720, H = 128, padL = 38, padR = 26, padT = 18, padB = 26;
  const cw = W - padL - padR, ch = H - padT - padB;
  const xOf = (i) => padL + (i / Math.max(1, ordered.length - 1)) * cw;
  const yOf = (v) => padT + ch - (v / maxV) * ch;
  const pts = ordered.map((r, i) => ({ x: xOf(i), y: yOf(r.total_annual_t_co2e), v: r.total_annual_t_co2e, lbl: (r.label || "").slice(0, 16) }));
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1].x.toFixed(1)},${padT + ch} L${pts[0].x.toFixed(1)},${padT + ch} Z`;
  $("history-trend-svg").innerHTML = `
    <defs><linearGradient id="trGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.0"/>
    </linearGradient></defs>
    <line x1="${padL}" y1="${yOf(2.0)}" x2="${W - padR}" y2="${yOf(2.0)}" stroke="var(--blue)" stroke-dasharray="4 4"/>
    <text x="${W - padR}" y="${yOf(2.0) - 4}" text-anchor="end" font-size="10" fill="var(--blue)">Paris 2.0t</text>
    <path d="${area}" fill="url(#trGrad)"/>
    <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/>
    ${pts.map(p => `
      <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="2.2"/>
      <text x="${p.x}" y="${p.y - 8}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)" class="mono">${p.v.toFixed(2)}t</text>
      <text x="${p.x}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--ink-3)">${p.lbl}</text>
    `).join("")}`;
}

function renderHistory() {
  const el = $("history-list");
  if (!el) return;
  syncAuthUi();
  if (authToken && dbHistory.length) {
    renderHistoryTrend(dbHistory);
    el.innerHTML = dbHistory.map(item => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--border);">
        <div>
          <strong style="font-size:13px;">${item.label}</strong>
          <div class="mono" style="font-size:11px;color:var(--ink-3);">${new Date(item.created_at).toLocaleString()} · ${item.registry_version}</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="mono" style="text-align:right;">
            <strong style="color:var(--accent);">${item.total_annual_t_co2e.toFixed(2)} t CO₂e</strong>
            <div style="font-size:10.5px;color:var(--ink-3);">${item.rss_low_annual_t_co2e.toFixed(2)}–${item.rss_high_annual_t_co2e.toFixed(2)} t</div>
          </div>
          <button class="icon-btn" style="height:28px;color:var(--rose);" onclick="deleteDbRecord(${item.id})">Sil</button>
        </div>
      </div>`).join("");
    return;
  }
  $("history-trend-wrap")?.classList.add("hidden");
  const list = JSON.parse(localStorage.getItem("karbontr_history") || "[]");
  if (!list.length) {
    el.innerHTML = `<p style="font-size:12.5px;color:var(--ink-3);margin:0;">${t("noHist")}</p>`;
    return;
  }
  el.innerHTML = list.map(item => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
      <div><strong style="font-size:13px;">${new Date(item.saved_at).toLocaleString()}</strong> · <span class="mono" style="font-size:11px;color:var(--ink-3);">${item.version}</span></div>
      <div class="mono"><strong style="color:var(--accent);">${item.total_t.toFixed(2)} t CO₂e</strong> <span style="color:var(--ink-3);font-size:11.5px;">(${item.range})</span></div>
    </div>`).join("");
}

async function exportKvkkData() {
  let data;
  if (authToken) {
    const res = await fetch("/api/v1/privacy/export", { headers: authHeaders() });
    data = await res.json();
  } else {
    data = {
      exported_at: new Date().toISOString(),
      legal_basis: "KVKK Law No. 6698 Art. 11 (Anonymous Browser Mode)",
      saved_calculations: JSON.parse(localStorage.getItem("karbontr_history") || "[]")
    };
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "kvkk-personal-data-export.json"; a.click();
  URL.revokeObjectURL(url);
  showToast("KVKK Madde 11 JSON verisi indirildi.");
}

async function deleteKvkkData() {
  if (authToken) {
    if (!window.confirm("Veritabanındaki hesabınız ve tüm geçmiş kayıtlarınız kalıcı olarak silinecek. Onaylıyor musunuz?")) return;
    await fetch("/api/v1/privacy/account", { method: "DELETE", headers: authHeaders() });
    logoutUser();
    showToast("Hesabınız ve veritabanı kayıtlarınız kalıcı olarak silindi.");
    return;
  }
  localStorage.removeItem("karbontr_history");
  renderHistory();
  showToast(lang === "tr" ? "Tüm yerel kayıtlar silindi." : "All local data erased.");
}

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2400);
}

/* ACADEMIC JURY DECK & LIVE ABLATION */
async function renderAcademicView() {
  const stackBadge = $("acad-stack-badge");
  if (stackBadge) {
    const mailLbl = serverEmailProvider === "gmail_relay"
      ? "Universal Gmail Relay"
      : serverEmailProvider === "resend" ? "Resend API" : serverEmailProvider;
    stackBadge.textContent = `Render Cloud · PostgreSQL · ${mailLbl}`;
  }
  if (lastResult) {
    const r = lastResult;
    const rssSpan = (r.rss_high_annual_t_co2e - r.rss_low_annual_t_co2e) / 2;
    const linLow = r.linear_low_annual_t_co2e ?? r.rss_low_annual_t_co2e;
    const linHigh = r.linear_high_annual_t_co2e ?? r.rss_high_annual_t_co2e;
    const linSpan = (linHigh - linLow) / 2;
    const reductionPct = linSpan > 0 ? ((1 - rssSpan / linSpan) * 100) : 0;
    const uncEl = $("acad-unc-live");
    if (uncEl) {
      uncEl.innerHTML = `
        <div class="ablation-row">
          <div style="display:flex;justify-content:space-between;font-size:12px;">
            <strong>RSS Güven Bandı (Gerçekçi)</strong>
            <span class="mono" style="color:var(--accent);font-weight:700;">${r.rss_low_annual_t_co2e.toFixed(2)} – ${r.rss_high_annual_t_co2e.toFixed(2)} t (±${rssSpan.toFixed(2)} t)</span>
          </div>
          <div style="font-size:11.5px;color:var(--ink-3);">Bağımsız emisyon kalemlerinin karekök toplamı — aşırı iyimser veya kötümser şişmeyi engeller.</div>
        </div>
        <div class="ablation-row">
          <div style="display:flex;justify-content:space-between;font-size:12px;">
            <strong>Doğrusal Sınır (En Kötü Durum)</strong>
            <span class="mono" style="color:var(--amber);font-weight:700;">${linLow.toFixed(2)} – ${linHigh.toFixed(2)} t (±${linSpan.toFixed(2)} t)</span>
          </div>
          <div style="font-size:11.5px;color:var(--ink-3);">RSS yöntemi, doğrusal üst sınıra göre belirsizlik bandını bu profilde <strong>%${reductionPct.toFixed(1)} daha hassas</strong> daraltır.</div>
        </div>
      `;
    }
  }
  if (!lastPayload) return;
  try {
    const res = await fetch("/api/v1/calculate/ablation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lastPayload)
    });
    if (!res.ok) return;
    const data = await res.json();
    const scenarios = data.scenarios || [];
    const maxElec = Math.max(...scenarios.map(s => s.electricity_kg), 1);
    const euRow = scenarios.find(s => s.mode === "eu_reference");
    if ($("ablation-err-pill") && euRow) {
      $("ablation-err-pill").textContent = `${euRow.delta_electricity_pct.toFixed(1)}% elektrik sapması`;
    }
    const colors = {
      consumption_lv: "var(--accent)",
      consumption_mv: "var(--blue)",
      production: "var(--cyan)",
      eu_reference: "var(--rose)"
    };
    $("ablation-bars").innerHTML = scenarios.map(s => {
      const pct = Math.max(4, (s.electricity_kg / maxElec) * 100);
      const lbl = lang === "tr" ? s.label_tr : s.label_en;
      const deltaTag = s.mode === "consumption_lv"
        ? `<span class="tag tag-emerald mono">Referans (TR)</span>`
        : `<span class="mono" style="font-size:11px;color:${s.mode === "eu_reference" ? "var(--rose)" : "var(--ink-2)"};">${s.delta_total_kg.toFixed(0)} kg (${s.delta_electricity_pct.toFixed(1)}%)</span>`;
      return `
        <div class="ablation-row">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <strong style="font-size:12.5px;">${lbl}</strong>
              <span class="mono" style="font-size:11px;color:var(--ink-3);margin-left:6px;">${s.grid_factor_kg_per_kwh} kg/kWh</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              ${deltaTag}
              <strong class="mono" style="font-size:12.5px;">${s.electricity_kg.toFixed(0)} kg/yıl</strong>
            </div>
          </div>
          <div class="ablation-bar-track">
            <div class="ablation-bar-fill" style="width:${pct.toFixed(1)}%;background:${colors[s.mode] || "var(--accent)"};"></div>
          </div>
        </div>
      `;
    }).join("");
  } catch {
    // ignore transient errors
  }
}

/* COMMAND PALETTE (Ctrl+K) */
let cmdIndex = 0;
let cmdFiltered = [];

function getCmdActions() {
  const actions = [
    { group: "Görünümler", title: "Genel Bakış & Canlı Stüdyo", sub: "Ana hesaplama paneli", kbd: "1", run: () => switchView("overview") },
    { group: "Görünümler", title: "What-If Azaltım Simülatörü", sub: "Waterfall şelale grafiği", kbd: "2", run: () => switchView("whatif") },
    { group: "Görünümler", title: "Şeffaf Hesaplama Dökümü", sub: "Kalem bazlı formül ve kaynaklar", kbd: "3", run: () => switchView("audit") },
    { group: "Görünümler", title: "Türkiye Faktör Defteri (40 Faktör)", sub: "EVÇED, IPCC, DESNZ kayıt defteri", kbd: "4", run: () => switchView("registry") },
    { group: "Görünümler", title: "Kıyaslama Matrisi & KVKK Merkezi", sub: "5 persona, geçmiş ve gizlilik", kbd: "5", run: () => switchView("privacy") },
    { group: "Görünümler", title: "Tez & Akademik Metodoloji Sunumu", sub: "Canlı EVÇED ablasyonu, RSS & C1–C5", kbd: "6", run: () => switchView("academic") },
    { group: "Türkiye Personaları", title: "İstanbul Öğrenci Profili", sub: "Toplu taşıma ağırlıklı · 3.54 t", kbd: "İS", run: () => loadPersona("student", true) },
    { group: "Türkiye Personaları", title: "Ankara Aile Profili", sub: "Otomobil + Doğalgaz · 4.89 t", kbd: "AN", run: () => loadPersona("ankara", true) },
    { group: "Türkiye Personaları", title: "İzmir Sık Uçan Profesyonel", sub: "Yüksek havacılık & dizel · 12.22 t", kbd: "İZ", run: () => loadPersona("izmir", true) },
    { group: "Türkiye Personaları", title: "Düşük Karbon Kentli", sub: "Yeşil tarife + vejetaryen · 2.44 t", kbd: "EK", run: () => loadPersona("eco", true) },
    { group: "Türkiye Personaları", title: "Anadolu Aile (LPG + Kömür)", sub: "Tüplü LPG + konut kömürü · 5.79 t", kbd: "AD", run: () => loadPersona("anatolia", true) },
    { group: "Hızlı İşlemler", title: "Türkçe PDF Raporu İndir", sub: "ReportLab Unicode PDF çıktısı", kbd: "PDF", run: () => exportPdf() },
    { group: "Hızlı İşlemler", title: "CSV Veri Tablosu İndir", sub: "Excel uyumlu döküm", kbd: "CSV", run: () => exportCsv() },
    { group: "Hızlı İşlemler", title: "Tema Değiştir (Açık / Obsidian Koyu)", sub: "Anlık görünüm geçişi", kbd: "TEMA", run: () => toggleTheme() },
    { group: "Hızlı İşlemler", title: "Dil Değiştir (TR / EN)", sub: "İki dilli arayüz", kbd: "DİL", run: () => toggleLang() },
    { group: "Hızlı İşlemler", title: "Hesap / Giriş & Kayıt Penceresi", sub: "E-posta doğrulama ve bulut geçmişi", kbd: "AUTH", run: () => openAuthView() },
  ];
  if (allFactors.length) {
    allFactors.slice(0, 40).forEach(f => {
      actions.push({
        group: "Faktör Defteri",
        title: lang === "tr" ? f.name_tr : f.name_en,
        sub: `${f.value} ${f.unit} · ${f.source}`,
        kbd: "EF",
        run: () => { switchView("registry"); openFactorDrawer(f.id); }
      });
    });
  }
  return actions;
}

function openCmdPalette() {
  if (!allFactors.length) loadFactors();
  const bd = $("cmd-backdrop");
  if (!bd) return;
  bd.classList.add("open");
  const inp = $("cmd-input");
  if (inp) { inp.value = ""; setTimeout(() => inp.focus(), 40); }
  cmdIndex = 0;
  renderCmdPalette();
}

function closeCmdPalette() {
  $("cmd-backdrop")?.classList.remove("open");
}

function renderCmdPalette() {
  const q = ($("cmd-input")?.value || "").toLowerCase().trim();
  const all = getCmdActions();
  cmdFiltered = q
    ? all.filter(a => `${a.title} ${a.sub} ${a.group}`.toLowerCase().includes(q)).slice(0, 14)
    : all.slice(0, 12);
  if (cmdIndex >= cmdFiltered.length) cmdIndex = 0;
  let lastGroup = "";
  const html = cmdFiltered.map((a, idx) => {
    const grp = a.group !== lastGroup ? `<div class="cmd-group">${a.group}</div>` : "";
    lastGroup = a.group;
    return `${grp}<button type="button" class="cmd-item ${idx === cmdIndex ? "selected" : ""}" onclick="runCmdAt(${idx})">
      <div>
        <div style="font-weight:600;">${a.title}</div>
        <div class="cmd-item-sub">${a.sub}</div>
      </div>
      <span class="kbd">${a.kbd}</span>
    </button>`;
  }).join("");
  $("cmd-list").innerHTML = html || `<div style="padding:18px;text-align:center;color:var(--ink-3);font-size:12.5px;">Eşleşen komut bulunamadı.</div>`;
}

function runCmdAt(idx) {
  const item = cmdFiltered[idx];
  closeCmdPalette();
  if (item && typeof item.run === "function") item.run();
}

/* KEYBOARD SHORTCUTS (Ctrl+K palette, 1-6 views, Esc closes drawer/modal/palette) */
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    const isOpen = $("cmd-backdrop")?.classList.contains("open");
    if (isOpen) closeCmdPalette(); else openCmdPalette();
    return;
  }
  const cmdOpen = $("cmd-backdrop")?.classList.contains("open");
  if (cmdOpen) {
    if (e.key === "Escape") { closeCmdPalette(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); cmdIndex = (cmdIndex + 1) % Math.max(1, cmdFiltered.length); renderCmdPalette(); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); cmdIndex = (cmdIndex - 1 + Math.max(1, cmdFiltered.length)) % Math.max(1, cmdFiltered.length); renderCmdPalette(); return; }
    if (e.key === "Enter") { e.preventDefault(); runCmdAt(cmdIndex); return; }
    return;
  }
  if (e.key === "Escape") { closeDrawer(); closeAuthModal(); return; }
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  const views = ["overview", "whatif", "audit", "registry", "privacy", "academic"];
  const idx = Number(e.key) - 1;
  if (idx >= 0 && idx < views.length) switchView(views[idx]);
});

window.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  applyI18n();
  paintAllRanges();
  syncAuthUi();
  syncServerHealth();
  if (authToken) {
    refreshSessionUser();
    loadDbHistory();
  }
  runCalculation();
});
