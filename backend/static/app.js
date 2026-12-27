/* KarbonTR — Interactive Emission Analysis Studio Logic */

const I18N = {
  tr: {
    brandTag: "Emisyon Stüdyosu", sideWorkspace: "Hesapla & Azalt",
    navOverview: "Hesapla", navWhatIf: "Azaltım Simülatörü", navAudit: "Detaylı Döküm",
    navRegistry: "Faktör Defteri", navPrivacy: "Geçmiş & KVKK", navAcademic: "Bilim & Metodoloji", navAbout: "Site Hakkında", navKarbonAi: "KarbonAI & 3D", navLocation: "Canlı Konum & Hava", cmdSearch: "Hızlı ara...",
    acadTitle: "Türkiye'ye Özgü Yaşam Tarzı Emisyonları İçin Kişisel Karbon Ayak İzi Hesaplama Sistemi",
    eqTreesLbl: "Dengelemek için yıllık yetişkin ağaç", eqIceLbl: "Yıllık Arktik buz kaybı eşdeğeri", eqKmLbl: "Benzinli otomobil sürüş eşdeğeri",
    coachTitle: "AKILLI İKLİM KOÇU", mapTitle: "İnteraktif Türkiye Bölgesel İklim & Tüketim Haritası",
    susTitle: "Canlı Kullanıcı Çalışması: SUS Kullanılabilirlik & C4 Öneri Faydası Anketi",
    susSub: "Proposal C4 (≥%70 fayda) ve C6 (SUS ≥ 68, n ≥ 15) kriterleri için %100 anonim Brooke (1996) anketi — doğrudan bulut PostgreSQL'e kaydedilir ve CSV olarak dışa aktarılır.",
    liveLabel: "CANLI MODEL", themeDark: "Koyu Mod", themeLight: "Açık Mod",
    btnSaveShort: "Kaydet", btnLogout: "Çıkış Yap", btnCopy: "Paylaş", anonBadge: "Anonim Mod · KVKK 6698",
    pStudent: "İstanbul Öğrenci", pAnkara: "Ankara Aile", pIzmir: "İzmir Sık Uçan", pEco: "Düşük Karbon", pAnatolia: "Anadolu (LPG+Kömür)",
    kpiAnnual: "Yıllık Toplam Ayak İzi", kpiMonthly: "Aylık Ortalama & Mevsimsellik", kpiSeasonNote: "Oca–Ara tahmini mevsimsel eğri",
    kpiUnc: "Hata Payı Aralığı (RSS)", kpiUncNote: "Bilimsel güven aralığı (IPCC RSS)",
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
    noHist: "Henüz kaydedilmiş anlık görüntü yok. Üst bardaki Kaydet düğmesiyle kaydedebilirsiniz.",
    stripMsg: "Türkiye şebekesine özel karbon ayak izini hesapla, ilçe hava kalitesini izle ve azaltım planını indir",
    stripCta: "Azaltım Planı →",
    navOverviewShort: "Hesapla", navWhatIfShort: "Azaltım", navLocationShort: "Konum",
    navAuditShort: "Döküm", navRegistryShort: "Faktörler", navPrivacyShort: "Geçmiş",
    navAcademicShort: "Bilim", navAboutShort: "Hakkında", navManualShort: "Kılavuz",
    cmdSearchShort: "Ara", navAdminShort: "Yönetim",
    heroEyebrow: "EVÇED v2024.1 · CANLI KARBON PROFİLİ", heroUnit: "t CO₂e / yıl",
    routeLbl: "OSRM Rota Mesafesi Hesaplayıcı (Gidiş-Dönüş × 22 Gün)",
    routeHint: "Türkiye içi bir işe/okula gidiş rotası girerek aylık km'yi otomatik hesaplayın.",
    heroBtnPlan: "Azaltım Planı →", heroBtnPdf: "PDF Rapor", heroBtnPassport: "Pasaport PNG",
    limeKicker: "Hızlı Azaltım Potansiyeli", limeSub: "İlk 3 yüksek etkili hamleyle yıllık düşüş", limeCta: "Simülatörü Aç →",
    eqLocCta: "İlçe Hava Kalitesi →", personaLbl: "Hazır Profil:", howToUse: "Nasıl Kullanılır?",
    billEyebrow: "HIZLI FATURA DÖNÜŞTÜRÜCÜ · EPDK & BOTAŞ",
    billTitle: "Aylık TL Faturanı Gir, Karbon Karşılığını Anında Hesaplayıcıya Aktar",
    billElecLbl: "Elektrik Faturası (TL/ay)", billGasLbl: "Doğalgaz Ort. (TL/ay)", billFuelLbl: "Akaryakıt Harcaması (TL/ay)",
    billApplyBtn: "Hesaplayıcıya Uygula →",
    cmpEyebrow: "81 İL KIYASLAMA STÜDYOSU",
    cmpTitle: "İki İl Yan Yana İklim, Hava Kalitesi & Çatı GES Karşılaştırması"
  },
  en: {
    brandTag: "Emissions Studio", sideWorkspace: "Workspace",
    navOverview: "Overview", navWhatIf: "What-If Lab", navAudit: "Audit Ledger",
    navRegistry: "Factor Registry", navPrivacy: "Benchmark & KVKK", navAcademic: "Science & Methods", navAbout: "About Site", navKarbonAi: "KarbonAI & 3D", navLocation: "Live Location & Air", cmdSearch: "Quick search...",
    acadTitle: "Personal Carbon Footprint Calculation System for Türkiye-Specific Lifestyle Emissions",
    eqTreesLbl: "Mature trees needed per year to offset", eqIceLbl: "Annual Arctic sea-ice loss equivalent", eqKmLbl: "Petrol passenger car distance equivalent",
    coachTitle: "SMART CLIMATE COACH", mapTitle: "Interactive Türkiye Regional Climate & Energy Map",
    susTitle: "Live User Study: SUS Usability & C4 Recommendation Usefulness Survey",
    susSub: "100% anonymous Brooke (1996) SUS survey for Proposal C4 (≥70% usefulness) & C6 (SUS ≥ 68, n ≥ 15) — stored in Cloud PostgreSQL with 1-click CSV export.",
    liveLabel: "LIVE MODEL", themeDark: "Dark Mode", themeLight: "Light Mode",
    btnSaveShort: "Save", btnLogout: "Sign Out", btnCopy: "Share", anonBadge: "Anonymous · KVKK 6698",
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
    noHist: "No saved snapshots yet. Use the Save button in the top bar to record one.",
    stripMsg: "Calculate your Türkiye-calibrated carbon footprint, track district air quality & download your mitigation plan",
    stripCta: "Mitigation Plan →",
    navOverviewShort: "Calculate", navWhatIfShort: "Mitigate", navLocationShort: "Location",
    navAuditShort: "Audit", navRegistryShort: "Factors", navPrivacyShort: "History",
    navAcademicShort: "Science", navAboutShort: "About", navManualShort: "Guide",
    cmdSearchShort: "Search", navAdminShort: "Admin",
    heroEyebrow: "EVÇED v2024.1 · LIVE CARBON PROFILE", heroUnit: "t CO₂e / yr",
    routeLbl: "OSRM Commute Distance Calculator (Round-Trip × 22 Days)",
    routeHint: "Enter a Türkiye commute origin and destination to auto-fill monthly km.",
    heroBtnPlan: "Mitigation Plan →", heroBtnPdf: "PDF Report", heroBtnPassport: "Passport PNG",
    limeKicker: "Quick Reduction Potential", limeSub: "Annual drop from top 3 high-impact actions", limeCta: "Open Simulator →",
    eqLocCta: "District Air Quality →", personaLbl: "Preset:", howToUse: "How It Works?",
    billEyebrow: "INSTANT BILL CONVERTER · EPDK & BOTAŞ",
    billTitle: "Enter Your Monthly TL Bills & Apply Carbon Equivalents to Calculator",
    billElecLbl: "Electricity Bill (TL/mo)", billGasLbl: "Natural Gas Avg (TL/mo)", billFuelLbl: "Fuel Spend (TL/mo)",
    billApplyBtn: "Apply to Calculator →",
    cmpEyebrow: "81-PROVINCE COMPARISON STUDIO",
    cmpTitle: "Two-City Side-by-Side Climate, Air Quality & Rooftop Solar Comparison"
  }
};

const CAT_COLORS = {
  transport: "#1f8a5b",
  electricity: "#2f6fd6",
  heating: "#c97a1e",
  diet: "#217a8a",
  waste: "#7c5cc4"
};
const CAT_KEYS = { transport: "catTransport", electricity: "catElec", heating: "catHeat", diet: "catDiet", waste: "catWaste" };
const VIEW_KEYS = { overview: "navOverview", whatif: "navWhatIf", audit: "navAudit", registry: "navRegistry", privacy: "navPrivacy", academic: "navAcademic", about: "navAbout", karbonai: "navKarbonAi", location: "navLocation" };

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
let theme = localStorage.getItem("karbontr_theme_v2") || "light";
let activeTrCity = "ankara";
let trajMode = "2050";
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
function escHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* THEME & I18N (GPU VIEW-TRANSITIONS CIRCULAR WIPE — 60 FPS ZERO-FREEZE) */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("karbontr_theme_v2", theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#07080B" : "#FFFFFF");
  $("icon-moon")?.classList.toggle("hidden", theme === "dark");
  $("icon-sun")?.classList.toggle("hidden", theme !== "dark");
  if ($("theme-lbl")) $("theme-lbl").textContent = theme === "dark" ? t("themeLight") : t("themeDark");
  if (lastResult && currentView === "whatif") renderWaterfall(lastResult, lastWhatIf);
}
/* ========== STUDIO-MASTERED WEB AUDIO SOUND ENGINE (STEREO HALL REVERB + COMPRESSOR, 0 KB) ========== */
let uiSoundEnabled = localStorage.getItem("karbontr_sound_v1") !== "0";
let _audioCtx = null;
let _audioBus = null;

function getAudioEngine() {
  if (!uiSoundEnabled) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!_audioCtx) {
    _audioCtx = new Ctx();
    // Master dynamics compressor prevents clipping and adds cinema warmth
    const comp = _audioCtx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, _audioCtx.currentTime);
    comp.knee.setValueAtTime(18, _audioCtx.currentTime);
    comp.ratio.setValueAtTime(6, _audioCtx.currentTime);
    comp.attack.setValueAtTime(0.005, _audioCtx.currentTime);
    comp.release.setValueAtTime(0.18, _audioCtx.currentTime);

    const master = _audioCtx.createGain();
    master.gain.setValueAtTime(0.85, _audioCtx.currentTime);
    comp.connect(master);
    master.connect(_audioCtx.destination);

    // Algorithmic stereo studio hall impulse response (1.55s lush tail)
    const sr = _audioCtx.sampleRate;
    const len = Math.floor(sr * 1.55);
    const ir = _audioCtx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.75);
        data[i] = (Math.random() * 2 - 1) * env * 0.42;
      }
    }
    const reverb = _audioCtx.createConvolver();
    reverb.buffer = ir;
    const wet = _audioCtx.createGain();
    wet.gain.setValueAtTime(0.36, _audioCtx.currentTime);
    const dry = _audioCtx.createGain();
    dry.gain.setValueAtTime(0.88, _audioCtx.currentTime);
    reverb.connect(wet);
    wet.connect(comp);
    dry.connect(comp);

    _audioBus = { ctx: _audioCtx, dry, reverb };
  }
  if (_audioCtx.state === "suspended") _audioCtx.resume().catch(() => {});
  return _audioBus;
}

function playNetflixIntroSound() {
  try {
    const eng = getAudioEngine();
    if (!eng) return;
    const { ctx, dry, reverb } = eng;
    const now = ctx.currentTime + 0.01;

    // Cinematic dual-layer sub + body drum hit with micro transient
    const cinemaImpact = (t, f0, fEnd, dur, vol, transient) => {
      const sub = ctx.createOscillator();
      const body = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      sub.type = "sine";
      body.type = "triangle";
      sub.frequency.setValueAtTime(f0, t);
      sub.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
      body.frequency.setValueAtTime(f0 * 2.0, t);
      body.frequency.exponentialRampToValueAtTime(fEnd * 1.98, t + dur);

      flt.type = "lowpass";
      flt.frequency.setValueAtTime(620, t);
      flt.frequency.exponentialRampToValueAtTime(115, t + dur);

      g.gain.setValueAtTime(0.0005, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur);

      sub.connect(flt); body.connect(flt); flt.connect(g);
      g.connect(dry); g.connect(reverb);
      sub.start(t); body.start(t);
      sub.stop(t + dur + 0.05); body.stop(t + dur + 0.05);

      if (transient) {
        const click = ctx.createOscillator();
        const cg = ctx.createGain();
        click.type = "sine";
        click.frequency.setValueAtTime(transient, t);
        click.frequency.exponentialRampToValueAtTime(120, t + 0.025);
        cg.gain.setValueAtTime(0.18 * vol, t);
        cg.gain.exponentialRampToValueAtTime(0.0005, t + 0.028);
        click.connect(cg); cg.connect(dry);
        click.start(t); click.stop(t + 0.032);
      }
    };

    // Signature "Ta - Dum" dual sub-impact
    cinemaImpact(now, 82, 62, 0.24, 0.56, 780);          // "Ta"
    cinemaImpact(now + 0.21, 65.4, 41.2, 1.35, 0.78, 520); // "Dum" (deep E1 resonance)

    // Wide stereo cinema brass/strings Maj9 chord bloom (C2, G2, C3, D3, E3, G3, B3, D4)
    const notes = [65.41, 98.0, 130.81, 146.83, 164.81, 196.0, 246.94, 293.66];
    notes.forEach((freq, idx) => {
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const g = ctx.createGain();

      o1.type = idx < 3 ? "sawtooth" : "triangle";
      o2.type = "sine";
      o1.frequency.setValueAtTime(freq, now + 0.21);
      o2.frequency.setValueAtTime(freq * 1.0025, now + 0.21);
      o1.detune.setValueAtTime((idx - 3.5) * 3.2, now + 0.21);

      flt.type = "lowpass";
      flt.Q.setValueAtTime(1.4, now + 0.21);
      flt.frequency.setValueAtTime(260, now + 0.21);
      flt.frequency.exponentialRampToValueAtTime(2200, now + 0.72);
      flt.frequency.exponentialRampToValueAtTime(380, now + 2.25);

      const peak = 0.095 / (1 + idx * 0.14);
      g.gain.setValueAtTime(0.0005, now + 0.21);
      g.gain.linearRampToValueAtTime(peak, now + 0.58);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 2.35);

      o1.connect(flt); o2.connect(flt); flt.connect(g);
      if (pan) {
        pan.pan.setValueAtTime(((idx % 2 === 0 ? -1 : 1) * (0.18 + idx * 0.07)), now + 0.21);
        g.connect(pan); pan.connect(dry); pan.connect(reverb);
      } else {
        g.connect(dry); g.connect(reverb);
      }
      o1.start(now + 0.21); o2.start(now + 0.21);
      o1.stop(now + 2.4); o2.stop(now + 2.4);
    });
  } catch {
    // ignore browser autoplay policy
  }
}
window.playNetflixIntroSound = playNetflixIntroSound;

function playLoginOpenChime() {
  try {
    const eng = getAudioEngine();
    if (!eng) return;
    const { ctx, dry, reverb } = eng;
    const now = ctx.currentTime + 0.01;
    // Velvet studio Rhodes Maj9 arpeggio
    [261.63, 392.0, 493.88, 587.33].forEach((freq, i) => {
      const t = now + i * 0.062;
      const o = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(freq, t);
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(1800, t);
      flt.frequency.exponentialRampToValueAtTime(520, t + 0.65);
      g.gain.setValueAtTime(0.0005, t);
      g.gain.linearRampToValueAtTime(0.052, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.72);
      o.connect(flt); flt.connect(g);
      g.connect(dry); g.connect(reverb);
      o.start(t); o.stop(t + 0.76);
    });
  } catch {}
}

function playThemeWhoosh(toDark) {
  try {
    const eng = getAudioEngine();
    if (!eng) return;
    const { ctx, dry, reverb } = eng;
    const now = ctx.currentTime + 0.005;
    // Crisp tactile hardware switch + warm harmonic bell
    const tick = ctx.createOscillator();
    const tg = ctx.createGain();
    tick.type = "sine";
    tick.frequency.setValueAtTime(toDark ? 520 : 390, now);
    tick.frequency.exponentialRampToValueAtTime(toDark ? 260 : 680, now + 0.14);
    tg.gain.setValueAtTime(0.0005, now);
    tg.gain.linearRampToValueAtTime(0.045, now + 0.012);
    tg.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);
    tick.connect(tg); tg.connect(dry); tg.connect(reverb);
    tick.start(now); tick.stop(now + 0.2);

    const bell = ctx.createOscillator();
    const bg = ctx.createGain();
    bell.type = "triangle";
    bell.frequency.setValueAtTime(toDark ? 329.63 : 523.25, now + 0.03);
    bg.gain.setValueAtTime(0.0005, now + 0.03);
    bg.gain.linearRampToValueAtTime(0.032, now + 0.055);
    bg.gain.exponentialRampToValueAtTime(0.0005, now + 0.36);
    bell.connect(bg); bg.connect(reverb);
    bell.start(now + 0.03); bell.stop(now + 0.38);
  } catch {}
}

function syncSoundBtnUi() {
  $("icon-sound-on")?.classList.toggle("hidden", !uiSoundEnabled);
  $("icon-sound-off")?.classList.toggle("hidden", uiSoundEnabled);
  const btn = $("sound-toggle-btn");
  if (btn) btn.title = uiSoundEnabled ? "Sinematik Ses Efektleri: Açık (Kapat)" : "Sinematik Ses Efektleri: Kapalı (Aç)";
}

function toggleUiSound() {
  uiSoundEnabled = !uiSoundEnabled;
  localStorage.setItem("karbontr_sound_v1", uiSoundEnabled ? "1" : "0");
  syncSoundBtnUi();
  if (uiSoundEnabled) playLoginOpenChime();
  showToast(uiSoundEnabled ? "Sinematik ses efektleri açıldı." : "Ses efektleri kapatıldı.");
}

/* ========== LIVE ANIMATED LOGIN AURORA CANVAS (0% CPU WHEN CLOSED) ========== */
let authAuroraRaf = null;
function startAuthAuroraCanvas() {
  const c = $("auth-aurora-canvas");
  if (!c) return;
  stopAuthAuroraCanvas();
  const ctx = c.getContext("2d");
  const pts = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    vx: ((i % 2 === 0 ? 1 : -1) * (0.0005 + (i % 5) * 0.00018)),
    vy: ((i % 3 === 0 ? 1 : -1) * (0.0004 + (i % 4) * 0.00015)),
    r: 1.5 + (i % 3) * 0.9
  }));
  let t = 0;
  function tick() {
    authAuroraRaf = requestAnimationFrame(tick);
    const w = c.clientWidth || 320;
    const h = c.clientHeight || 520;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    t += 0.016;
    ctx.clearRect(0, 0, w, h);

    // Subtle architectural charcoal glow (zero neon AI aurora)
    const g1 = ctx.createRadialGradient(
      w * (0.28 + Math.sin(t * 0.45) * 0.14), h * (0.22 + Math.cos(t * 0.35) * 0.10), 10,
      w * 0.32, h * 0.25, w * 0.9
    );
    g1.addColorStop(0, "rgba(255, 255, 255, 0.06)");
    g1.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(
      w * (0.76 + Math.cos(t * 0.4) * 0.12), h * (0.8 + Math.sin(t * 0.32) * 0.10), 10,
      w * 0.72, h * 0.78, w * 0.78
    );
    g2.addColorStop(0, "rgba(52, 179, 126, 0.09)");
    g2.addColorStop(1, "rgba(52, 179, 126, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Update & draw precision geometric constellation
    for (const p of pts) {
      p.x = (p.x + p.vx * 0.7 + 1) % 1;
      p.y = (p.y + p.vy * 0.7 + 1) % 1;
    }
    ctx.strokeStyle = "rgba(244, 244, 245, 0.09)";
    ctx.lineWidth = 0.75;
    for (let i = 0; i < pts.length; i++) {
      const ax = pts[i].x * w, ay = pts[i].y * h;
      for (let j = i + 1; j < pts.length; j++) {
        const bx = pts[j].x * w, by = pts[j].y * h;
        const d = Math.hypot(ax - bx, ay - by);
        if (d < 86) {
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.arc(ax, ay, pts[i].r * 0.85, 0, Math.PI * 2);
      ctx.fillStyle = i % 5 === 0 ? "rgba(52, 179, 126, 0.65)" : "rgba(244, 244, 245, 0.34)";
      ctx.fill();
    }
  }
  tick();
}

function stopAuthAuroraCanvas() {
  if (authAuroraRaf) {
    cancelAnimationFrame(authAuroraRaf);
    authAuroraRaf = null;
  }
}

let _themeAnimTimer = null;
function toggleTheme(ev) {
  const nextTheme = theme === "light" ? "dark" : "light";
  const root = document.documentElement;
  const tBtn = $("theme-btn");
  const btnRect = tBtn ? tBtn.getBoundingClientRect() : null;
  let x = window.innerWidth - 90;
  let y = 48;
  if (ev && typeof ev.clientX === "number" && (ev.clientX > 0 || ev.clientY > 0)) {
    x = ev.clientX;
    y = ev.clientY;
  } else if (btnRect && btnRect.width > 0) {
    x = btnRect.left + btnRect.width / 2;
    y = btnRect.top + btnRect.height / 2;
  }
  playThemeWhoosh(nextTheme === "dark");

  // ReconLab Zero-Freeze 120FPS Pure-GPU Theme Morph + Burst Veil
  root.style.setProperty("--theme-x", `${Math.round(x)}px`);
  root.style.setProperty("--theme-y", `${Math.round(y)}px`);
  const veil = document.createElement("div");
  veil.className = "theme-burst-veil";
  document.body.appendChild(veil);
  root.classList.add("theme-morph");

  if (tBtn) {
    tBtn.classList.remove("theme-spinning");
    void tBtn.offsetWidth;
    tBtn.classList.add("theme-spinning");
  }

  requestAnimationFrame(() => {
    theme = nextTheme;
    applyTheme();
  });

  clearTimeout(_themeAnimTimer);
  _themeAnimTimer = setTimeout(() => {
    root.classList.remove("theme-morph");
    tBtn?.classList.remove("theme-spinning");
  }, 420);
  setTimeout(() => veil.remove(), 680);
}

function applyI18n() {
  document.documentElement.lang = lang;
  if ($("lang-btn")) $("lang-btn").textContent = lang === "tr" ? "EN" : "TR";
  document.querySelectorAll("[data-lang-btn]").forEach(btn => {
    btn.classList.toggle("is-active", btn.getAttribute("data-lang-btn") === lang);
  });
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (I18N[lang] && I18N[lang][k]) el.textContent = I18N[lang][k];
  });
  if ($("crumb-title")) $("crumb-title").textContent = t(VIEW_KEYS[currentView]);
  if ($("theme-lbl")) $("theme-lbl").textContent = theme === "dark" ? t("themeLight") : t("themeDark");
  if (lastResult) renderAll(lastResult, lastWhatIf);
  if (allFactors.length) renderFactors();
  renderHistory();
  requestAnimationFrame(() => {
    updateNavSpringPill();
    updateWbSpringPill();
  });
}
function setLang(code) {
  const next = code === "en" ? "en" : "tr";
  if (lang === next) return;
  lang = next;
  applyI18n();
  updateQuickBillPreview();
}
function toggleLang() {
  lang = lang === "tr" ? "en" : "tr";
  applyI18n();
  updateQuickBillPreview();
}

function dismissTopStrip() {
  const st = $("top-strip");
  if (st) st.classList.add("hidden");
  try { sessionStorage.setItem("karbontr_strip_closed", "1"); } catch {}
}

function updateNavSpringPill() {
  const nav = $("main-nav-pill");
  const pill = $("nav-spring-pill");
  if (!nav || !pill) return;
  const active = nav.querySelector(".nav-item.active");
  if (!active || nav.offsetWidth === 0 || active.offsetWidth === 0) return;
  pill.style.width = `${active.offsetWidth}px`;
  pill.style.transform = `translate3d(${active.offsetLeft}px, 0, 0)`;
}

/* NAVIGATION, MULTI-PAGE URL ROUTING (MIDDLE-CLICK / NEW TAB / BACK-FORWARD) & COLLAPSIBLE RAIL */
const VIEW_ROUTES = {
  overview: "/",
  whatif: "/what-if",
  audit: "/hesaplama-dokumu",
  registry: "/faktor-defteri",
  privacy: "/kiyaslama-kvkk",
  academic: "/tez-metodoloji",
  about: "/hakkinda",
  karbonai: "/karbon-ai",
  location: "/canli-konum"
};
const ROUTE_TO_VIEW = Object.fromEntries(Object.entries(VIEW_ROUTES).map(([k, p]) => [p, k]));

function resolveViewFromPath(pathname) {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";
  return ROUTE_TO_VIEW[clean] || "overview";
}

function handleNavLink(event, view) {
  // Allow native browser new-tab behavior for middle-click, Ctrl/Cmd/Shift/Alt-click
  if (event && (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
    persistStudioState();
    return true;
  }
  if (event) event.preventDefault();
  switchView(view, true);
  return false;
}

function persistStudioState() {
  try {
    localStorage.setItem("karbontr_active_city_v1", activeTrCity || "ankara");
    localStorage.setItem("karbontr_studio_payload_v1", JSON.stringify(buildPayload()));
  } catch {
    // ignore storage quota errors
  }
}

function restoreStudioStateIfAny() {
  try {
    const savedCity = localStorage.getItem("karbontr_active_city_v1");
    if (savedCity) activeTrCity = savedCity;
    const raw = localStorage.getItem("karbontr_studio_payload_v1");
    if (!raw) return;
    const p = JSON.parse(raw);
    if (p?.transport) {
      if (p.transport.car_fuel_type) {
        state.fuel = p.transport.car_fuel_type;
        document.querySelectorAll("#fuel-choices .opt-card").forEach(b => b.classList.toggle("active", b.dataset.val === state.fuel));
      }
      ["car_km_per_month", "car_occupancy", "motorcycle_km_per_month", "bus_km_per_month",
        "minibus_dolmus_km_per_month", "metro_tram_km_per_month", "rail_yht_km_per_month",
        "intercity_coach_km_per_month", "ferry_km_per_month", "flight_domestic_km_per_year",
        "flight_short_haul_km_per_year", "flight_long_haul_km_per_year"].forEach(f => {
        if ($(f) && typeof p.transport[f] === "number") {
          $(f).value = p.transport[f];
          if ($(`r_${f}`)) $(`r_${f}`).value = Math.min(Number($(`r_${f}`).max), p.transport[f]);
        }
      });
    }
    if (p?.electricity) {
      if (typeof p.electricity.household_size === "number") syncHouseholds(p.electricity.household_size, true);
      if (p.electricity.grid_accounting_mode) {
        state.gridMode = p.electricity.grid_accounting_mode;
        document.querySelectorAll("#grid-choices .opt-card").forEach(b => b.classList.toggle("active", b.dataset.grid === state.gridMode));
      }
      if (p.electricity.input_mode === "bill_try" || p.electricity.input_mode === "kwh") {
        state.elecMode = p.electricity.input_mode;
        $("seg-elec-kwh")?.classList.toggle("active", state.elecMode === "kwh");
        $("seg-elec-bill")?.classList.toggle("active", state.elecMode === "bill_try");
        $("box-elec-kwh")?.classList.toggle("hidden", state.elecMode !== "kwh");
        $("box-elec-bill")?.classList.toggle("hidden", state.elecMode !== "bill_try");
      }
      ["monthly_kwh", "monthly_bill_try", "renewable_share_pct"].forEach(f => {
        if ($(f) && typeof p.electricity[f] === "number") {
          $(f).value = p.electricity[f];
          if ($(`r_${f}`)) $(`r_${f}`).value = Math.min(Number($(`r_${f}`).max), p.electricity[f]);
        }
      });
    }
    if (p?.heating) {
      if (p.heating.natural_gas_input_mode === "bill_try" || p.heating.natural_gas_input_mode === "m3") {
        state.ngMode = p.heating.natural_gas_input_mode;
        $("seg-ng-m3")?.classList.toggle("active", state.ngMode === "m3");
        $("seg-ng-bill")?.classList.toggle("active", state.ngMode === "bill_try");
        $("box-ng-m3")?.classList.toggle("hidden", state.ngMode !== "m3");
        $("box-ng-bill")?.classList.toggle("hidden", state.ngMode !== "bill_try");
      }
      ["natural_gas_m3_per_month", "natural_gas_bill_try_per_month", "lpg_kg_per_month",
        "coal_kg_per_month", "wood_kg_per_month", "fuel_oil_liters_per_month"].forEach(f => {
        if ($(f) && typeof p.heating[f] === "number") {
          $(f).value = p.heating[f];
          if ($(`r_${f}`)) $(`r_${f}`).value = Math.min(Number($(`r_${f}`).max), p.heating[f]);
        }
      });
    }
    if (p?.diet) {
      if (p.diet.mode === "servings" || p.diet.mode === "profile") {
        state.dietMode = p.diet.mode;
        $("seg-diet-prof")?.classList.toggle("active", state.dietMode === "profile");
        $("seg-diet-srv")?.classList.toggle("active", state.dietMode === "servings");
        $("box-diet-profile")?.classList.toggle("hidden", state.dietMode !== "profile");
        $("box-diet-servings")?.classList.toggle("hidden", state.dietMode !== "servings");
      }
      if (p.diet.diet_profile) {
        state.dietProfile = p.diet.diet_profile;
        document.querySelectorAll("#box-diet-profile .opt-card").forEach(b => b.classList.toggle("active", b.dataset.diet === state.dietProfile));
      }
      ["beef_lamb_servings_per_week", "poultry_servings_per_week", "fish_servings_per_week",
        "dairy_servings_per_week", "eggs_servings_per_week"].forEach(f => {
        if ($(f) && typeof p.diet[f] === "number") {
          $(f).value = p.diet[f];
          if ($(`r_${f}`)) $(`r_${f}`).value = Math.min(Number($(`r_${f}`).max), p.diet[f]);
        }
      });
    }
    if (p?.waste) {
      ["weekly_waste_kg_household", "recycling_rate_pct", "compost_rate_pct"].forEach(f => {
        if ($(f) && typeof p.waste[f] === "number") {
          $(f).value = p.waste[f];
          if ($(`r_${f}`)) $(`r_${f}`).value = Math.min(Number($(`r_${f}`).max), p.waste[f]);
        }
      });
    }
  } catch {
    // ignore malformed storage
  }
}

function toggleSidebar(force) {
  const drawer = $("mobile-drawer");
  if (!drawer) return;
  const open = typeof force === "boolean" ? force : !drawer.classList.contains("open");
  drawer.classList.toggle("open", open);
  document.body.classList.toggle("modal-open", open);
  document.body.classList.toggle("mobile-drawer-open", open);
}
function toggleSidebarCollapse(forceState) {
  // On mobile/tablet drawer mode, tapping the sidebar chevron closes the drawer instead of collapsing the rail
  if (window.innerWidth <= 860) {
    toggleSidebar(false);
    return;
  }
  const collapsed = typeof forceState === "boolean"
    ? forceState
    : !document.body.classList.contains("sidebar-collapsed");
  document.body.classList.toggle("sidebar-collapsed", collapsed);
  try { localStorage.setItem("karbontr_rail_collapsed", collapsed ? "1" : "0"); } catch {}
}
window.addEventListener("resize", () => {
  if (window.innerWidth <= 860) {
    document.body.classList.remove("sidebar-collapsed");
  } else {
    document.body.classList.remove("mobile-drawer-open");
    $("mobile-side-backdrop")?.classList.remove("open");
    $("sidebar")?.classList.remove("open");
  }
});
function jumpToLiveMap() {
  switchView("overview", true);
  setLiveHubTab("map");
  setTimeout(() => document.querySelector(".tr-map-wrap")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
}
function scrollToCalculator() {
  if (currentView !== "overview") switchView("overview", true);
  setTimeout(() => $("calculator-studio")?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
}
function setLiveHubTab(tab) {
  ["map", "national", "all"].forEach(k => $(`hub-tab-${k}`)?.classList.toggle("active", k === tab));
  $("live-hub-map-pane")?.classList.toggle("hidden", tab === "national");
  const natEl = $("national-data-card");
  if (natEl) {
    const allowed = siteConfigState?.flags?.national_data_center !== false;
    natEl.classList.toggle("hidden", !allowed || tab === "map");
  }
}
function switchView(v, updateUrl = true) {
  const target = VIEW_KEYS[v] ? v : "overview";
  currentView = target;
  $("mobile-drawer")?.classList.remove("open");
  document.body.classList.remove("modal-open", "mobile-drawer-open");
  Object.keys(VIEW_KEYS).forEach(k => {
    $(`view-${k}`)?.classList.toggle("hidden", k !== target);
    document.querySelectorAll(`.side-item[data-view="${k}"]`).forEach(el => {
      el.classList.toggle("active", k === target);
    });
  });
  // Hide floating KarbonAI FAB on /karbon-ai since full KarbonAI Studio is already open
  $("ai-fab")?.classList.toggle("hidden", target === "karbonai");
  if (target === "karbonai") toggleAiPanel(false);
  requestAnimationFrame(() => {
    updateNavSpringPill();
    if (target === "overview") updateWbSpringPill();
    triggerViewCascade(`view-${target}`);
    setTimeout(() => {
      updateNavSpringPill();
      if (target === "overview") updateWbSpringPill();
    }, 120);
  });
  const viewTitle = t(VIEW_KEYS[target]);
  if ($("crumb-title")) $("crumb-title").textContent = viewTitle;
  document.title = target === "overview"
    ? "KarbonTR — Türkiye İklim Zekâsı & Karbon Ayak İzi Stüdyosu"
    : `${viewTitle} — KarbonTR`;
  if (updateUrl && window.history && VIEW_ROUTES[target]) {
    const nextPath = VIEW_ROUTES[target];
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ view: target }, "", nextPath);
    }
  }
  window.scrollTo({ top: 0, behavior: "instant" });
  if (target === "registry") {
    if (!allFactors.length) loadFactors();
    else populateFactorQuickCalc();
  }
  if (target === "privacy") { renderBenchmarkMatrix(); renderHistory(); }
  if (target === "whatif" && lastResult) { renderWaterfall(lastResult, lastWhatIf); loadMultiScenarios(); }
  if (target === "audit" && lastResult) renderAuditTable();
  if (target === "academic") renderAcademicView();
  if (target === "about") renderAboutView();
  if (target === "karbonai") {
    window.Studio3D?.init();
    if (lastResult) window.Studio3D?.syncFromResult(lastResult);
    syncAiAuthGate(Boolean(authToken));
    if (!aiHistory.length && !$("ai-studio-msgs")?.children.length) renderAiWelcome();
  }
  if (target === "location") {
    window.LocationStudio?.init();
  }
}

window.addEventListener("popstate", () => {
  switchView(resolveViewFromPath(window.location.pathname), false);
});

const STEP_META = [
  { nameTr: "1. Ulaşım", nameEn: "1. Transport", hintTr: "Aracını, toplu taşımayı ve yıllık uçuşlarını ayarla." },
  { nameTr: "2. Elektrik", nameEn: "2. Electricity", hintTr: "Aylık elektrik kWh (veya TL faturanı) ve hane sayısını gir." },
  { nameTr: "3. Isınma", nameEn: "3. Heating", hintTr: "Doğalgaz, LPG tüp veya kömür tüketimini belirt." },
  { nameTr: "4. Beslenme", nameEn: "4. Diet", hintTr: "Sana en yakın beslenme düzenini tek tıkla seç." },
  { nameTr: "5. Atık", nameEn: "5. Waste", hintTr: "Haftalık ev atığı ve geri dönüşüm oranını seç — son adım!" }
];

function updateWbSpringPill() {
  const bar = $("workbench-tabs");
  const pill = $("wb-spring-pill");
  if (!bar || !pill) return;
  const active = bar.querySelector(".wb-tab.active");
  if (!active || bar.offsetWidth === 0 || active.offsetWidth === 0) return;
  pill.style.width = `${active.offsetWidth}px`;
  pill.style.height = `${active.offsetHeight}px`;
  pill.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
}

function setStep(idx) {
  currentStep = Math.max(0, Math.min(4, Number(idx) || 0));
  for (let i = 0; i < 5; i++) {
    const pane = $(`step-${i}`);
    const isAct = i === currentStep;
    if (pane) {
      pane.classList.toggle("hidden", !isAct);
      if (isAct) {
        pane.classList.remove("wb-step-enter");
        void pane.offsetWidth;
        pane.classList.add("wb-step-enter");
      }
    }
    $(`wt-${i}`)?.classList.toggle("active", isAct);
  }
  requestAnimationFrame(updateWbSpringPill);
  const m = STEP_META[currentStep];
  if ($("wb-step-badge")) $("wb-step-badge").textContent = `Adım ${currentStep + 1} / 5 · ${lang === "tr" ? m.nameTr : m.nameEn}`;
  if ($("wb-step-hint")) $("wb-step-hint").textContent = m.hintTr;
  if ($("wb-progress-fill")) $("wb-progress-fill").style.width = `${(currentStep + 1) * 20}%`;
  if ($("wb-step-counter")) $("wb-step-counter").textContent = `${currentStep + 1} / 5`;
  const prevBtn = $("wb-prev-btn");
  if (prevBtn) {
    prevBtn.disabled = currentStep === 0;
    prevBtn.style.opacity = currentStep === 0 ? "0.42" : "1";
  }
  const nextBtn = $("wb-next-btn");
  if (nextBtn) {
    nextBtn.textContent = currentStep < 4
      ? `Sonraki: ${STEP_META[currentStep + 1].nameTr} →`
      : "Tamamla & Azaltım Planı Yap →";
  }
}

function prevCalcStep() {
  if (currentStep > 0) setStep(currentStep - 1);
}

function nextCalcStep() {
  if (currentStep < 4) {
    setStep(currentStep + 1);
    $("calculator-studio")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    switchView("whatif", true);
    showToast("Harika! Şimdi ayak izini nasıl düşürebileceğini simüle edebilirsin.");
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
  persistStudioState();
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
  const start = displayedTotal, t0 = performance.now(), dur = 280;
  function step(now) {
    const p = Math.min(1, (now - t0) / dur);
    const v = start + (target - start) * (1 - Math.pow(1 - p, 3));
    const txt = v.toFixed(2);
    $("kpi-total").textContent = txt;
    $("mini-total").textContent = txt;
    if ($("hero-total")) $("hero-total").textContent = txt;
    if (p < 1) requestAnimationFrame(step);
    else displayedTotal = target;
  }
  requestAnimationFrame(step);
}

function renderAll(r, wif) {
  animateTotal(r.total_annual_t_co2e);
  window.Studio3D?.syncFromResult(r);
  updatePersonalGoalUi(r.total_annual_t_co2e);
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

  // Sidebar Mini Monitor + Circular Climate Score Ring (0-100) + Nav Badges
  $("mini-rss-pct").textContent = `±${halfPct.toFixed(0)}%`;
  $("mini-monthly").textContent = `${r.total_monthly_kg_co2e.toFixed(0)} kg/${lang === "tr" ? "ay" : "mo"}`;
  $("mini-vs-tr").textContent = `${diff >= 0 ? "+" : ""}${diff}% TR`;
  $("mini-bar").innerHTML = r.categories.filter(c => c.share_pct > 0)
    .map(c => `<div style="width:${c.share_pct}%;background:${CAT_COLORS[c.category]};"></div>`).join("");

  const climateScore = Math.max(8, Math.min(99, Math.round(108 - r.total_annual_t_co2e * 7.8)));
  const ringArc = $("mini-ring-arc");
  if (ringArc) {
    const circ = 116.24;
    ringArc.style.strokeDashoffset = (circ * (1 - climateScore / 100)).toFixed(1);
    ringArc.style.stroke = climateScore >= 72 ? "var(--accent)" : (climateScore >= 48 ? "var(--amber)" : "var(--rose)");
  }
  if ($("mini-score-num")) $("mini-score-num").textContent = String(climateScore);
  if ($("nav-whatif-pill")) $("nav-whatif-pill").textContent = `-${top3Sum.toFixed(1)}t`;
  updateTopHudText();

  // Per-tab emission badges
  r.categories.forEach(c => {
    const el = $(`tv-${c.category}`);
    if (el) el.textContent = `${c.annual_t_co2e.toFixed(2)}t`;
  });

  renderFlagshipHero(r);
  if ($("ai-ctx-pill")) {
    $("ai-ctx-pill").textContent = `Canlı Profil: ${r.total_annual_t_co2e.toFixed(2)} t · ${r.registry_version}`;
  }
  renderTrajectoryChart(r);
  renderDonut(r);
  renderRadarChart(r);
  renderBenchmarks(r, wif);
  renderQuickRecs(r);
  renderFullRecs(r, wif);
  if (currentView === "whatif") { renderWaterfall(r, wif); loadMultiScenarios(); renderPinDiff(); }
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

/* 5-AXIS INTERACTIVE SPIDER / RADAR CHART (USER VS TÜRKİYE AVERAGE) */
function renderRadarChart(r) {
  const svg = $("radar-svg");
  if (!svg || !r) return;
  const cx = 160, cy = 110, R = 70;
  const trRef = { transport: 1.65, electricity: 0.72, heating: 1.55, diet: 2.10, waste: 0.38 };
  const axes = [
    { key: "transport", lbl: t("catTransport") },
    { key: "electricity", lbl: t("catElec") },
    { key: "heating", lbl: t("catHeat") },
    { key: "diet", lbl: t("catDiet") },
    { key: "waste", lbl: t("catWaste") }
  ];
  const userMap = Object.fromEntries(r.categories.map(c => [c.category, c.annual_t_co2e]));
  const maxVal = Math.max(2.6, ...axes.map(a => Math.max(userMap[a.key] || 0, trRef[a.key])));
  const ptAt = (idx, frac) => {
    const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
    return [cx + Math.cos(ang) * R * frac, cy + Math.sin(ang) * R * frac];
  };
  const poly = (vals) => vals.map((v, i) => ptAt(i, Math.min(1, v / maxVal)).map(n => n.toFixed(1)).join(",")).join(" ");

  const rings = [0.25, 0.5, 0.75, 1.0].map(f =>
    `<polygon points="${axes.map((_, i) => ptAt(i, f).map(n => n.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="var(--border)" stroke-width="0.9"/>`
  ).join("");
  const spokes = axes.map((a, i) => {
    const [x2, y2] = ptAt(i, 1.0);
    const [lx, ly] = ptAt(i, 1.25);
    const uVal = (userMap[a.key] || 0).toFixed(2);
    return `
      <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--border)" stroke-dasharray="2 3"/>
      <text x="${lx.toFixed(1)}" y="${(ly + 2).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink-2)">${escHtml(a.lbl)}</text>
      <text x="${lx.toFixed(1)}" y="${(ly + 13).toFixed(1)}" text-anchor="middle" font-size="9" fill="var(--accent)" class="mono">${uVal}t</text>
    `;
  }).join("");

  const trPoly = poly(axes.map(a => trRef[a.key]));
  const userPoly = poly(axes.map(a => userMap[a.key] || 0));
  const dots = axes.map((a, i) => {
    const [x, y] = ptAt(i, Math.min(1, (userMap[a.key] || 0) / maxVal));
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="var(--accent)" stroke="var(--bg-surface-solid)" stroke-width="1.4"/>`;
  }).join("");

  svg.innerHTML = `
    ${rings}${spokes}
    <polygon points="${trPoly}" fill="rgba(245,158,11,0.10)" stroke="var(--amber)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <polygon points="${userPoly}" fill="rgba(16,185,129,0.22)" stroke="var(--accent)" stroke-width="2.1"/>
    ${dots}
  `;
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
  const savedT = wif ? wif.saved_annual_t_co2e : 0;
  const estTlYr = Math.round(savedT * 4850);
  if ($("roi-tl-yr")) $("roi-tl-yr").textContent = `${estTlYr.toLocaleString()} TL`;
  if ($("roi-tl-10y")) $("roi-tl-10y").textContent = `${(estTlYr * 10).toLocaleString()} TL`;
  if ($("roi-co2-10y")) $("roi-co2-10y").textContent = `${(savedT * 10).toFixed(1)} t`;
  if ($("roi-trees")) $("roi-trees").textContent = `${Math.round((savedT * 1000) / 22).toLocaleString()} ${lang === "en" ? "trees" : "ağaç"}`;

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

  // Paris 2050 dashed target line (label pill placed cleanly at right edge without colliding with bar text)
  if (2.0 <= yMax) {
    const yp = yOf(2.0);
    svg += `<line x1="${padL}" y1="${yp}" x2="${W - padR}" y2="${yp}" stroke="var(--blue)" stroke-width="1.3" stroke-dasharray="5 4"/>
            <rect x="${W - padR - 98}" y="${yp + 4}" width="96" height="16" rx="4" fill="var(--bg-surface)" opacity="0.9"/>
            <text x="${W - padR - 4}" y="${yp + 15}" text-anchor="end" font-size="10" font-weight="700" fill="var(--blue)">Paris 2050 (2.0 t)</text>`;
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

/* AUDIT LEDGER (GHG PROTOCOL SCOPE 1-2-3 + PARETO HOTSPOTS + FORMULA TABLE) */
function renderAuditAnalytics(r) {
  const scopeWrap = $("audit-scope-strip");
  const paretoWrap = $("audit-pareto-bars");
  if (!r || !scopeWrap || !paretoWrap) return;

  let s1 = 0, s2 = 0, s3 = 0;
  r.breakdown.forEach(item => {
    const kg = Number(item.annual_kg_co2e || 0);
    if (kg <= 0) return;
    if (item.category === "electricity" || item.factor_id.includes("ev")) {
      s2 += kg;
    } else if (item.category === "heating" || (item.category === "transport" && (item.factor_id.includes("car_") || item.factor_id.includes("motorcycle")))) {
      s1 += kg;
    } else {
      s3 += kg;
    }
  });
  const tot = Math.max(1, s1 + s2 + s3);
  const scopes = [
    { tag: "Kapsam 1 · Doğrudan", desc: "Kişisel araç yakıtı, doğalgaz, kömür, LPG", kg: s1, col: "var(--rose)" },
    { tag: "Kapsam 2 · Şebeke Elektriği", desc: "EVÇED Türkiye şebeke faktörü (0.474 kg/kWh)", kg: s2, col: "var(--cyan)" },
    { tag: "Kapsam 3 · Yaşam Döngüsü", desc: "Uçuşlar, toplu taşıma, beslenme LCA & atık", kg: s3, col: "var(--accent)" }
  ];
  scopeWrap.innerHTML = scopes.map(sc => {
    const pct = (sc.kg / tot) * 100;
    return `
      <div class="scope-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11px;font-weight:700;color:${sc.col};">${sc.tag}</span>
          <span class="mono" style="font-size:11px;color:var(--ink-3);">%${pct.toFixed(1)}</span>
        </div>
        <strong style="color:${sc.col};">${(sc.kg / 1000).toFixed(2)} t</strong>
        <span style="font-size:11px;color:var(--ink-3);">${sc.desc}</span>
      </div>`;
  }).join("");

  const topItems = [...r.breakdown].filter(x => x.annual_kg_co2e > 0)
    .sort((a, b) => b.annual_kg_co2e - a.annual_kg_co2e)
    .slice(0, 6);
  const maxKg = Math.max(1, topItems[0]?.annual_kg_co2e || 1);
  let cum = 0;
  paretoWrap.innerHTML = topItems.map((it, idx) => {
    cum += it.annual_kg_co2e;
    const wPct = Math.max(4, (it.annual_kg_co2e / maxKg) * 100);
    const cumPct = (cum / tot) * 100;
    return `
      <div style="display:flex;flex-direction:column;gap:3px;">
        <div style="display:flex;justify-content:space-between;font-size:11.5px;">
          <span><strong>#${idx + 1}</strong> ${escHtml(lang === "tr" ? it.label_tr : it.label_en)}</span>
          <span class="mono"><strong>${it.annual_kg_co2e.toFixed(0)} kg</strong> <span style="color:var(--ink-3);">(kümülatif %${cumPct.toFixed(0)})</span></span>
        </div>
        <div class="ablation-bar-track"><div class="ablation-bar-fill" style="width:${wPct.toFixed(1)}%;background:${CAT_COLORS[it.category] || "var(--accent)"};"></div></div>
      </div>`;
  }).join("");
}

function renderAuditTable() {
  if (!lastResult) return;
  renderAuditAnalytics(lastResult);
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
      <td class="mono" style="white-space:nowrap;color:var(--ink-2);">${row.annual_kg_co2e < 10 ? `${row.low_annual_kg_co2e.toFixed(1)} – ${row.high_annual_kg_co2e.toFixed(1)}` : `${row.low_annual_kg_co2e.toFixed(0)} – ${row.high_annual_kg_co2e.toFixed(0)}`}</td>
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
  populateFactorQuickCalc();
  renderFactors();
}

function populateFactorQuickCalc() {
  const sel = $("fx-calc-factor");
  if (!sel || !allFactors.length) return;
  const cur = sel.value;
  sel.innerHTML = allFactors.map(f =>
    `<option value="${f.id}">${escHtml(lang === "tr" ? f.name_tr : f.name_en)} (${f.value} ${escHtml(f.unit)})</option>`
  ).join("");
  if (cur && allFactors.some(f => f.id === cur)) sel.value = cur;
  updateFactorQuickCalc();
}

function updateFactorQuickCalc() {
  const sel = $("fx-calc-factor");
  if (!sel || !allFactors.length) return;
  const f = allFactors.find(x => x.id === sel.value) || allFactors[0];
  const qty = Math.max(0, Number($("fx-calc-qty")?.value || 0));
  const kg = qty * f.value;
  const lo = kg * (1 - f.uncertainty_pct_low / 100);
  const hi = kg * (1 + f.uncertainty_pct_high / 100);
  const unitPart = (f.unit || "").split("/")[1] || "birim";
  if ($("fx-calc-unit")) $("fx-calc-unit").textContent = unitPart;
  if ($("fx-calc-kg")) $("fx-calc-kg").textContent = `${kg.toFixed(2)} kg CO₂e`;
  if ($("fx-calc-meta")) {
    const carKm = Math.round(kg / 0.171);
    const treeDays = Math.round((kg / 22) * 365);
    $("fx-calc-meta").textContent = `Aralık: ${lo.toFixed(1)}–${hi.toFixed(1)} kg · ≈ ${carKm.toLocaleString()} km benzinli araç · ${treeDays} ağaç-günü`;
  }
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

/* BENCHMARK MATRIX, INTERNATIONAL POSITIONING & KVKK */
function renderInternationalPositioning() {
  const wrap = $("privacy-intl-bars");
  if (!wrap || !lastResult) return;
  const myT = lastResult.total_annual_t_co2e;
  const rows = [
    { lbl: "Paris 2050 Sürdürülebilir Hedef", val: 2.0, col: "var(--accent)", tag: "Hedef" },
    { lbl: "Dünya Ortalaması (OWID)", val: 4.7, col: "var(--blue)", tag: "Küresel" },
    { lbl: "Sizin Canlı Profiliniz", val: myT, col: "var(--cyan)", tag: "CANLI", highlight: true },
    { lbl: "AB-27 Ortalaması (Eurostat)", val: 6.2, col: "var(--violet)", tag: "Avrupa" },
    { lbl: "Türkiye Ortalaması (TÜİK NIR)", val: 6.4, col: "var(--amber)", tag: "Türkiye" },
    { lbl: "ABD Ortalaması (EPA)", val: 14.2, col: "var(--rose)", tag: "Yüksek" }
  ].sort((a, b) => a.val - b.val);
  const maxV = Math.max(14.5, myT * 1.05);
  const pctBetter = Math.max(5, Math.min(97, Math.round(100 - (myT / 12.0) * 85)));
  if ($("privacy-percentile-pill")) {
    $("privacy-percentile-pill").textContent = myT <= 6.4
      ? `TR Ortalamasından %${Math.abs(lastResult.benchmarks.vs_turkiye_avg_pct).toFixed(0)} daha düşük · Üst %${100 - pctBetter}`
      : `TR Ortalamasının %${Math.abs(lastResult.benchmarks.vs_turkiye_avg_pct).toFixed(0)} üzerinde`;
  }
  wrap.innerHTML = rows.map(r => `
    <div style="display:flex;flex-direction:column;gap:4px;${r.highlight ? "padding:8px 10px;border-radius:10px;background:var(--accent-soft);border:1px solid var(--accent-border);" : ""}">
      <div style="display:flex;justify-content:space-between;font-size:12px;">
        <span style="font-weight:${r.highlight ? "800" : "600"};color:${r.highlight ? "var(--ink)" : "var(--ink-2)"};">${r.lbl}</span>
        <span class="mono" style="font-weight:700;color:${r.col};">${r.val.toFixed(2)} t/yıl</span>
      </div>
      <div class="ablation-bar-track"><div class="ablation-bar-fill" style="width:${Math.max(4, (r.val / maxV) * 100).toFixed(1)}%;background:${r.col};"></div></div>
    </div>`).join("");
}

function renderBenchmarkMatrix() {
  renderInternationalPositioning();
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

let modalTab = "login";
let serverEmailProvider = "in_app_preview";
let serverDbEngine = "SQLite";

function resetAuthPasswordInputs() {
  ["m-pass", "m-fp-newpass", "m-fp-newpass2", "m-fp-smtp-pass", "auth-pass"].forEach(id => {
    const el = $(id);
    if (el) {
      el.value = "";
      el.type = "password";
    }
  });
  updatePasswordStrength("m-pass", "pw-bars", "pw-lbl");
}

function syncForgotModeUi() {
  const hasExternalMailer = serverEmailProvider && serverEmailProvider !== "in_app_preview";
  $("m-fp-direct-box")?.classList.toggle("hidden", Boolean(hasExternalMailer));
  $("m-fp-smtp-box")?.classList.toggle("hidden", !hasExternalMailer);
  const banner = $("m-fp-mode-banner");
  if (banner) {
    banner.textContent = hasExternalMailer
      ? "Kayıtlı e-posta adresinize 6 haneli sıfırlama kodu göndererek parolanızı güncelleyebilirsiniz."
      : "E-posta adresinizi ve yeni parolanızı girerek şifrenizi e-posta beklemeden anında yenileyip oturum açabilirsiniz.";
  }
}

function openForgotFromLogin() {
  const typed = ($("m-email")?.value || "").trim();
  setModalTab("forgot");
  if (typed && $("m-fp-email")) $("m-fp-email").value = typed;
  setTimeout(() => ($("m-fp-email")?.value ? $("m-fp-newpass") : $("m-fp-email"))?.focus(), 60);
}

function openForgotFromInline() {
  const typed = ($("auth-email")?.value || "").trim();
  $("auth-modal-backdrop")?.classList.add("open");
  startAuthAuroraCanvas();
  setModalTab("forgot");
  if (typed && $("m-fp-email")) $("m-fp-email").value = typed;
  setTimeout(() => ($("m-fp-email")?.value ? $("m-fp-newpass") : $("m-fp-email"))?.focus(), 80);
}

async function syncServerHealth() {
  try {
    localStorage.removeItem("karbontr_preview_code");
    const res = await fetch("/api/v1/health");
    if (!res.ok) return;
    const h = await res.json();
    serverEmailProvider = h.email_provider || "in_app_preview";
    serverDbEngine = (h.database || "sqlite").toLowerCase().includes("postgres") ? "PostgreSQL" : "SQLite";
    syncForgotModeUi();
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
      if (authUser.is_admin) {
        localStorage.setItem("karbontr_admin_jwt", authToken);
      }
      localStorage.removeItem("karbontr_preview_code");
      syncAuthUi();
    }
  } catch {
    // ignore transient network errors
  }
}

function openAuthView() {
  localStorage.removeItem("karbontr_preview_code");
  if (authToken && authUser && authUser.email_verified) {
    switchView("privacy");
    return;
  }
  resetAuthPasswordInputs();
  $("auth-modal-backdrop")?.classList.add("open");
  startAuthAuroraCanvas();
  playLoginOpenChime();
  if (authToken && authUser && !authUser.email_verified) {
    showModalVerifyPane();
  } else {
    setModalTab("login");
  }
}

function closeAuthModal() {
  $("auth-modal-backdrop")?.classList.remove("open");
  stopAuthAuroraCanvas();
  resetAuthPasswordInputs();
  $("m-err").textContent = "";
}

function setModalTab(tab) {
  modalTab = tab;
  $("m-err").textContent = "";
  resetAuthPasswordInputs();
  ["login", "register", "forgot"].forEach(k => {
    $(`m-tab-${k}`)?.classList.toggle("active", k === tab);
  });
  $("m-pane-auth").classList.toggle("hidden", tab === "forgot");
  $("m-pane-verify").classList.add("hidden");
  $("m-pane-forgot").classList.toggle("hidden", tab !== "forgot");
  const isReg = tab === "register";
  const passEl = $("m-pass");
  if (passEl) {
    passEl.setAttribute("autocomplete", isReg ? "new-password" : "current-password");
  }
  $("m-name-wrap")?.classList.toggle("hidden", !isReg);
  $("pw-strength-wrap")?.classList.toggle("hidden", !isReg);
  $("m-kvkk-wrap")?.classList.toggle("hidden", !isReg);
  $("m-forgot-inline-btn")?.classList.toggle("hidden", tab !== "login");
  if (tab === "forgot") {
    syncForgotModeUi();
    const curEmail = ($("m-email")?.value || "").trim();
    if (curEmail && $("m-fp-email") && !$("m-fp-email").value) {
      $("m-fp-email").value = curEmail;
    }
  }
  const titleMap = {
    login: lang === "tr" ? "Hesabınıza Giriş Yapın" : "Sign In to Your Account",
    register: lang === "tr" ? "Yeni Bulut Hesabı Oluşturun" : "Create a Cloud Account",
    forgot: lang === "tr" ? "Parolanızı Sıfırlayın" : "Reset Your Password"
  };
  if ($("modal-auth-title")) $("modal-auth-title").textContent = titleMap[tab] || titleMap.login;
  $("m-submit-btn").textContent = isReg
    ? (lang === "tr" ? "Hesap Oluştur →" : "Create Account →")
    : (lang === "tr" ? "Giriş Yap →" : "Sign In →");
}

function togglePassEye(inputId) {
  const el = $(inputId);
  if (!el) return;
  el.type = el.type === "password" ? "text" : "password";
}

function updatePasswordStrength(inputId, barsId, lblId) {
  const val = $(inputId)?.value || "";
  const bars = $(barsId)?.querySelectorAll("span") || [];
  const lbl = $(lblId);
  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-ZÇĞİÖŞÜ]/.test(val) && /[a-zçğıöşü]/.test(val)) score++;
  if (/\d/.test(val)) score++;
  if (/[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(val) || val.length >= 12) score++;
  const colors = ["var(--rose)", "var(--amber)", "var(--cyan)", "var(--accent)"];
  const labels = ["Çok Zayıf", "Orta", "Güçlü", "Çok Güçlü"];
  bars.forEach((b, i) => {
    b.style.background = i < score ? colors[Math.max(0, score - 1)] : "var(--track-bg)";
  });
  if (lbl) {
    lbl.textContent = val.length === 0 ? "Min. 8 karakter" : labels[Math.max(0, score - 1)];
    lbl.style.color = val.length === 0 ? "var(--ink-3)" : colors[Math.max(0, score - 1)];
  }
}

function syncOtpHidden() {
  const boxes = Array.from(document.querySelectorAll("#m-otp-boxes .otp-box"));
  if (!boxes.length) return;
  const code = boxes.map(b => (b.value || "").replace(/\D/g, "")).join("");
  if ($("m-otp")) $("m-otp").value = code;
}

function initOtpBoxes() {
  const boxes = Array.from(document.querySelectorAll("#m-otp-boxes .otp-box"));
  boxes.forEach((box, idx) => {
    box.addEventListener("input", () => {
      const clean = (box.value || "").replace(/\D/g, "");
      box.value = clean.slice(-1);
      syncOtpHidden();
      if (box.value && idx < boxes.length - 1) boxes[idx + 1].focus();
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !box.value && idx > 0) {
        boxes[idx - 1].focus();
      } else if (e.key === "Enter") {
        submitModalVerify();
      }
    });
    box.addEventListener("paste", (e) => {
      const txt = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 6);
      if (!txt) return;
      e.preventDefault();
      txt.split("").forEach((ch, i) => { if (boxes[i]) boxes[i].value = ch; });
      syncOtpHidden();
      const target = boxes[Math.min(txt.length, boxes.length - 1)];
      target?.focus();
    });
  });
}

function clearOtpBoxes() {
  document.querySelectorAll("#m-otp-boxes .otp-box").forEach(b => { b.value = ""; });
  if ($("m-otp")) $("m-otp").value = "";
}

function showModalVerifyPane(deliveryMsg, errorMsg = "") {
  $("m-pane-auth").classList.add("hidden");
  $("m-pane-forgot").classList.add("hidden");
  $("m-pane-verify").classList.remove("hidden");
  $("m-err").textContent = errorMsg || "";
  if ($("modal-auth-title")) $("modal-auth-title").textContent = "6 Haneli E-posta Doğrulama";
  resetAuthPasswordInputs();
  clearOtpBoxes();
  localStorage.removeItem("karbontr_preview_code");
  const emailLabel = authUser?.email || "e-posta";
  $("m-verify-msg").textContent = deliveryMsg
    || `${emailLabel} gelen kutunuza gönderilen 6 haneli doğrulama kodunu girin (gelmediyse Spam/Gereksiz klasörünü kontrol edip "Tekrar Gönder"e basın):`;
  setTimeout(() => document.querySelector("#m-otp-boxes .otp-box")?.focus(), 80);
}

async function submitModalAuth() {
  $("m-err").textContent = "";
  const email = ($("m-email").value || "").trim();
  const password = $("m-pass").value || "";
  if (!email || !password) { $("m-err").textContent = "E-posta ve parola gerekli."; return; }
  const isReg = modalTab === "register";
  if (isReg && password.length < 8) { $("m-err").textContent = "Parola en az 8 karakter olmalıdır."; return; }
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
    if (authUser?.is_admin) {
      localStorage.setItem("karbontr_admin_jwt", authToken);
    }
    localStorage.removeItem("karbontr_preview_code");
    resetAuthPasswordInputs();
    syncAuthUi();
    await loadDbHistory();
    if (isReg && !authUser.email_verified) {
      if (data.verification_delivery === "delivery_failed") {
        showModalVerifyPane(
          `${authUser.email} adresine doğrulama e-postası iletilemedi. Lütfen aşağıdaki hata mesajını kontrol edin:`,
          data.verification_error || "E-posta sağlayıcısı gönderimi reddetti."
        );
        showToast("E-posta gönderilemedi — hata detayını inceleyin.");
      } else {
        showModalVerifyPane(
          `6 haneli doğrulama kodu ${authUser.email} gelen kutunuza gönderildi. Lütfen gelen kutunuzu ve Spam/Gereksiz klasörünü kontrol edin:`
        );
        showToast("Doğrulama kodu e-posta adresinize gönderildi.");
      }
    } else {
      closeAuthModal();
      playNetflixIntroSound();
      showToast(isReg
        ? `Hoş geldiniz ${authUser.display_name || authUser.email}! Hesabınız oluşturuldu ve oturum açıldı.`
        : `${authUser.display_name || authUser.email} oturumu açıldı.`);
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
  localStorage.removeItem("karbontr_preview_code");
  if (data.status === "already_verified") {
    await refreshSessionUser();
    closeAuthModal();
    showToast("Hesabınız doğrulandı!");
    return;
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
    showModalVerifyPane(
      `Yeni 6 haneli doğrulama kodu ${authUser.email} gelen kutunuza gönderildi. Spam/Gereksiz klasörünü de kontrol edin:`
    );
  }
  showToast(data.delivery === "delivery_failed" ? "E-posta gönderilemedi." : "Yeni 6 haneli doğrulama kodu e-postanıza gönderildi.");
}

async function submitDirectPasswordReset() {
  $("m-err").textContent = "";
  const email = ($("m-fp-email")?.value || "").trim();
  const new_password = $("m-fp-newpass")?.value || "";
  const new_password2 = $("m-fp-newpass2")?.value || "";
  if (!email || !email.includes("@")) {
    $("m-err").textContent = "Lütfen geçerli bir e-posta adresi girin.";
    return;
  }
  if (new_password.length < 8) {
    $("m-err").textContent = "Yeni parola en az 8 karakter olmalıdır.";
    return;
  }
  if (new_password !== new_password2) {
    $("m-err").textContent = "Girdiğiniz yeni parolalar birbiriyle eşleşmiyor.";
    return;
  }
  const btn = $("m-fp-direct-btn");
  if (btn) { btn.disabled = true; btn.textContent = "Güncelleniyor..."; }
  try {
    const res = await fetch("/api/v1/auth/direct-reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, new_password })
    });
    const data = await res.json();
    resetAuthPasswordInputs();
    if (!res.ok) {
      $("m-err").textContent = data.detail || "Parola güncellenemedi.";
      return;
    }
    authToken = data.access_token;
    authUser = data.user;
    localStorage.setItem("karbontr_jwt", authToken);
    localStorage.setItem("karbontr_user", JSON.stringify(authUser));
    if (authUser?.is_admin) {
      localStorage.setItem("karbontr_admin_jwt", authToken);
    }
    localStorage.removeItem("karbontr_preview_code");
    syncAuthUi();
    await loadDbHistory();
    closeAuthModal();
    playNetflixIntroSound();
    showToast("Yeni parolanız kaydedildi ve oturumunuz açıldı!");
  } catch {
    resetAuthPasswordInputs();
    $("m-err").textContent = "Sunucuya bağlanılamadı.";
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "Yeni Şifremi Kaydet ve Giriş Yap →"; }
  }
}

async function sendResetCode() {
  $("m-err").textContent = "";
  const email = ($("m-fp-email").value || "").trim();
  if (!email) { $("m-err").textContent = "E-posta adresinizi girin."; return; }
  const res = await fetch("/api/v1/auth/forgot-password", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email })
  });
  const data = await res.json();
  if (data.mode === "direct_reset" || data.delivery === "direct_reset") {
    serverEmailProvider = "in_app_preview";
    syncForgotModeUi();
    return;
  }
  if (data.delivery === "delivery_failed") {
    $("m-err").textContent = data.error || "Parola sıfırlama e-postası gönderilemedi.";
    return;
  }
  $("m-fp-step2").classList.remove("hidden");
  $("m-fp-hint").textContent = "E-posta gelen kutunuza 6 haneli parola sıfırlama kodu gönderildi (15 dk geçerli).";
}

async function confirmPasswordReset() {
  $("m-err").textContent = "";
  const email = ($("m-fp-email").value || "").trim();
  const code = ($("m-fp-code").value || "").trim();
  const new_password = ($("m-fp-smtp-pass")?.value || $("m-fp-newpass")?.value || "");
  const res = await fetch("/api/v1/auth/reset-password", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code, new_password })
  });
  const data = await res.json();
  if (!res.ok) { $("m-err").textContent = data.detail || "Sıfırlama başarısız."; return; }
  resetAuthPasswordInputs();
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
    if (authUser?.is_admin) {
      localStorage.setItem("karbontr_admin_jwt", authToken);
    }
    localStorage.removeItem("karbontr_preview_code");
    resetAuthPasswordInputs();
    syncAuthUi();
    await loadDbHistory();
    playNetflixIntroSound();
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
  localStorage.removeItem("karbontr_preview_code");
  if (data.status === "already_verified") {
    await refreshSessionUser();
    showToast("Hesabınız doğrulandı!");
    return;
  }
  syncAuthUi();
  if (data.delivery === "delivery_failed") {
    const hint = $("verify-hint");
    if (hint) hint.textContent = `E-posta gönderilemedi: ${data.error || "Sağlayıcı hatası"}`;
    showToast("E-posta gönderilemedi — hata detayına bakın.");
    return;
  }
  showToast(`Yeni doğrulama kodu ${authUser?.email || "e-postanıza"} gönderildi.`);
}

function logoutUser() {
  authToken = null;
  authUser = null;
  dbHistory = [];
  localStorage.removeItem("karbontr_jwt");
  localStorage.removeItem("karbontr_admin_jwt");
  localStorage.removeItem("karbontr_user");
  localStorage.removeItem("karbontr_preview_code");
  resetAuthPasswordInputs();
  closeAuthModal();
  syncAuthUi();
  renderHistory();
  showToast(lang === "tr" ? "Hesaptan çıkış yapıldı (Anonim Mod)." : "Signed out (Anonymous Mode).");
}

function syncAuthUi() {
  const signedIn = Boolean(authToken && authUser);
  const isAdmin = Boolean(signedIn && authUser?.is_admin);
  $("auth-panel")?.classList.toggle("hidden", signedIn);
  $("user-bar")?.classList.toggle("hidden", !signedIn);
  $("top-logout-btn")?.classList.toggle("hidden", !signedIn);
  $("top-admin-link")?.classList.toggle("hidden", !isAdmin);
  $("mobile-admin-link")?.classList.toggle("hidden", !isAdmin);
  $("kvkk-logout-btn")?.classList.toggle("hidden", !signedIn);
  $("kvkk-danger-zone")?.classList.toggle("hidden", !signedIn);
  syncAiAuthGate(signedIn);
  if (!signedIn && $("delete-confirm-input")) {
    $("delete-confirm-input").value = "";
    updateDeleteBtnState();
  }
  const topLbl = $("top-auth-lbl");
  $("top-auth-btn")?.classList.toggle("signed-in", signedIn);
  if (topLbl) {
    topLbl.textContent = signedIn && authUser
      ? (authUser.display_name || authUser.email.split("@")[0])
      : (lang === "tr" ? "Giriş Yap" : "Sign In");
  }
  const verifyBar = $("verify-bar");
  if (signedIn && authUser) {
    $("user-bar-name").textContent = authUser.display_name || authUser.email;
    $("user-bar-email").textContent = `${authUser.email} · JWT Active${isAdmin ? " · Sistem Yöneticisi" : ""}`;
    const badge = $("user-verified-badge");
    if (badge) {
      badge.textContent = authUser.email_verified ? "Hesap Aktif" : "Doğrulama Bekliyor";
    }
    const needsVerify = !authUser.email_verified;
    verifyBar?.classList.toggle("hidden", !needsVerify);
    if (needsVerify) {
      const hint = $("verify-hint");
      if (hint) {
        hint.textContent = `${authUser.email} gelen kutunuza gönderilen 6 haneli doğrulama kodunu girin.`;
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
  const rawCity = String(activeTrCity || "Türkiye");
  const cityLabel = (typeof TR_CITIES !== "undefined" && TR_CITIES[rawCity]?.name)
    ? TR_CITIES[rawCity].name
    : (rawCity.charAt(0).toUpperCase() + rawCity.slice(1));
  list.unshift({
    id: Date.now(),
    label: `KarbonTR · ${cityLabel} (${new Date().toLocaleDateString("tr-TR")})`,
    saved_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    version: lastResult.registry_version,
    registry_version: lastResult.registry_version,
    total_t: lastResult.total_annual_t_co2e,
    total_annual_t_co2e: lastResult.total_annual_t_co2e,
    rss_low_annual_t_co2e: lastResult.rss_low_annual_t_co2e,
    rss_high_annual_t_co2e: lastResult.rss_high_annual_t_co2e,
    range: `${lastResult.rss_low_annual_t_co2e.toFixed(2)}–${lastResult.rss_high_annual_t_co2e.toFixed(2)} t`,
    city: activeTrCity || "ankara",
    input: lastPayload
  });
  localStorage.setItem("karbontr_history", JSON.stringify(list.slice(0, 50)));
  renderHistory();
  showToast(lang === "tr" ? "Hesaplama tarayıcı geçmişine kaydedildi (Geçmiş sekmesinden inceleyebilirsiniz)." : "Saved to local browser history.");
}

function loadLocalHistoryItem(idx) {
  const list = JSON.parse(localStorage.getItem("karbontr_history") || "[]");
  const item = list[idx];
  if (!item || !item.input) return;
  if (item.city) activeTrCity = item.city;
  localStorage.setItem("karbontr_studio_payload_v1", JSON.stringify(item.input));
  restoreStudioStateIfAny();
  paintAllRanges();
  switchView("overview", true);
  runCalculation();
  showToast(lang === "tr" ? "Kayıtlı profil hesaplayıcıya yüklendi!" : "Saved snapshot restored!");
}

function deleteLocalHistoryItem(idx) {
  const list = JSON.parse(localStorage.getItem("karbontr_history") || "[]");
  list.splice(idx, 1);
  localStorage.setItem("karbontr_history", JSON.stringify(list));
  renderHistory();
  showToast(lang === "tr" ? "Yerel kayıt silindi." : "Local snapshot deleted.");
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
          <strong style="font-size:13px;">${escHtml(item.label)}</strong>
          <div class="mono" style="font-size:11px;color:var(--ink-3);">${escHtml(new Date(item.created_at).toLocaleString())} · ${escHtml(item.registry_version)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="mono" style="text-align:right;">
            <strong style="color:var(--accent);">${Number(item.total_annual_t_co2e).toFixed(2)} t CO₂e</strong>
            <div style="font-size:10.5px;color:var(--ink-3);">${Number(item.rss_low_annual_t_co2e).toFixed(2)}–${Number(item.rss_high_annual_t_co2e).toFixed(2)} t</div>
          </div>
          <button class="icon-btn" style="height:28px;color:var(--rose);" onclick="deleteDbRecord(${Number(item.id)})">Sil</button>
        </div>
      </div>`).join("");
    return;
  }
  const list = JSON.parse(localStorage.getItem("karbontr_history") || "[]");
  if (!list.length) {
    $("history-trend-wrap")?.classList.add("hidden");
    el.innerHTML = `<p style="font-size:12.5px;color:var(--ink-3);margin:0;">${t("noHist")}</p>`;
    return;
  }
  const normalized = list.map(it => ({
    label: it.label || new Date(it.saved_at).toLocaleDateString("tr-TR"),
    total_annual_t_co2e: Number(it.total_annual_t_co2e ?? it.total_t ?? 0)
  }));
  renderHistoryTrend(normalized);
  el.innerHTML = list.map((item, idx) => {
    const tot = Number(item.total_annual_t_co2e ?? item.total_t ?? 0);
    const ver = item.registry_version || item.version || "v2024.1";
    const title = item.label || new Date(item.saved_at).toLocaleString("tr-TR");
    const sub = `${new Date(item.saved_at).toLocaleString("tr-TR")} · ${ver} · Yerel Kayıt`;
    return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:11px 0;border-bottom:1px solid var(--border);">
      <div>
        <strong style="font-size:13px;">${escHtml(title)}</strong>
        <div class="mono" style="font-size:11px;color:var(--ink-3);">${escHtml(sub)}</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <div class="mono" style="text-align:right;">
          <strong style="color:var(--accent);">${tot.toFixed(2)} t CO₂e</strong>
          <div style="font-size:10.5px;color:var(--ink-3);">${escHtml(item.range || "")}</div>
        </div>
        ${item.input ? `<button type="button" class="icon-btn" style="height:28px;font-size:11px;" onclick="loadLocalHistoryItem(${idx})">Yükle</button>` : ""}
        <button type="button" class="icon-btn" style="height:28px;font-size:11px;color:var(--rose);" onclick="deleteLocalHistoryItem(${idx})">Sil</button>
      </div>
    </div>`;
  }).join("");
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

function updateDeleteBtnState() {
  const inp = $("delete-confirm-input");
  const btn = $("kvkk-delete-confirm-btn");
  if (!btn || !inp) return;
  const ok = inp.value.trim().toUpperCase() === "SİL" || inp.value.trim().toUpperCase() === "SIL";
  btn.disabled = !ok;
  btn.style.opacity = ok ? "1" : "0.45";
}

async function deleteKvkkData() {
  if (!authToken) return;
  const inp = $("delete-confirm-input");
  if (inp) {
    const val = inp.value.trim().toUpperCase();
    if (val !== "SİL" && val !== "SIL") {
      showToast("Onaylamak için önce 'SİL' yazmalısınız.");
      return;
    }
  }
  const res = await fetch("/api/v1/privacy/account", { method: "DELETE", headers: authHeaders() });
  if (!res.ok) { showToast("Hesap silme işlemi başarısız oldu."); return; }
  if (inp) inp.value = "";
  updateDeleteBtnState();
  logoutUser();
  showToast("Hesabınız ve tüm veritabanı kayıtlarınız KVKK Md. 7 kapsamında kalıcı olarak silindi.");
}

async function copySummary() {
  if (!lastResult) return;
  const r = lastResult;
  const txt = [
    `KarbonTR — Kişisel Karbon Ayak İzi Özeti (${r.registry_version})`,
    `• Yıllık Toplam: ${r.total_annual_t_co2e.toFixed(2)} t CO₂e/yıl (RSS: ${r.rss_low_annual_t_co2e.toFixed(2)}–${r.rss_high_annual_t_co2e.toFixed(2)} t)`,
    `• Türkiye Ortalamasına Göre: ${r.benchmarks.vs_turkiye_avg_pct >= 0 ? "+" : ""}${r.benchmarks.vs_turkiye_avg_pct}%`,
    `• Paris 2050 Hedefi (2.0 t): ${r.benchmarks.vs_paris_target_ratio}×`,
    ...r.categories.map(c => `  - ${t(CAT_KEYS[c.category] || c.category)}: ${c.annual_t_co2e.toFixed(2)} t (%${c.share_pct.toFixed(0)})`),
    `Canlı Analiz: https://karbontr.vercel.app`
  ].join("\n");
  try {
    await navigator.clipboard.writeText(txt);
    showToast(lang === "tr" ? "Karbon özetiniz panoya kopyalandı!" : "Carbon summary copied to clipboard!");
  } catch {
    showToast(lang === "tr" ? "Kopyalama izni verilemedi." : "Clipboard unavailable.");
  }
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
    stackBadge.textContent = `Vercel Cloud · FastAPI · ${serverDbEngine}`;
  }
  if (lastResult) {
    const r = lastResult;
    const rssSpan = (r.rss_high_annual_t_co2e - r.rss_low_annual_t_co2e) / 2;
    const linLow = typeof r.linear_low_annual_kg_co2e === "number" ? r.linear_low_annual_kg_co2e / 1000 : r.rss_low_annual_t_co2e;
    const linHigh = typeof r.linear_high_annual_kg_co2e === "number" ? r.linear_high_annual_kg_co2e / 1000 : r.rss_high_annual_t_co2e;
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
  renderAcademicView_susHook();
  loadAiModelCard();
  runMonteCarloLive();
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
    { group: "Görünümler", title: "Bilim & Metodoloji Doğrulaması", sub: "Canlı EVÇED ablasyonu, Monte Carlo & SUS", kbd: "6", run: () => switchView("academic") },
    { group: "Görünümler", title: "Site Hakkında & Sistem Mimarisi", sub: "4 katmanlı mimari, sürüm geçmişi & SSS", kbd: "7", run: () => switchView("about") },
    { group: "Görünümler", title: "KarbonAI v8 & 3D Biyosfer Stüdyosu", sub: "3D Kuleler, 3D Gezegen, 3D Orman & 26 Niyet AI", kbd: "8", run: () => switchView("karbonai") },
    { group: "Görünümler", title: "Canlı Konum, İlçe Hava & Yürüyüş Rotaları", sub: "GPS ilçe AQI, AI en temiz alan, gün sonu raporu & widget", kbd: "9", run: () => switchView("location") },
    { group: "Görünümler", title: "SUS Kullanılabilirlik Anketi (C4 & C6)", sub: "Anonim 60 sn anketi → PostgreSQL", kbd: "SUS", run: () => { switchView("academic"); openSusForm(); } },
    { group: "Türkiye Personaları", title: "İstanbul Öğrenci Profili", sub: "Toplu taşıma ağırlıklı · 3.54 t", kbd: "İS", run: () => loadPersona("student", true) },
    { group: "Türkiye Personaları", title: "Ankara Aile Profili", sub: "Otomobil + Doğalgaz · 4.89 t", kbd: "AN", run: () => loadPersona("ankara", true) },
    { group: "Türkiye Personaları", title: "İzmir Sık Uçan Profesyonel", sub: "Yüksek havacılık & dizel · 12.22 t", kbd: "İZ", run: () => loadPersona("izmir", true) },
    { group: "Türkiye Personaları", title: "Düşük Karbon Kentli", sub: "Yeşil tarife + vejetaryen · 2.44 t", kbd: "EK", run: () => loadPersona("eco", true) },
    { group: "Türkiye Personaları", title: "Anadolu Aile (LPG + Kömür)", sub: "Tüplü LPG + konut kömürü · 5.79 t", kbd: "AD", run: () => loadPersona("anatolia", true) },
    { group: "Hızlı İşlemler", title: "Kullanım Kılavuzunu Aç (?)", sub: "Adım adım rehber, sayfalar ve kısayollar", kbd: "?", run: () => openUserGuide() },
    { group: "Hızlı İşlemler", title: "KarbonTR Tanıtım Videosunu İzle", sub: "36 sn HD sesli ve altyazılı tanıtım filmi", kbd: "HD", run: () => openAboutVideo() },
    { group: "Hızlı İşlemler", title: "60 sn Etkileşimli Canlı Tur", sub: "Siteyi adım adım görsel olarak gez", kbd: "TUR", run: () => startInteractiveTour() },
    { group: "Hızlı İşlemler", title: "⬇ Profili JSON Olarak İndir", sub: "Mevcut kaydırıcı ayarlarını yedekle", kbd: "JSON", run: () => exportProfileJson() },
    { group: "Hızlı İşlemler", title: "KarbonAI İklim Asistanını Aç", sub: "Canlı simülasyon, 30 günlük plan & sesli giriş", kbd: "AI", run: () => toggleAiPanel(true) },
    { group: "Hızlı İşlemler", title: "Türkçe PDF Raporu İndir", sub: "ReportLab Unicode PDF çıktısı", kbd: "PDF", run: () => exportPdf() },
    { group: "Hızlı İşlemler", title: "CSV Veri Tablosu İndir", sub: "Excel uyumlu döküm", kbd: "CSV", run: () => exportCsv() },
    { group: "Hızlı İşlemler", title: "Tema Değiştir (Açık / Obsidian Koyu)", sub: "Anlık görünüm geçişi", kbd: "TEMA", run: () => toggleTheme() },
    { group: "Hızlı İşlemler", title: "Dil Değiştir (TR / EN)", sub: "İki dilli arayüz", kbd: "DİL", run: () => toggleLang() },
    { group: "Hızlı İşlemler", title: "Hesap / Giriş & Kayıt Penceresi", sub: "Bulut hesap geçmişi ve KVKK kontrolleri", kbd: "AUTH", run: () => openAuthView() },
    { group: "Yönetim", title: "Yönetim Konsolu (/admin)", sub: "Kullanıcılar, özellik anahtarları, duyuru bandı & denetim günlüğü", kbd: "ADM", run: () => { window.location.href = "/admin"; } },
  ];
  if (TR_CITIES.length) {
    TR_CITIES.forEach(c => {
      actions.push({
        group: "81 İl · Türkiye Haritası",
        title: `${c.plate ? `${c.plate} · ` : ""}${c.name}`,
        sub: `${c.region} · ${c.hdd.toLocaleString()} HDD · GEPA ${(c.solar_kwh_m2 || c.solar || 1500).toLocaleString()} kWh/m²`,
        kbd: c.plate || "TR",
        run: () => { switchView("overview"); selectTrCity(c.key); jumpToLiveMap(); }
      });
    });
  }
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
  if (e.key === "Escape") { dismissCinematicIntro(); closeDrawer(); closeAuthModal(); closeUserGuide(); endInteractiveTour(); toggleAiPanel(false); return; }
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  if (e.key === "?") { openUserGuide(); return; }
  if (e.key.toLowerCase() === "t" && !e.ctrlKey && !e.metaKey) { toggleTheme(); return; }
  const views = ["overview", "whatif", "audit", "registry", "privacy", "academic", "about", "karbonai", "location"];
  const idx = Number(e.key) - 1;
  if (idx >= 0 && idx < views.length) switchView(views[idx]);
});

/* FLAGSHIP CLIMATE INTELLIGENCE: 16-CITY 3-MODE TÜRKİYE MAP, MULTI-SCENARIO STUDIO & 2050 TRAJECTORY */
const TR_CITIES = [
  { key: "istanbul", name: "İstanbul", region: "Marmara", lat: 41.0082, lon: 28.9784, x: 148, y: 64, hdd: 1850, solar: 1390, ng: 78, kwh: 265, car: 520, metro: 260, bus: 140, note: "Marmara · Yoğun raylı sistem, ılıman kış (1.850 HDD · GEPA 1.390 kWh/m²)" },
  { key: "edirne", name: "Edirne", region: "Marmara", lat: 41.6771, lon: 26.5557, x: 76, y: 46, hdd: 2380, solar: 1420, ng: 92, kwh: 240, car: 560, metro: 0, bus: 120, note: "Trakya · Serin karasal kış + orta ulaşım (2.380 HDD · GEPA 1.420 kWh/m²)" },
  { key: "kocaeli", name: "Kocaeli", region: "Marmara", lat: 40.8533, lon: 29.8815, x: 182, y: 72, hdd: 1980, solar: 1380, ng: 84, kwh: 270, car: 660, metro: 80, bus: 130, note: "Doğu Marmara · Sanayi koridoru + araç ağırlıklı (1.980 HDD · GEPA 1.380)" },
  { key: "bursa", name: "Bursa", region: "Marmara", lat: 40.1885, lon: 29.0610, x: 146, y: 96, hdd: 2150, solar: 1440, ng: 88, kwh: 255, car: 640, metro: 140, bus: 110, note: "Güney Marmara · Dengeli doğalgaz + hafif raylı (2.150 HDD · GEPA 1.440)" },
  { key: "izmir", name: "İzmir", region: "Ege", lat: 38.4237, lon: 27.1428, x: 86, y: 148, hdd: 1280, solar: 1640, ng: 52, kwh: 320, car: 680, metro: 120, bus: 90, note: "Ege · Düşük kış ısıtması, yüksek güneş & klima (1.280 HDD · GEPA 1.640)" },
  { key: "denizli", name: "Denizli", region: "Ege", lat: 37.7765, lon: 29.0864, x: 154, y: 168, hdd: 1820, solar: 1680, ng: 72, kwh: 285, car: 620, metro: 0, bus: 110, note: "İç Ege · Yüksek güneş/jeotermal potansiyel (1.820 HDD · GEPA 1.680)" },
  { key: "antalya", name: "Antalya", region: "Akdeniz", lat: 36.8969, lon: 30.7133, x: 208, y: 198, hdd: 860, solar: 1760, ng: 24, kwh: 375, car: 620, metro: 60, bus: 90, note: "Akdeniz · Minimum ısınma, en yüksek GES & yaz kliması (860 HDD · GEPA 1.760)" },
  { key: "adana", name: "Adana", region: "Akdeniz", lat: 37.0000, lon: 35.3213, x: 362, y: 194, hdd: 940, solar: 1710, ng: 32, kwh: 365, car: 650, metro: 50, bus: 110, note: "Çukurova · Sıcak yaz klima yükü + yüksek güneş (940 HDD · GEPA 1.710)" },
  { key: "eskisehir", name: "Eskişehir", region: "İç Anadolu", lat: 39.7767, lon: 30.5206, x: 202, y: 108, hdd: 3050, solar: 1520, ng: 98, kwh: 240, car: 480, metro: 190, bus: 90, note: "İç Anadolu · YHT & tramvay avantajlı soğuk kış (3.050 HDD · GEPA 1.520)" },
  { key: "ankara", name: "Ankara", region: "İç Anadolu", lat: 39.9334, lon: 32.8597, x: 278, y: 104, hdd: 3200, solar: 1560, ng: 95, kwh: 260, car: 600, metro: 150, bus: 120, note: "İç Anadolu · Karasal kış ısıtması + dengeli ulaşım (3.200 HDD · GEPA 1.560)" },
  { key: "konya", name: "Konya", region: "İç Anadolu", lat: 37.8746, lon: 32.4932, x: 270, y: 164, hdd: 3100, solar: 1750, ng: 108, kwh: 240, car: 720, metro: 70, bus: 80, note: "İç Anadolu · Türkiye'nin GES başkenti + soğuk kış (3.100 HDD · GEPA 1.750)" },
  { key: "kayseri", name: "Kayseri", region: "İç Anadolu", lat: 38.7312, lon: 35.4787, x: 368, y: 138, hdd: 3480, solar: 1670, ng: 116, kwh: 245, car: 630, metro: 110, bus: 90, note: "Orta Anadolu · Yüksek rakım kış ısıtması + güçlü güneş (3.480 HDD · GEPA 1.670)" },
  { key: "samsun", name: "Samsun", region: "Karadeniz", lat: 41.2867, lon: 36.3300, x: 396, y: 54, hdd: 1950, solar: 1330, ng: 78, kwh: 245, car: 540, metro: 130, bus: 110, note: "Orta Karadeniz · Nemli ılıman kış, orta güneş (1.950 HDD · GEPA 1.330)" },
  { key: "trabzon", name: "Trabzon", region: "Karadeniz", lat: 41.0015, lon: 39.7178, x: 502, y: 62, hdd: 1860, solar: 1260, ng: 76, kwh: 240, car: 520, metro: 0, bus: 150, note: "Doğu Karadeniz · Düşük güneşlenme, yağışlı ılıman iklim (1.860 HDD · GEPA 1.260)" },
  { key: "erzurum", name: "Erzurum", region: "Doğu Anadolu", lat: 39.9043, lon: 41.2679, x: 552, y: 98, hdd: 4850, solar: 1610, ng: 165, kwh: 245, car: 540, metro: 0, bus: 130, note: "Doğu Anadolu · Ekstrem karasal kış ısıtması (4.850 HDD · GEPA 1.610)" },
  { key: "gaziantep", name: "Gaziantep", region: "Güneydoğu", lat: 37.0662, lon: 37.3833, x: 430, y: 190, hdd: 2180, solar: 1730, ng: 82, kwh: 295, car: 700, metro: 40, bus: 110, note: "Güneydoğu · Çok yüksek güneşlenme + sıcak yaz (2.180 HDD · GEPA 1.730)" }
];

let mapMode = "climate"; // climate | route | solar
let mapRegionFilter = "all";
let mapSearchTerm = "";
let routeOriginKey = "istanbul";
let routeDestKey = "ankara";
let routePickStep = 0;
let lastMultiScenarios = [];
let activeScenarioId = "custom";
let pinnedScenarioA = null;
let nationalData = null;
let nationalPeriod = "daily"; // daily | monthly | annual

const ANCHOR_MAP_KEYS = new Set([
  "istanbul", "izmir", "antalya", "ankara", "konya", "adana", "samsun", "trabzon", "erzurum", "gaziantep", "van"
]);

function foldTrJs(s) {
  return (s || "")
    .replace(/[Çç]/g, "c").replace(/[Ğğ]/g, "g").replace(/[İIı]/g, "i")
    .replace(/[Öö]/g, "o").replace(/[Şş]/g, "s").replace(/[Üü]/g, "u")
    .toLowerCase().trim();
}

async function loadAll81Provinces() {
  try {
    const res = await fetch("/api/v1/geo/cities");
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.cities) && data.cities.length >= 81) {
      TR_CITIES.length = 0;
      data.cities.forEach(c => {
        TR_CITIES.push({
          ...c,
          solar: c.solar_kwh_m2 || c.solar || 1500
        });
      });
      populateProvinceSelect();
      renderTurkiyeMap();
      const cur = TR_CITIES.find(x => x.key === activeTrCity);
      if (cur && $("tr-city-badge")) {
        $("tr-city-badge").textContent = `${cur.plate} · ${cur.name} · ${cur.hdd.toLocaleString()} HDD`;
      }
    }
  } catch {
    populateProvinceSelect();
  }
}

function populateProvinceSelect(filterText = "") {
  const sel = $("tr-city-select");
  if (!sel) return;
  const q = foldTrJs(filterText);
  const filtered = TR_CITIES.filter(c => {
    if (mapRegionFilter !== "all" && c.region !== mapRegionFilter) return false;
    if (!q) return true;
    return foldTrJs(c.name).includes(q) || foldTrJs(c.region).includes(q) || (c.plate && c.plate.includes(q));
  });
  sel.innerHTML = filtered.map(c =>
    `<option value="${c.key}" ${c.key === activeTrCity ? "selected" : ""}>${c.plate || ""} · ${escHtml(c.name)} (${escHtml(c.region)})</option>`
  ).join("");
  if (filtered.length === 1 && q.length >= 2) {
    handleMapCityClick(filtered[0].key);
  }
  populateCityCompareSelects();
}

/* ========== NEW FEATURE 1: INSTANT TURKISH TL BILL & FUEL CONVERTER ========== */
function updateQuickBillPreview() {
  const elecTl = Math.max(0, Number($("qb-elec-tl")?.value || 0));
  const gasTl = Math.max(0, Number($("qb-gas-tl")?.value || 0));
  const fuelTl = Math.max(0, Number($("qb-fuel-tl")?.value || 0));
  const kwh = Math.round(elecTl / 2.59);
  const m3 = Math.round(gasTl / 8.20);
  const km = Math.round(fuelTl / 3.51);
  const hh = Math.max(1, Number($("elec_household_size")?.value || 3));
  const annualT = ((kwh * 12 * 0.474) / hh + (m3 * 12 * 2.02) / hh + (km * 12 * 0.171) / 1.5) / 1000;
  const pill = $("qb-preview-pill");
  if (pill) {
    pill.textContent = `≈ ${kwh} kWh · ${m3} m³ · ${km} km → ${annualT.toFixed(2)} t CO₂e/${lang === "en" ? "yr" : "yıl"}`;
  }
}

function applyQuickBillToWorkbench() {
  const elecTl = Math.max(0, Number($("qb-elec-tl")?.value || 0));
  const gasTl = Math.max(0, Number($("qb-gas-tl")?.value || 0));
  const fuelTl = Math.max(0, Number($("qb-fuel-tl")?.value || 0));
  const kwh = Math.round(elecTl / 2.59);
  const m3 = Math.round(gasTl / 8.20);
  const km = Math.round(fuelTl / 3.51);

  if (typeof setVal === "function") {
    setVal("monthly_kwh", kwh);
    setVal("monthly_bill_try", elecTl);
    setVal("natural_gas_m3_per_month", m3);
    setVal("natural_gas_bill_try_per_month", gasTl);
    setVal("car_km_per_month", km);
  }
  if (km > 0 && state.fuel === "none") setFuel("petrol");
  scheduleCalc();
  showToast(lang === "tr"
    ? `Fatura değerleri uygulandı: ${kwh} kWh · ${m3} m³ · ${km} km/ay`
    : `Bills applied: ${kwh} kWh · ${m3} m³ · ${km} km/mo`);
}

/* ========== NEW FEATURE 2: 2-CITY SIDE-BY-SIDE CLIMATE & SOLAR COMPARATOR ========== */
let _cityCmpPopulated = false;
function populateCityCompareSelects() {
  const selA = $("cmp-city-a");
  const selB = $("cmp-city-b");
  if (!selA || !selB || !TR_CITIES.length || _cityCmpPopulated) return;
  _cityCmpPopulated = true;
  const opts = TR_CITIES.map(c =>
    `<option value="${c.key}">${c.plate || ""} · ${escHtml(c.name)}</option>`
  ).join("");
  selA.innerHTML = opts;
  selB.innerHTML = opts;
  selA.value = TR_CITIES.some(c => c.key === "istanbul") ? "istanbul" : TR_CITIES[0].key;
  selB.value = TR_CITIES.some(c => c.key === "ankara") ? "ankara" : (TR_CITIES[1]?.key || TR_CITIES[0].key);
  runCityCompare();
}

async function runCityCompare() {
  const selA = $("cmp-city-a");
  const selB = $("cmp-city-b");
  const out = $("city-compare-result");
  if (!selA || !selB || !out) return;
  const keyA = selA.value || "istanbul";
  const keyB = selB.value || "ankara";
  const cA = TR_CITIES.find(c => c.key === keyA) || TR_CITIES[0];
  const cB = TR_CITIES.find(c => c.key === keyB) || TR_CITIES[1] || TR_CITIES[0];
  if (!cA || !cB) return;

  out.innerHTML = `<div class="cmp-col"><span class="mono" style="font-size:12px;color:var(--ink-3);">Canlı iklim verisi çekiliyor (${escHtml(cA.name)})...</span></div>
                   <div class="cmp-col"><span class="mono" style="font-size:12px;color:var(--ink-3);">Canlı iklim verisi çekiliyor (${escHtml(cB.name)})...</span></div>`;
  try {
    const [rA, rB] = await Promise.all([
      fetch(`/api/v1/live/climate?city=${encodeURIComponent(keyA)}`).then(r => r.json()).catch(() => ({})),
      fetch(`/api/v1/live/climate?city=${encodeURIComponent(keyB)}`).then(r => r.json()).catch(() => ({}))
    ]);
    const renderCol = (c, d, otherC, otherD) => {
      const temp = d?.weather?.temperature_c != null ? `${Number(d.weather.temperature_c).toFixed(1)}°C` : "—";
      const eaqi = d?.air_quality?.european_aqi;
      const otherEaqi = otherD?.air_quality?.european_aqi;
      const pm25 = d?.air_quality?.pm2_5 != null ? `${Number(d.air_quality.pm2_5).toFixed(1)} µg/m³` : "—";
      const solar = Number(c.solar || 1450);
      const otherSolar = Number(otherC.solar || 1450);
      const hdd = Number(c.hdd || 2500);
      const otherHdd = Number(otherC.hdd || 2500);
      const solar5kwOffsetT = ((solar * 5 * 0.474) / 1000).toFixed(2);
      const cleanerAir = eaqi != null && otherEaqi != null && eaqi < otherEaqi;
      const moreSolar = solar > otherSolar;
      const milderWinter = hdd < otherHdd;
      return `
        <div class="cmp-col">
          <div class="cmp-col-head">
            <span class="cmp-city-name">${escHtml(c.plate || "")} · ${escHtml(c.name)}</span>
            <span class="tag mono">${escHtml(c.region || "")}</span>
          </div>
          <div class="cmp-metrics">
            <div class="cmp-stat"><span>Canlı Sıcaklık</span><strong class="mono">${temp}</strong></div>
            <div class="cmp-stat ${cleanerAir ? "cmp-win" : ""}"><span>Hava Kalitesi (EAQI)</span><strong class="mono">${eaqi != null ? `${Math.round(eaqi)} · ${escHtml(d?.air_quality?.aqi_label_tr || "")}` : "—"}</strong></div>
            <div class="cmp-stat"><span>PM2.5 Partikül</span><strong class="mono">${pm25}</strong></div>
            <div class="cmp-stat ${milderWinter ? "cmp-win" : ""}"><span>Isınma Derece-Gün (HDD)</span><strong class="mono">${hdd.toLocaleString()} HDD</strong></div>
            <div class="cmp-stat ${moreSolar ? "cmp-win" : ""}"><span>GEPA Güneş Verimi</span><strong class="mono">${solar.toLocaleString()} kWh/kWp</strong></div>
            <div class="cmp-stat ${moreSolar ? "cmp-win" : ""}"><span>5 kW Çatı GES Azaltımı</span><strong class="mono" style="color:var(--accent);">-${solar5kwOffsetT} t/yıl</strong></div>
          </div>
        </div>
      `;
    };
    out.innerHTML = renderCol(cA, rA, cB, rB) + renderCol(cB, rB, cA, rA);
  } catch {
    out.innerHTML = `<div class="cmp-col"><span class="mono" style="font-size:12px;color:var(--ink-3);">Karşılaştırma şu an yüklenemedi.</span></div>`;
  }
}

function filterProvinceSearch(val) {
  mapSearchTerm = val || "";
  populateProvinceSelect(mapSearchTerm);
  renderTurkiyeMap();
}

function handleProvinceDropdown(key) {
  if (!key) return;
  handleMapCityClick(key);
}

function setMapRegion(region) {
  mapRegionFilter = region;
  document.querySelectorAll(".reg-pill").forEach(b => b.classList.toggle("active", b.dataset.region === region));
  populateProvinceSelect(mapSearchTerm);
  renderTurkiyeMap();
}

function setMapMode(mode) {
  mapMode = mode;
  ["climate", "route", "solar"].forEach(m => $(`seg-map-${m}`)?.classList.toggle("active", m === mode));
  const hintEl = $("map-mode-hint");
  const bar = $("map-result-bar");
  if (mode === "climate") {
    if (hintEl) hintEl.textContent = `Mod: ${TR_CITIES.length} ilin tamamı aktif (HDD & Canlı Telemetri)`;
    if ($("tr-route-layer")) $("tr-route-layer").innerHTML = "";
    bar?.classList.add("hidden");
  } else if (mode === "route") {
    routePickStep = 0;
    if (hintEl) hintEl.textContent = "Mod: 81 ilden 2 şehir seçin (A → B Rota & 4 Ulaşım Modu)";
    drawIntercityRoute(routeOriginKey, routeDestKey);
  } else if (mode === "solar") {
    if (hintEl) hintEl.textContent = "Mod: 81 İl GEPA Güneş Atlası (3 kWp Çatı GES & amortisman)";
    if ($("tr-route-layer")) $("tr-route-layer").innerHTML = "";
    renderSolarPanel(activeTrCity);
  }
  renderTurkiyeMap();
}

function cityColorForMode(c) {
  const sol = c.solar_kwh_m2 || c.solar || 1500;
  if (mapMode === "solar") {
    if (sol >= 1700) return "#f59e0b";
    if (sol >= 1550) return "#10b981";
    return "#38bdf8";
  }
  if (mapMode === "route") {
    if (c.key === routeOriginKey) return "#10b981";
    if (c.key === routeDestKey) return "#f59e0b";
    return "#38bdf8";
  }
  if (c.key === activeTrCity) return "var(--accent)";
  if (c.hdd >= 3400) return "#fb7185";
  if (c.hdd >= 2200) return "#f59e0b";
  return "#38bdf8";
}

function renderTurkiyeMap() {
  const g = $("tr-city-nodes");
  if (!g) return;
  const q = foldTrJs(mapSearchTerm);
  g.innerHTML = TR_CITIES.map(c => {
    const isAct = mapMode === "route"
      ? (c.key === routeOriginKey || c.key === routeDestKey)
      : (c.key === activeTrCity);
    const inRegion = mapRegionFilter === "all" || c.region === mapRegionFilter;
    const inSearch = !q || foldTrJs(c.name).includes(q) || (c.plate && c.plate.includes(q));
    const highlighted = inRegion && inSearch;
    const fill = cityColorForMode(c);
    const showLabel = isAct || (q && inSearch) || (mapRegionFilter !== "all" && inRegion && c.pop_tier >= 2) || (mapRegionFilter === "all" && !q && ANCHOR_MAP_KEYS.has(c.key));
    const coreR = isAct ? 5.6 : (highlighted ? (ANCHOR_MAP_KEYS.has(c.key) ? 3.8 : 3.0) : 2.1);
    const op = highlighted || isAct ? 1 : 0.22;
    return `
      <g class="tr-city-node ${isAct ? "active" : ""}" style="opacity:${op};" onclick="handleMapCityClick('${c.key}')"
         onmouseenter="showMapTip(event,'${c.key}')" onmouseleave="hideMapTip()">
        ${isAct ? `<circle class="pulse" cx="${c.x}" cy="${c.y}" r="10.5" fill="${fill}" fill-opacity="0.34"/>` : ""}
        <circle class="core" cx="${c.x}" cy="${c.y}" r="${coreR}" fill="${fill}" stroke="var(--bg-surface-solid)" stroke-width="${isAct ? 1.6 : 1}" ${isAct ? 'filter="url(#cityGlow)"' : ""}/>
        ${showLabel ? `<text x="${c.x}" y="${c.y - (isAct ? 9 : 6.5)}" text-anchor="middle" font-size="${isAct ? 10.5 : 8.5}" font-weight="${isAct ? 800 : 600}" fill="${isAct ? "var(--ink)" : "var(--ink-2)"}" style="pointer-events:none;">${escHtml(c.name)}</text>` : ""}
      </g>
    `;
  }).join("");
}

function handleMapCityClick(key) {
  if (mapMode === "climate") {
    selectTrCity(key);
    return;
  }
  if (mapMode === "solar") {
    activeTrCity = key;
    renderTurkiyeMap();
    renderSolarPanel(key);
    return;
  }
  // Route mode: alternate picking Origin (A) and Destination (B)
  if (routePickStep === 0) {
    routeOriginKey = key;
    routePickStep = 1;
    const c = TR_CITIES.find(x => x.key === key);
    if ($("map-mode-hint")) $("map-mode-hint").textContent = `Başlangıç: ${c?.name} → Şimdi varış şehrini seçin`;
    renderTurkiyeMap();
  } else {
    if (key === routeOriginKey) return;
    routeDestKey = key;
    routePickStep = 0;
    drawIntercityRoute(routeOriginKey, routeDestKey);
  }
}

async function drawIntercityRoute(originKey, destKey) {
  const c1 = TR_CITIES.find(x => x.key === originKey);
  const c2 = TR_CITIES.find(x => x.key === destKey);
  if (!c1 || !c2) return;
  routeOriginKey = originKey;
  routeDestKey = destKey;
  renderTurkiyeMap();

  const mx = (c1.x + c2.x) / 2;
  const my = Math.min(c1.y, c2.y) - 34;
  const layer = $("tr-route-layer");
  if (layer) {
    layer.innerHTML = `
      <path d="M${c1.x},${c1.y} Q${mx},${my} ${c2.x},${c2.y}" fill="none" stroke="rgba(16,185,129,0.28)" stroke-width="5" stroke-linecap="round"/>
      <path class="route-arc" d="M${c1.x},${c1.y} Q${mx},${my} ${c2.x},${c2.y}" fill="none" stroke="#10b981" stroke-width="2.2" stroke-linecap="round"/>
    `;
  }

  let oneWayKm = 450;
  let provider = "Haversine";
  try {
    const res = await fetch("/api/v1/route-distance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origin_lat: c1.lat, origin_lon: c1.lon, dest_lat: c2.lat, dest_lon: c2.lon })
    });
    if (res.ok) {
      const d = await res.json();
      oneWayKm = Number(d.distance_km || 450);
      provider = d.provider || "OSRM";
    }
  } catch {
    // fallback already set
  }
  const rtKm = Math.round(oneWayKm * 2);
  const kgFlt = (rtKm * 0.246).toFixed(1);
  const kgCar = (rtKm * 0.171).toFixed(1);
  const kgBus = (rtKm * 0.027).toFixed(1);
  const kgYht = (rtKm * 0.035).toFixed(1);

  if ($("tr-city-badge")) $("tr-city-badge").textContent = `${c1.name} ↔ ${c2.name} · ${rtKm} km`;
  if ($("map-mode-hint")) $("map-mode-hint").textContent = `${c1.name} ↔ ${c2.name} (${oneWayKm.toFixed(0)} km tek yön · ${provider})`;
  const bar = $("map-result-bar");
  if (bar) {
    bar.classList.remove("hidden");
    bar.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;">
        <strong>${escHtml(c1.name)} ↔ ${escHtml(c2.name)} Gidiş-Dönüş (${rtKm} km)</strong>
        <div style="display:flex;gap:6px;">
          <button type="button" class="q-btn" onclick="addFlight('dom', ${rtKm})">+ Uçuş Ekle (${rtKm} km)</button>
          <button type="button" class="q-btn" onclick="setVal('rail_yht_km_per_month', Math.round(num('rail_yht_km_per_month') + ${Math.round(rtKm / 12)})); showToast('YHT rotası eklendi!');">+ YHT Ekle</button>
        </div>
      </div>
      <div class="route-mode-grid">
        <div class="route-mode-pill"><span style="color:var(--ink-3);">Uçak (RF dahil)</span><strong class="mono" style="color:var(--rose);">${kgFlt} kg</strong></div>
        <div class="route-mode-pill"><span style="color:var(--ink-3);">Benzinli Araç</span><strong class="mono" style="color:var(--amber);">${kgCar} kg</strong></div>
        <div class="route-mode-pill best"><span style="color:var(--accent);">Şehirlerarası Otobüs</span><strong class="mono" style="color:var(--accent);">${kgBus} kg</strong></div>
        <div class="route-mode-pill best"><span style="color:var(--accent);">YHT / Tren</span><strong class="mono" style="color:var(--accent);">${kgYht} kg</strong></div>
      </div>
    `;
  }
}

function renderSolarPanel(key) {
  const c = TR_CITIES.find(x => x.key === key) || TR_CITIES[0];
  const genKwh = Math.round(3.0 * c.solar * 0.78);
  const co2SavedT = ((genKwh * 0.474) / 1000).toFixed(2);
  const tlSaved = Math.round(genKwh * 2.59);
  const payback = (78000 / Math.max(tlSaved, 1)).toFixed(1);
  if ($("tr-city-badge")) $("tr-city-badge").textContent = `${c.name} · GEPA ${c.solar} kWh/m²`;
  const bar = $("map-result-bar");
  if (bar) {
    bar.classList.remove("hidden");
    bar.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;">
        <strong>${escHtml(c.name)} · 3 kWp Çatı GES Potansiyeli (GEPA ${c.solar} kWh/m²/yıl)</strong>
        <button type="button" class="btn-primary btn-emerald" style="height:28px;font-size:11px;padding:0 10px;" onclick="setVal('renewable_share_pct', 80); showToast('${escHtml(c.name)} Çatı GES (%80) uygulandı!');">Çatı GES (%80) Uygula →</button>
      </div>
      <div class="route-mode-grid">
        <div class="route-mode-pill"><span style="color:var(--ink-3);">Yıllık Üretim</span><strong class="mono">${genKwh.toLocaleString()} kWh</strong></div>
        <div class="route-mode-pill best"><span style="color:var(--accent);">CO₂e Tasarrufu</span><strong class="mono" style="color:var(--accent);">-${co2SavedT} t/yıl</strong></div>
        <div class="route-mode-pill"><span style="color:var(--ink-3);">Fatura Kazancı</span><strong class="mono">${tlSaved.toLocaleString()} TL/yıl</strong></div>
        <div class="route-mode-pill"><span style="color:var(--ink-3);">Amortisman</span><strong class="mono">~${payback} yıl</strong></div>
      </div>
    `;
  }
}

/* MULTI-SCENARIO COMPARATIVE STUDIO (S0..S3 + PINNED A vs B) */
async function loadMultiScenarios() {
  if (!lastPayload || !$("scenario-cards")) return;
  try {
    const res = await fetch("/api/v1/calculate/scenarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lastPayload)
    });
    if (!res.ok) return;
    const data = await res.json();
    lastMultiScenarios = data.scenarios || [];
    renderScenarioDeck();
  } catch {
    // ignore transient errors
  }
}

function renderScenarioDeck() {
  const wrap = $("scenario-cards");
  if (!wrap || !lastMultiScenarios.length) return;
  wrap.innerHTML = lastMultiScenarios.map(s => {
    const isAct = s.id === activeScenarioId;
    const parisTag = s.paris_compliant
      ? `<span class="tag tag-emerald mono">✓ Paris 2050</span>`
      : `<span class="tag mono">${s.paris_ratio}× Paris</span>`;
    return `
      <button type="button" class="scen-card ${isAct ? "active" : ""}" onclick="applyScenarioCard('${s.id}')">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
          <span style="font-size:11.5px;font-weight:700;color:var(--ink);">${escHtml(lang === "tr" ? s.title_tr : s.title_en)}</span>
          ${parisTag}
        </div>
        <div style="display:flex;align-items:baseline;gap:8px;">
          <span class="scen-num" style="color:${s.id === "baseline" ? "var(--ink)" : "var(--accent)"};">${s.annual_t_co2e.toFixed(2)}</span>
          <span style="font-size:11.5px;color:var(--ink-3);">t/yıl</span>
          ${s.reduction_pct > 0 ? `<span class="delta-pill delta-good">-${s.reduction_pct.toFixed(0)}%</span>` : ""}
        </div>
        <div style="font-size:11px;color:var(--ink-3);line-height:1.4;">${escHtml(s.description_tr)}</div>
        <div class="scen-meta">
          <div><span>25 Yıl Tasarruf</span><strong>${s.cumulative_25yr_saved_t.toFixed(1)} t</strong></div>
          <div><span>Tahmini Kazanç</span><strong>${s.estimated_annual_savings_try.toLocaleString()} TL/yıl</strong></div>
        </div>
      </button>
    `;
  }).join("");
}

function applyScenarioCard(sid) {
  const s = lastMultiScenarios.find(x => x.id === sid);
  if (!s) return;
  activeScenarioId = sid;
  selectedActions = [...(s.applied_action_ids || [])];
  if ($("scen-active-badge")) $("scen-active-badge").textContent = s.title_tr;
  renderScenarioDeck();
  if (selectedActions.length) {
    runWhatIf();
  } else {
    lastWhatIf = null;
    if (lastResult) renderAll(lastResult, null);
  }
  showToast(`${s.title_tr} senaryosu şelale grafiğine yüklendi!`);
}

function pinScenarioA() {
  if (!lastResult) return;
  const curT = lastWhatIf ? lastWhatIf.new_annual_t_co2e : lastResult.total_annual_t_co2e;
  const curSaved = lastWhatIf ? lastWhatIf.saved_annual_t_co2e : 0;
  pinnedScenarioA = {
    label: $("scen-active-badge")?.textContent || "Senaryo A",
    annual_t: curT,
    saved_t: curSaved,
    count: selectedActions.length
  };
  renderPinDiff();
  showToast(`Senaryo A (${curT.toFixed(2)} t) sabitlendi — şimdi başka aksiyon seçip B ile kıyaslayın!`);
}

function renderPinDiff() {
  const box = $("lab-pin-diff");
  if (!box) return;
  if (!pinnedScenarioA || !lastResult) { box.classList.add("hidden"); return; }
  const curT = lastWhatIf ? lastWhatIf.new_annual_t_co2e : lastResult.total_annual_t_co2e;
  const diff = curT - pinnedScenarioA.annual_t;
  const better = diff <= 0;
  box.classList.remove("hidden");
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
      <strong>Senaryo A vs Güncel (B)</strong>
      <span class="mono" style="color:${better ? "var(--accent)" : "var(--rose)"};font-weight:700;">${diff >= 0 ? "+" : ""}${diff.toFixed(2)} t/yıl</span>
    </div>
    <div style="color:var(--ink-3);font-size:11px;">
      A (${escHtml(pinnedScenarioA.label)}): <strong class="mono">${pinnedScenarioA.annual_t.toFixed(2)} t</strong> · B: <strong class="mono">${curT.toFixed(2)} t</strong>
    </div>
  `;
}

function showMapTip(ev, key) {
  const c = TR_CITIES.find(x => x.key === key);
  const wrap = document.querySelector(".tr-map-wrap");
  const tip = $("map-tooltip");
  if (!c || !wrap || !tip) return;
  const rect = wrap.getBoundingClientRect();
  tip.innerHTML = `<strong>${escHtml(c.name)}</strong> (${escHtml(c.region)}) · <span class="mono" style="color:var(--accent);">${c.hdd.toLocaleString()} HDD</span><br/><span style="color:var(--ink-3);">GEPA Güneş: ${c.solar} kWh/m² · Gaz: ${c.ng} m³ · Elektrik: ${c.kwh} kWh</span>`;
  const x = Math.min(rect.width - 235, Math.max(8, ev.clientX - rect.left + 12));
  const y = Math.max(8, ev.clientY - rect.top - 52);
  tip.style.left = `${x}px`;
  tip.style.top = `${y}px`;
  tip.classList.add("show");
}
function hideMapTip() { $("map-tooltip")?.classList.remove("show"); }

function selectTrCity(key) {
  const c = TR_CITIES.find(x => x.key === key);
  if (!c) return;
  activeTrCity = key;
  if ($("tr-city-select")) $("tr-city-select").value = key;
  renderTurkiyeMap();
  if ($("tr-city-badge")) $("tr-city-badge").textContent = `${c.plate ? `${c.plate} · ` : ""}${c.name} · ${c.hdd.toLocaleString()} HDD`;
  if ($("tr-city-note")) $("tr-city-note").textContent = c.note;
  if ($("hero-city-tag")) $("hero-city-tag").textContent = `Bölge: ${c.name} · EVÇED LV`;
  setVal("natural_gas_m3_per_month", c.ng);
  setVal("monthly_kwh", c.kwh);
  setVal("car_km_per_month", c.car);
  setVal("metro_tram_km_per_month", c.metro);
  setVal("bus_km_per_month", c.bus);
  fetchLiveClimate(key);
  showToast(`${c.name} (${c.plate || "TR"}) iklim profili ve canlı hava/AQI verisi yüklendi!`);
}

/* TÜRKİYE NATIONAL LIVE DATA CENTER (DAILY · MONTHLY · ANNUAL) */
async function fetchTurkiyeNationalData() {
  try {
    const res = await fetch("/api/v1/live/turkiye-national");
    if (!res.ok) return;
    nationalData = await res.json();
    renderNationalCenter();
  } catch {
    if ($("nat-kpi-row")) {
      $("nat-kpi-row").innerHTML = `<div class="nat-kpi"><span class="nat-kpi-lbl">Durum</span><strong class="mono">Offline</strong></div>`;
    }
  }
}

function setNationalPeriod(period) {
  nationalPeriod = period;
  ["daily", "monthly", "annual"].forEach(p => $(`seg-nat-${p}`)?.classList.toggle("active", p === period));
  renderNationalCenter();
}

function showNatTip(ev, html) {
  const wrap = $("nat-chart-wrap");
  const tip = $("national-tooltip");
  if (!wrap || !tip) return;
  const rect = wrap.getBoundingClientRect();
  tip.innerHTML = html;
  const x = Math.min(rect.width - 210, Math.max(10, ev.clientX - rect.left + 12));
  const y = Math.max(8, ev.clientY - rect.top - 58);
  tip.style.left = `${x}px`;
  tip.style.top = `${y}px`;
  tip.classList.add("show");
}
function hideNatTip() { $("national-tooltip")?.classList.remove("show"); }

function renderNationalCenter() {
  if (!nationalData) return;
  const s = nationalData.summary || {};
  const srcs = nationalData.sources || {};
  const kpiWrap = $("nat-kpi-row");
  const svg = $("national-svg");
  if (!kpiWrap || !svg) return;

  if ($("nat-source-pill")) {
    const srcLabel = nationalPeriod === "annual"
      ? (srcs.annual || "World Bank")
      : (nationalPeriod === "monthly" ? (srcs.monthly || "Open-Meteo Arşiv") : (srcs.daily || "Open-Meteo Canlı"));
    $("nat-source-pill").textContent = srcLabel.toUpperCase();
  }

  let items = [];
  let unit = "Mt CO₂e";
  let barColor = "var(--accent)";
  let barColor2 = "var(--cyan)";

  if (nationalPeriod === "daily") {
    items = (nationalData.daily || []).map(d => ({
      label: d.label,
      val: d.est_ghg_mt,
      tip: `<strong>${escHtml(d.label)}</strong> · ${d.est_ghg_mt.toFixed(2)} Mt CO₂e/gün<br/><span style=color:var(--ink-3)>EAQI: ${d.avg_eaqi} · PM2.5: ${d.avg_pm25} µg/m³${typeof d.temp_c === "number" ? ` · ${d.temp_c.toFixed(1)}°C` : ""}</span>`
    }));
    unit = "Mt/gün";
    kpiWrap.innerHTML = `
      <div class="nat-kpi"><span class="nat-kpi-lbl">Bugünkü Ulusal Tempo</span><strong class="mono" style="color:var(--accent);">${Number(s.daily_est_ghg_mt || 0).toFixed(2)} Mt</strong><small>Günlük tahmini GHG salımı</small></div>
      <div class="nat-kpi"><span class="nat-kpi-lbl">Ulusal Hava Kalitesi</span><strong class="mono">EAQI ${s.daily_eaqi ?? "—"}</strong><small>PM2.5: ${s.daily_pm25 ?? "—"} µg/m³</small></div>
      <div class="nat-kpi"><span class="nat-kpi-lbl">Canlı Merkez Sıcaklık</span><strong class="mono">${typeof s.daily_temp_c === "number" ? `${s.daily_temp_c.toFixed(1)}°C` : "—"}</strong><small>Isınma / soğutma talep göstergesi</small></div>
      <div class="nat-kpi"><span class="nat-kpi-lbl">NOAA Küresel CO₂</span><strong class="mono" style="color:var(--cyan);">${Number(s.global_co2_ppm || 429).toFixed(2)} ppm</strong><small>Mauna Loa canlı ölçüm</small></div>
    `;
  } else if (nationalPeriod === "monthly") {
    items = (nationalData.monthly || []).map(m => ({
      label: m.label,
      val: m.est_ghg_mt,
      tip: `<strong>${escHtml(m.label)}</strong> · ${m.est_ghg_mt.toFixed(2)} Mt CO₂e/ay<br/><span style=color:var(--ink-3)>Ort. Sıcaklık: ${m.avg_temp_c}°C · HDD: ${m.hdd} · Güneş: ${m.solar_mj_m2} MJ/m²</span>`
    }));
    unit = "Mt/ay";
    barColor = "var(--cyan)";
    barColor2 = "var(--blue)";
    const lastM = (nationalData.monthly || [])[(nationalData.monthly || []).length - 1] || {};
    const peakM = [...(nationalData.monthly || [])].sort((a, b) => b.est_ghg_mt - a.est_ghg_mt)[0] || {};
    kpiWrap.innerHTML = `
      <div class="nat-kpi"><span class="nat-kpi-lbl">Son Ay (${escHtml(s.monthly_label || "")})</span><strong class="mono" style="color:var(--cyan);">${Number(s.monthly_est_ghg_mt || 0).toFixed(2)} Mt</strong><small>Aylık ulusal sera gazı yükü</small></div>
      <div class="nat-kpi"><span class="nat-kpi-lbl">Zirve Kış Ayı</span><strong class="mono" style="color:var(--rose);">${peakM.label || "—"} · ${Number(peakM.est_ghg_mt || 0).toFixed(1)} Mt</strong><small>Isınma talep piki (HDD ${peakM.hdd || 0})</small></div>
      <div class="nat-kpi"><span class="nat-kpi-lbl">Son Ay Ort. Sıcaklık</span><strong class="mono">${lastM.avg_temp_c ?? "—"}°C</strong><small>Gerçek Open-Meteo 12 ay arşivi</small></div>
      <div class="nat-kpi"><span class="nat-kpi-lbl">Son Ay Güneş Işınımı</span><strong class="mono" style="color:var(--amber);">${lastM.solar_mj_m2 ?? "—"} MJ/m²</strong><small>Günlük ortalama güneş enerjisi</small></div>
    `;
  } else {
    items = (nationalData.annual || []).map(a => ({
      label: String(a.year),
      val: a.ghg_mt,
      tip: `<strong>${a.year} (World Bank / EDGAR)</strong><br/>Toplam GHG: <strong>${a.ghg_mt.toFixed(2)} Mt CO₂e</strong><br/>CO₂: ${a.co2_mt.toFixed(2)} Mt · Kişi Başı: ${a.co2_pc_t.toFixed(2)} t`
    }));
    unit = "Mt/yıl";
    barColor = "#10b981";
    barColor2 = "#f59e0b";
    kpiWrap.innerHTML = `
      <div class="nat-kpi"><span class="nat-kpi-lbl">Toplam GHG (${s.latest_year || 2024})</span><strong class="mono" style="color:var(--accent);">${Number(s.annual_ghg_mt || 579.5).toFixed(1)} Mt</strong><small>World Bank / EDGAR AR5</small></div>
      <div class="nat-kpi"><span class="nat-kpi-lbl">Toplam CO₂ (${s.latest_year || 2024})</span><strong class="mono">${Number(s.annual_co2_mt || 460.0).toFixed(1)} Mt</strong><small>Yıllık değişim: ${Number(s.yoy_change_pct || 0) >= 0 ? "+" : ""}${Number(s.yoy_change_pct || 0).toFixed(2)}%</small></div>
      <div class="nat-kpi"><span class="nat-kpi-lbl">Kişi Başı CO₂ / GHG</span><strong class="mono">${Number(s.co2_per_capita_t || 5.38).toFixed(2)} / 6.40 t</strong><small>World Bank CO₂ · TÜİK NIR GHG</small></div>
      <div class="nat-kpi"><span class="nat-kpi-lbl">Ulusal İklim Hedefi</span><strong class="mono" style="color:var(--cyan);">2053 Net Sıfır</strong><small>81 il kapsama · Paris Anlaşması</small></div>
    `;
  }

  if (!items.length) return;
  const W = 860, H = 198, padL = 54, padR = 16, padT = 22, padB = 30;
  const cw = W - padL - padR, ch = H - padT - padB;
  const minVal = Math.min(...items.map(i => i.val));
  const maxVal = Math.max(...items.map(i => i.val)) * 1.12;
  const baseMin = nationalPeriod === "annual" ? Math.max(0, minVal * 0.78) : 0;
  const bw = cw / items.length;

  svg.innerHTML = `
    <defs>
      <linearGradient id="natBarGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${barColor}" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="${barColor2}" stop-opacity="0.38"/>
      </linearGradient>
    </defs>
    ${[0.25, 0.5, 0.75, 1].map(f => {
      const y = padT + ch * (1 - f);
      const tickV = baseMin + (maxVal - baseMin) * f;
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3"/>
              <text x="${padL - 7}" y="${y + 3}" text-anchor="end" font-size="10" fill="var(--ink-3)" class="mono">${tickV >= 100 ? Math.round(tickV) : tickV.toFixed(1)}</text>`;
    }).join("")}
    <text x="${padL}" y="12" font-size="9.5" fill="var(--ink-3)" class="mono">${unit}</text>
    ${items.map((it, idx) => {
      const frac = (it.val - baseMin) / Math.max(0.01, maxVal - baseMin);
      const h = Math.max(6, frac * ch);
      const padX = Math.min(14, bw * 0.18);
      const x = padL + idx * bw + padX;
      const w = Math.max(12, bw - padX * 2);
      const y = padT + ch - h;
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="6"
              fill="url(#natBarGrad)" style="cursor:pointer;"
              onmouseenter="showNatTip(event,'${it.tip.replace(/'/g, "\\'")}')" onmouseleave="hideNatTip()"/>
        <text x="${(x + w / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--ink-2)" class="mono">${it.val >= 100 ? it.val.toFixed(0) : it.val.toFixed(nationalPeriod === "daily" ? 2 : 1)}</text>
        <text x="${(x + w / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--ink-3)">${escHtml(it.label)}</text>
      `;
    }).join("")}
  `;
}

let lastLiveCityName = "Ankara";
let lastLiveTempStr = "";
let sessionStartMs = Date.now();

function updateTopHudText() {
  const hud = $("top-hud-text");
  const totalStr = lastResult ? `${lastResult.total_annual_t_co2e.toFixed(2)} t` : "4.89 t";
  const tempBit = lastLiveTempStr ? ` · ${lastLiveTempStr}` : "";
  if (hud) hud.textContent = `${totalStr}/${lang === "en" ? "yr" : "yıl"} · ${lastLiveCityName}${tempBit}`;
  const miniCity = $("mini-city-pill");
  if (miniCity) {
    const ver = lastResult?.registry_version || "v2024.1";
    miniCity.innerHTML = `EVÇED <span id="side-ver">${escHtml(ver)}</span>`;
  }
}

function initScrollChoreography() {
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, (y / docH) * 100));
      if ($("top-scroll-progress")) $("top-scroll-progress").style.width = `${pct.toFixed(1)}%`;
      $("topbar")?.classList.toggle("scrolled", y > 10);
      $("back-to-top")?.classList.toggle("show", y > 360);
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initLiveEmissionTicker() {
  setInterval(() => {
    const el = $("hero-live-ticker");
    if (!el || !lastResult) return;
    const kgPerSec = lastResult.total_annual_kg_co2e / 31536000;
    const mgPerSec = Math.round(kgPerSec * 1_000_000);
    const elapsedSec = Math.max(1, (Date.now() - sessionStartMs) / 1000);
    const grams = (kgPerSec * 1000 * elapsedSec).toFixed(1);
    el.textContent = lang === "tr"
      ? `${mgPerSec} mg/sn · +${grams} g`
      : `${mgPerSec} mg/s · +${grams} g`;
  }, 500);
}

/* REAL-TIME LIVE CLIMATE TELEMETRY (OPEN-METEO WEATHER/AQI + NOAA MAUNA LOA CO2) */
async function fetchLiveClimate(cityKey = "ankara", showFeedback = false) {
  const key = cityKey || "ankara";
  try {
    const res = await fetch(`/api/v1/live/climate?city=${encodeURIComponent(key)}`);
    if (!res.ok) return;
    const d = await res.json();
    const w = d.weather || {};
    const aq = d.air_quality || {};
    const co2 = d.global_co2 || {};

    lastLiveCityName = d.city_name || key;
    lastLiveTempStr = typeof w.temperature_c === "number" ? `${w.temperature_c.toFixed(1)}°C` : "";
    updateTopHudText();

    if ($("lt-source-tag")) {
      $("lt-source-tag").textContent = d.is_live ? "CANLI TELEMETRİ" : "REFERANS VERİ";
    }
    if ($("lt-co2") && typeof co2.ppm === "number") {
      $("lt-co2").textContent = `${co2.ppm.toFixed(2)} ppm`;
    }
    if ($("lt-city-lbl")) {
      $("lt-city-lbl").textContent = `${d.city_name || key} Canlı`;
    }
    if ($("lt-weather")) {
      const tStr = typeof w.temperature_c === "number" ? `${w.temperature_c.toFixed(1)}°C` : "—";
      if (typeof w.shortwave_radiation_wm2 === "number") {
        $("lt-weather").textContent = `${tStr} · Güneş ${Math.round(w.shortwave_radiation_wm2)} W/m²`;
      } else if (typeof w.humidity_pct === "number") {
        $("lt-weather").textContent = `${tStr} · Nem %${Math.round(w.humidity_pct)}`;
      } else if (typeof w.wind_kmh === "number") {
        $("lt-weather").textContent = `${tStr} · Rüzgar ${w.wind_kmh.toFixed(0)} km/s`;
      } else {
        $("lt-weather").textContent = tStr;
      }
    }
    if ($("lt-aqi")) {
      const aqiVal = aq.european_aqi;
      const pmStr = typeof aq.pm2_5 === "number" ? ` · PM2.5 ${aq.pm2_5.toFixed(1)}` : "";
      const lbl = lang === "tr" ? (aq.aqi_label_tr || "") : (aq.aqi_label_en || "");
      $("lt-aqi").textContent = aqiVal !== null && aqiVal !== undefined
        ? `EAQI ${aqiVal} (${lbl})${pmStr}`
        : "EAQI —";
      $("lt-aqi").style.color = aqiVal <= 40 ? "var(--accent)" : (aqiVal <= 70 ? "var(--amber)" : "var(--rose)");
    }
    if ($("lt-advice")) {
      $("lt-advice").textContent = lang === "tr" ? (d.live_advice_tr || "") : (d.live_advice_en || "");
    }
    if (showFeedback) {
      showToast(`${d.city_name || key} canlı meteoroloji, hava kalitesi ve NOAA CO₂ verileri yenilendi.`);
    }
  } catch {
    if ($("lt-advice")) {
      $("lt-advice").textContent = "Canlı telemetri geçici olarak offline — hesaplama motoru tam çalışıyor.";
    }
  }
}

function renderFlagshipHero(r) {
  const totalT = r.total_annual_t_co2e;
  const kg = r.total_annual_kg_co2e;
  const diff = r.benchmarks.vs_turkiye_avg_pct;

  // Grade calculation (A+ <= 2.0t, A <= 3.0t, B <= 4.8t, C <= 6.4t, D <= 9.0t, F > 9.0t)
  let grade = "B", gColor = "var(--accent)", pillTxt = "DENGELİ BİOSFER";
  if (totalT <= 2.0) { grade = "A+"; gColor = "var(--accent)"; pillTxt = "PARİS 1.5°C UYUMLU"; }
  else if (totalT <= 3.2) { grade = "A"; gColor = "var(--accent)"; pillTxt = "DÜŞÜK EMİSYON"; }
  else if (totalT <= 5.0) { grade = "B"; gColor = "var(--cyan)"; pillTxt = "TR ORT. ALTINDA"; }
  else if (totalT <= 6.4) { grade = "C"; gColor = "var(--amber)"; pillTxt = "ORTA RİSK BANDI"; }
  else if (totalT <= 9.5) { grade = "D"; gColor = "var(--amber)"; pillTxt = "YÜKSEK YOĞUNLUK"; }
  else { grade = "F"; gColor = "var(--rose)"; pillTxt = "KRİTİK EMİSYON"; }

  const gEl = $("hero-grade");
  if (gEl) {
    gEl.textContent = lang === "tr" ? `İKLİM NOTU: ${grade}` : `CLIMATE GRADE: ${grade}`;
    gEl.style.color = gColor;
  }
  if ($("globe-status-pill")) {
    $("globe-status-pill").textContent = pillTxt;
    $("globe-status-pill").style.color = gColor;
  }
  if ($("hero-budget-tag")) $("hero-budget-tag").textContent = `Paris 2050 Bütçesi: ${r.benchmarks.vs_paris_target_ratio}×`;
  const hVs = $("hero-vs-tr");
  if (hVs) {
    hVs.textContent = `${diff >= 0 ? "+" : ""}${diff}% TR Ort.`;
    hVs.className = `delta-pill ${diff <= 0 ? "delta-good" : "delta-bad"}`;
  }

  // Live Category Proportion Bar + Calibrated Paris 2050 Carbon Budget Needle inside Hero
  const shareBar = $("hero-share-bar");
  if (shareBar) {
    shareBar.innerHTML = r.categories
      .filter(c => c.share_pct > 0)
      .map(c => `<div title="${escHtml(t(CAT_KEYS[c.category] || c.category))}: ${c.annual_t_co2e.toFixed(2)} t (${c.share_pct.toFixed(0)}%)" style="width:${c.share_pct}%;background:${CAT_COLORS[c.category]};transition:width 0.35s ease;"></div>`)
      .join("");
  }
  const needle = $("hero-budget-needle");
  if (needle) {
    const pct = Math.max(2, Math.min(98, (totalT / 12.0) * 100));
    needle.style.left = `${pct.toFixed(1)}%`;
  }

  // Real-world physical equivalencies (22 kg/tree/yr; 3.0 m² Arctic sea ice / tCO2e; 0.171 kg/km petrol)
  if ($("eq-trees")) $("eq-trees").textContent = `${Math.round(kg / 22).toLocaleString()} ${lang === "en" ? "trees" : "ağaç"}`;
  if ($("eq-ice")) $("eq-ice").textContent = `${(totalT * 3.0).toFixed(1)} m²`;
  if ($("eq-km")) $("eq-km").textContent = `${Math.round(kg / 0.171).toLocaleString()} km`;

  // AI Climate Coach Live Hotspot Diagnostics
  const sortedCats = [...r.categories].sort((a, b) => b.annual_kg_co2e - a.annual_kg_co2e);
  const topCat = sortedCats[0];
  const top3 = r.recommendations.slice(0, 3);
  const top3Sum = top3.reduce((s, x) => s + x.estimated_saving_t_co2e_year, 0);
  const topAction = top3[0];
  if ($("coach-save-pill")) $("coach-save-pill").textContent = `-${top3Sum.toFixed(2)} t`;
  const coachEl = $("coach-body");
  if (coachEl && topCat) {
    const catName = t(CAT_KEYS[topCat.category] || topCat.category);
    const treesSaved = Math.round((top3Sum * 1000) / 22);
    const actTitle = topAction ? (lang === "tr" ? topAction.title_tr : topAction.title_en) : "";
    coachEl.innerHTML = lang === "tr"
      ? `En büyük emisyon sürücünüz <strong>${catName} (%${topCat.share_pct.toFixed(0)} · ${topCat.annual_t_co2e.toFixed(2)} t)</strong>. ${topAction ? `Öncelikli hamle: <strong>${actTitle}</strong> (-${topAction.estimated_saving_t_co2e_year.toFixed(2)} t/yıl). ` : ""}İlk 3 aksiyonla yıllık <strong>${top3Sum.toFixed(2)} t CO₂e</strong> (≈ ${treesSaved} yetişkin ağaç) tasarruf edebilirsiniz.`
      : `Your #1 hotspot is <strong>${catName} (${topCat.share_pct.toFixed(0)}% · ${topCat.annual_t_co2e.toFixed(2)} t)</strong>. ${topAction ? `Top lever: <strong>${actTitle}</strong> (-${topAction.estimated_saving_t_co2e_year.toFixed(2)} t/yr). ` : ""}Top 3 actions save <strong>${top3Sum.toFixed(2)} t CO₂e/yr</strong> (≈ ${treesSaved} trees).`;
  }
}

function applyTop3WhatIf() {
  if (!lastResult || !lastResult.recommendations.length) { switchView("whatif"); return; }
  selectedActions = lastResult.recommendations.slice(0, 3).map(x => x.id);
  switchView("whatif");
  runWhatIf();
  showToast("En yüksek etkili 3 aksiyon What-If Şelalesine uygulandı!");
}

/* INTERACTIVE 2026-2050 TRAJECTORY & 12-MONTH SEASONALITY STUDIO */
function setTrajMode(mode) {
  trajMode = mode;
  $("seg-traj-2050")?.classList.toggle("active", mode === "2050");
  $("seg-traj-season")?.classList.toggle("active", mode === "season");
  if ($("traj-title")) {
    $("traj-title").textContent = mode === "2050"
      ? "2026–2050 Kümülatif Karbon Yörüngesi"
      : "12 Aylık Türkiye Mevsimsel Emisyon Profili";
  }
  if ($("traj-sub")) {
    $("traj-sub").textContent = mode === "2050"
      ? "Mevcut rotanız vs optimize What-If rotanız ve Paris 1.5°C koridoru (fareyle yıl seçin)."
      : "Kış doğalgaz/kömür ısınması ve yaz klima elektriği dalgalanması (fareyle ay seçin).";
  }
  if (lastResult) renderTrajectoryChart(lastResult);
}

function renderTrajectoryChart(r) {
  const svg = $("traj-svg");
  const tip = $("traj-tooltip");
  if (!svg || !r) return;
  const W = 560, H = 196, padL = 44, padR = 18, padT = 18, padB = 28;
  const cw = W - padL - padR, ch = H - padT - padB;

  if (trajMode === "season") {
    const months = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
    const heat = (r.categories.find(c => c.category === "heating")?.annual_kg_co2e || 0) / 12;
    const elec = (r.categories.find(c => c.category === "electricity")?.annual_kg_co2e || 0) / 12;
    const base = Math.max(10, r.total_monthly_kg_co2e - heat - elec);
    const hW = [2.1, 1.9, 1.5, 0.9, 0.3, 0.1, 0.1, 0.1, 0.2, 0.7, 1.4, 2.0];
    const eW = [1.05, 1.0, 0.95, 0.9, 0.9, 1.05, 1.28, 1.30, 1.0, 0.9, 0.95, 1.05];
    const vals = months.map((m, i) => ({
      m,
      kg: base + heat * hW[i] + elec * eW[i],
      heatKg: heat * hW[i],
      elecKg: elec * eW[i]
    }));
    const maxV = Math.max(...vals.map(v => v.kg), 100) * 1.15;
    const bw = cw / 12;
    svg.innerHTML = `
      <defs>
        <linearGradient id="seaBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)"/>
          <stop offset="100%" stop-color="var(--accent-2)" stop-opacity="0.45"/>
        </linearGradient>
      </defs>
      ${[0.25, 0.5, 0.75, 1].map(f => {
        const y = padT + ch * (1 - f);
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3"/>
                <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9.5" fill="var(--ink-3)" class="mono">${Math.round(maxV * f)}</text>`;
      }).join("")}
      ${vals.map((v, i) => {
        const h = Math.max(4, (v.kg / maxV) * ch);
        const x = padL + i * bw + 6;
        const y = padT + ch - h;
        return `
          <rect x="${x}" y="${y}" width="${bw - 12}" height="${h}" rx="5" fill="url(#seaBarGrad)" style="cursor:pointer;transition:opacity 0.15s;"
                onmouseenter="showTrajTip(event,'<strong>${v.m}</strong> · ${v.kg.toFixed(0)} kg CO₂e<br/><span style=color:var(--ink-3)>Isınma: ${v.heatKg.toFixed(0)} kg · Elektrik: ${v.elecKg.toFixed(0)} kg</span>')"
                onmouseleave="hideTrajTip()"/>
          <text x="${x + (bw - 12) / 2}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--ink-3)">${v.m}</text>
        `;
      }).join("")}
    `;
    return;
  }

  // 2026..2050 Cumulative Trajectory (25 years)
  const years = Array.from({ length: 25 }, (_, i) => 2026 + i);
  const top3Sum = r.recommendations.slice(0, 3).reduce((s, x) => s + x.estimated_saving_t_co2e_year, 0);
  const optAnnual = Math.max(0.6, r.total_annual_t_co2e - top3Sum);
  const bau = years.map((yr, i) => r.total_annual_t_co2e * (i + 1));
  const opt = years.map((yr, i) => optAnnual * (i + 1));
  const paris = years.map((yr, i) => 2.0 * (i + 1));
  const maxY = Math.max(bau[bau.length - 1], paris[paris.length - 1], 30) * 1.1;

  const xOf = (i) => padL + (i / (years.length - 1)) * cw;
  const yOf = (v) => padT + ch - (v / maxY) * ch;
  const pathOf = (arr) => arr.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
  const bauPath = pathOf(bau);
  const optPath = pathOf(opt);
  const parisPath = pathOf(paris);
  const bauArea = `${bauPath} L${xOf(24).toFixed(1)},${(padT + ch).toFixed(1)} L${xOf(0).toFixed(1)},${(padT + ch).toFixed(1)} Z`;
  const optArea = `${optPath} L${xOf(24).toFixed(1)},${(padT + ch).toFixed(1)} L${xOf(0).toFixed(1)},${(padT + ch).toFixed(1)} Z`;

  svg.innerHTML = `
    <defs>
      <linearGradient id="bauGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--rose)" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="var(--rose)" stop-opacity="0.0"/>
      </linearGradient>
      <linearGradient id="optGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.0"/>
      </linearGradient>
    </defs>
    ${[0.25, 0.5, 0.75, 1].map(f => {
      const y = padT + ch * (1 - f);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3"/>
              <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9.5" fill="var(--ink-3)" class="mono">${Math.round(maxY * f)}t</text>`;
    }).join("")}
    <path d="${bauArea}" fill="url(#bauGrad)"/>
    <path d="${optArea}" fill="url(#optGrad)"/>
    <path d="${bauPath}" fill="none" stroke="var(--rose)" stroke-width="2.2" stroke-linecap="round"/>
    <path d="${optPath}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/>
    <path d="${parisPath}" fill="none" stroke="var(--blue)" stroke-width="1.6" stroke-dasharray="5 4"/>
    ${[0, 6, 12, 18, 24].map(i => `<text x="${xOf(i)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--ink-3)" class="mono">${years[i]}</text>`).join("")}
    ${(() => {
      const yBau = Math.max(padT + 11, yOf(bau[24]) - 6);
      const yOpt = Math.max(yBau + 15, Math.min(padT + ch - 20, yOf(opt[24]) - 5));
      const yPar = Math.max(yOpt + 14, Math.min(padT + ch - 4, yOf(paris[24]) + 13));
      return `
        <text x="${W - padR - 4}" y="${yBau.toFixed(1)}" text-anchor="end" font-size="10" font-weight="700" fill="var(--rose)" class="mono">Mevcut: ${bau[24].toFixed(0)}t</text>
        <text x="${W - padR - 4}" y="${yOpt.toFixed(1)}" text-anchor="end" font-size="10" font-weight="700" fill="var(--accent)" class="mono">Optimize: ${opt[24].toFixed(0)}t</text>
        <text x="${W - padR - 4}" y="${yPar.toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--blue)" class="mono">Paris 1.5°C: 50t</text>
      `;
    })()}
    ${years.map((yr, i) => {
      const saved = bau[i] - opt[i];
      return `<rect x="${(xOf(i) - cw / 50).toFixed(1)}" y="${padT}" width="${(cw / 24).toFixed(1)}" height="${ch}" fill="transparent" style="cursor:crosshair;"
        onmouseenter="showTrajTip(event,'<strong>${yr} (Kümülatif)</strong><br/>Mevcut: <span style=color:var(--rose)>${bau[i].toFixed(1)} t</span> · Optimize: <span style=color:var(--accent)>${opt[i].toFixed(1)} t</span><br/>Tasarruf: <strong>${saved.toFixed(1)} t CO₂e</strong>')"
        onmouseleave="hideTrajTip()"/>`;
    }).join("")}
  `;
  if (tip) tip.classList.remove("show");
}

function showTrajTip(ev, html) {
  const wrap = $("traj-wrap");
  const tip = $("traj-tooltip");
  if (!wrap || !tip) return;
  const rect = wrap.getBoundingClientRect();
  tip.innerHTML = html;
  const x = Math.min(rect.width - 190, Math.max(10, ev.clientX - rect.left + 12));
  const y = Math.max(8, ev.clientY - rect.top - 58);
  tip.style.left = `${x}px`;
  tip.style.top = `${y}px`;
  tip.classList.add("show");
}
function hideTrajTip() { $("traj-tooltip")?.classList.remove("show"); }

/* RECONLAB 60FPS PHONG-SHADED 3D GEODESIC BIOSPHERE CORE & GYRO RINGS (ZERO SCROLL JANK) */
function initCarbonGlobe() {
  const canvas = $("hero-3d-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true }) || canvas.getContext("2d");
  if (!ctx) return;

  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  });
  const baseFaces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
  ];
  const verts = rawVerts.slice();
  const midCache = new Map();
  const midPt = (a, b) => {
    const k = a < b ? `${a}_${b}` : `${b}_${a}`;
    if (midCache.has(k)) return midCache.get(k);
    const va = verts[a], vb = verts[b];
    const mx = (va[0] + vb[0]) * 0.5, my = (va[1] + vb[1]) * 0.5, mz = (va[2] + vb[2]) * 0.5;
    const l = Math.hypot(mx, my, mz) || 1;
    const idx = verts.length;
    verts.push([mx / l, my / l, mz / l]);
    midCache.set(k, idx);
    return idx;
  };
  const faces = [];
  baseFaces.forEach(([a, b, c]) => {
    const ab = midPt(a, b), bc = midPt(b, c), ca = midPt(c, a);
    faces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
  });

  const rings = [
    { r: 1.32, tx: 1.08, tz: 0.28, speed: 0.72, tone: "lime" },
    { r: 1.48, tx: -0.92, tz: -0.44, speed: -0.54, tone: "emerald" },
    { r: 1.62, tx: 0.46, tz: 0.86, speed: 0.36, tone: "muted" }
  ];
  const comets = [
    { ring: 0, ang: 0.3, speed: 1.65, col: "#C4FF33" },
    { ring: 0, ang: 3.4, speed: 1.65, col: "#34D399" },
    { ring: 1, ang: 1.7, speed: -1.35, col: "#38BDF8" },
    { ring: 1, ang: 4.8, speed: -1.35, col: "#C4FF33" }
  ];

  let rotY = 0, rotX = 0.26, targetRotX = 0.26, targetVelY = 0.55;
  let visible = true, lastTs = 0;
  let dragging = false, dragLastX = 0, dragLastY = 0;

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = Boolean(entries[0]?.isIntersecting);
    }, { threshold: 0.05 }).observe(canvas);
  }

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragLastX;
    const dy = e.clientY - dragLastY;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
    rotY += dx * 0.014;
    targetRotX = Math.max(-0.65, Math.min(0.85, targetRotX + dy * 0.01));
    rotX = targetRotX;
  });
  const endHeroDrag = () => { dragging = false; };
  canvas.addEventListener("pointerup", endHeroDrag);
  canvas.addEventListener("pointercancel", endHeroDrag);

  const spotlightEl = $("hero-spotlight");
  if (spotlightEl) {
    spotlightEl.addEventListener("mousemove", (e) => {
      if (dragging) return;
      const r = spotlightEl.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width)) - 0.5;
      const ny = ((e.clientY - r.top) / Math.max(1, r.height)) - 0.5;
      targetRotX = 0.26 + ny * 0.45;
      targetVelY = 0.55 + nx * 1.05;
    }, { passive: true });
    spotlightEl.addEventListener("mouseleave", () => {
      if (dragging) return;
      targetRotX = 0.26;
      targetVelY = 0.55;
    }, { passive: true });
  }

  function renderFrame(ts) {
    requestAnimationFrame(renderFrame);
    if (!visible || document.hidden) { lastTs = ts; return; }
    const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = canvas.clientWidth || 184;
    const ch = canvas.clientHeight || 136;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    rotX += (targetRotX - rotX) * 0.08;
    if (!dragging) rotY += targetVelY * dt;

    const cx = cw * 0.5, cy = ch * 0.5, R = Math.min(cw, ch) * 0.285;
    const total = displayedTotal || 4.89;
    const coreRgb = total <= 3.5 ? [52, 211, 153] : (total <= 6.5 ? [16, 185, 129] : [245, 158, 11]);
    const rimHex = total <= 3.5 ? "#C4FF33" : (total <= 6.5 ? "#34D399" : "#FBBF24");

    const aura = ctx.createRadialGradient(cx, cy, R * 0.15, cx, cy, R * 1.9);
    aura.addColorStop(0, `rgba(${coreRgb[0]}, ${coreRgb[1]}, ${coreRgb[2]}, 0.24)`);
    aura.addColorStop(0.55, "rgba(196, 255, 51, 0.08)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, cw, ch);

    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

    const proj = verts.map(([vx, vy, vz]) => {
      const x1 = vx * cosY - vz * sinY;
      const z1 = vx * sinY + vz * cosY;
      const y2 = vy * cosX - z1 * sinX;
      const z2 = vy * sinX + z1 * cosX;
      const persp = 3.2 / (3.2 - z2 * 0.55);
      return [cx + x1 * R * persp, cy + y2 * R * persp, z2, x1, y2];
    });

    const light = [-0.48, -0.58, 0.66];
    const drawFaces = [];
    for (let i = 0; i < faces.length; i++) {
      const [a, b, c] = faces[i];
      const pa = proj[a], pb = proj[b], pc = proj[c];
      const ux = pb[0] - pa[0], uy = pb[1] - pa[1];
      const vx = pc[0] - pa[0], vy = pc[1] - pa[1];
      if (ux * vy - uy * vx > 0) continue;
      const nx = (pa[3] + pb[3] + pc[3]) / 3;
      const ny = (pa[4] + pb[4] + pc[4]) / 3;
      const nz = (pa[2] + pb[2] + pc[2]) / 3;
      const diff = Math.max(0.08, nx * light[0] + ny * light[1] + nz * light[2]);
      const spec = Math.pow(Math.max(0, nz), 6) * 0.35;
      drawFaces.push({ z: nz, pa, pb, pc, diff, spec });
    }
    drawFaces.sort((a, b) => a.z - b.z);

    for (const f of drawFaces) {
      const r = Math.min(255, Math.round(14 + coreRgb[0] * f.diff * 0.72 + 196 * f.spec));
      const g = Math.min(255, Math.round(20 + coreRgb[1] * f.diff * 0.78 + 255 * f.spec));
      const b = Math.min(255, Math.round(28 + coreRgb[2] * f.diff * 0.72 + 80 * f.spec));
      ctx.beginPath();
      ctx.moveTo(f.pa[0], f.pa[1]);
      ctx.lineTo(f.pb[0], f.pb[1]);
      ctx.lineTo(f.pc[0], f.pc[1]);
      ctx.closePath();
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.88)`;
      ctx.fill();
      ctx.strokeStyle = `rgba(196, 255, 51, ${(0.12 + f.diff * 0.24).toFixed(2)})`;
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }

    rings.forEach((rg, rIdx) => {
      const spin = rotY * rg.speed;
      const cX = Math.cos(rg.tx), sX = Math.sin(rg.tx);
      const cZ = Math.cos(rg.tz + spin * 0.25), sZ = Math.sin(rg.tz + spin * 0.25);
      ctx.beginPath();
      for (let s = 0; s <= 44; s++) {
        const a = (s / 44) * Math.PI * 2 + spin;
        const rx0 = Math.cos(a) * rg.r, ry0 = 0, rz0 = Math.sin(a) * rg.r;
        const y1 = ry0 * cX - rz0 * sX;
        const x2 = rx0 * cZ - y1 * sZ;
        const y2 = rx0 * sZ + y1 * cZ;
        const sx = cx + x2 * R, sy = cy + y2 * R;
        if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = rg.tone === "lime"
        ? "rgba(196, 255, 51, 0.38)"
        : (rg.tone === "emerald" ? "rgba(52, 211, 153, 0.32)" : "rgba(255, 255, 255, 0.14)");
      ctx.lineWidth = rg.tone === "muted" ? 0.8 : 1.15;
      ctx.stroke();

      comets.filter(c => c.ring === rIdx).forEach(cm => {
        cm.ang += cm.speed * dt;
        const rx0 = Math.cos(cm.ang) * rg.r, rz0 = Math.sin(cm.ang) * rg.r;
        const y1 = -rz0 * sX;
        const x2 = rx0 * cZ - y1 * sZ;
        const y2 = rx0 * sZ + y1 * cZ;
        const sx = cx + x2 * R, sy = cy + y2 * R;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = cm.col || rimHex;
        ctx.shadowColor = cm.col || rimHex;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    });
  }
  requestAnimationFrame(renderFrame);
}

/* RECONLAB CINEMATIC STUDIO LAUNCH VEIL (ONCE PER SESSION, INSTANT SKIP) */
let _introDismissed = false;
function dismissCinematicIntro() {
  if (_introDismissed) return;
  _introDismissed = true;
  const el = $("cinematic-intro");
  if (!el || el.hidden) return;
  el.classList.add("is-exit");
  try { sessionStorage.setItem("karbontr_intro_seen_v8", "1"); } catch {}
  setTimeout(() => { el.hidden = true; }, 460);
}

function initCinematicIntro() {
  const el = $("cinematic-intro");
  if (!el) return;
  try {
    if (sessionStorage.getItem("karbontr_intro_seen_v8") === "1") {
      el.hidden = true;
      return;
    }
    sessionStorage.setItem("karbontr_intro_seen_v8", "1");
  } catch {}
  el.hidden = false;
  setTimeout(dismissCinematicIntro, 1380);
}

/* STAGGERED GPU VIEW ENTRANCE CHOREOGRAPHY (ZERO SCROLL JANK) */
function triggerViewCascade(viewId) {
  const root = $(viewId);
  if (!root) return;
  const items = root.querySelectorAll(":scope > section, :scope > .card, :scope > .acad-hero, :scope > .studio-grid > *, :scope > .acad-grid > *, :scope > .kpi-grid > *");
  items.forEach((el, idx) => {
    el.style.setProperty("--stagger-i", String(Math.min(idx, 8)));
    el.classList.remove("rl-rise-in");
    void el.offsetWidth;
    el.classList.add("rl-rise-in");
  });
}

/* LINEAR / STRIPE MOUSE-TRACKING SPOTLIGHT GLOW */
function initCardSpotlights() {
  document.addEventListener("mousemove", (e) => {
    const card = e.target.closest?.(".card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, { passive: true });
}

/* LIVE IN-APP SUS USABILITY & C4 USEFULNESS USER STUDY (PROPOSAL C4 & C6) */
const SUS_QUESTIONS = [
  { key: "q1", tr: "1. Bu karbon ayak izi sistemini düzenli olarak kullanmak isterim.", en: "1. I think that I would like to use this system frequently." },
  { key: "q2", tr: "2. Sistemi gereksiz yere karmaşık buldum.", en: "2. I found the system unnecessarily complex." },
  { key: "q3", tr: "3. Sistemin kullanımının kolay olduğunu düşündüm.", en: "3. I thought the system was easy to use." },
  { key: "q4", tr: "4. Bu sistemi kullanabilmek için teknik bir kişinin desteğine ihtiyaç duyarım.", en: "4. I think I would need technical support to use this system." },
  { key: "q5", tr: "5. Sistemdeki çeşitli işlevlerin (What-If, Harita, Döküm, PDF) iyi bütünleştirildiğini gördüm.", en: "5. I found the various functions in this system were well integrated." },
  { key: "q6", tr: "6. Sistemde çok fazla tutarsızlık olduğunu düşündüm.", en: "6. I thought there was too much inconsistency in this system." },
  { key: "q7", tr: "7. Çoğu insanın bu sistemi çok çabuk kullanmayı öğreneceğini düşünüyorum.", en: "7. I would imagine that most people would learn to use this system very quickly." },
  { key: "q8", tr: "8. Sistemi kullanmayı çok hantal/zahmetli buldum.", en: "8. I found the system very cumbersome to use." },
  { key: "q9", tr: "9. Sistemi kullanırken kendimi çok güvende ve rahat hissettim.", en: "9. I felt very confident using the system." },
  { key: "q10", tr: "10. Bu sistemi kullanmaya başlamadan önce çok fazla şey öğrenmem gerekti.", en: "10. I needed to learn a lot of things before I could get going with this system." },
  { key: "recommendation_usefulness", tr: "C4. Azaltım önerileri ve What-If simülatörü karar vermemde faydalı oldu.", en: "C4. The ranked recommendations and What-If simulator were useful." },
  { key: "transparency_rating", tr: "C3. Formüllerin, EVÇED kaynaklarının ve belirsizlik bandının gösterilmesi güven verdi.", en: "C3. Seeing exact formulas, EVÇED sources, and uncertainty bands built trust." },
  { key: "kvkk_comfort", tr: "C7. Anonim mod ve KVKK veri indirme/silme seçenekleri gizlilik açısından tatmin edici.", en: "C7. Anonymous mode and KVKK export/delete controls satisfied my privacy expectations." }
];
const susAnswers = {
  q1: 5, q2: 1, q3: 5, q4: 1, q5: 5, q6: 1, q7: 5, q8: 1, q9: 5, q10: 1,
  recommendation_usefulness: 5, transparency_rating: 5, kvkk_comfort: 5
};

function renderAcademicView_susHook() {
  loadSusSummary();
  renderSusQuestions();
}

function renderSusQuestions() {
  const el = $("sus-q-list");
  if (!el) return;
  el.innerHTML = SUS_QUESTIONS.map(q => `
    <div class="sus-q-row">
      <div class="sus-q-text">${lang === "tr" ? q.tr : q.en}</div>
      <div class="likert-group" role="radiogroup" aria-label="${q.key}">
        ${[1, 2, 3, 4, 5].map(v => `
          <button type="button" class="likert-btn ${susAnswers[q.key] === v ? "active" : ""}" onclick="setSusAnswer('${q.key}', ${v})">${v}</button>
        `).join("")}
      </div>
    </div>
  `).join("");
}

function setSusAnswer(key, val) {
  susAnswers[key] = val;
  renderSusQuestions();
}

function toggleSusForm() {
  const wrap = $("sus-form-wrap");
  if (!wrap) return;
  const willShow = wrap.classList.contains("hidden");
  wrap.classList.toggle("hidden", !willShow);
  if (willShow) {
    renderSusQuestions();
    wrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function openSusForm() {
  const wrap = $("sus-form-wrap");
  if (wrap) {
    wrap.classList.remove("hidden");
    renderSusQuestions();
    setTimeout(() => $("sus-study-card")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }
}

function paintSusSummary(s) {
  if (!s) return;
  if ($("sus-stat-n")) $("sus-stat-n").textContent = `${s.count} / ${s.target_sample_size}`;
  if ($("sus-stat-mean")) $("sus-stat-mean").textContent = s.mean_sus !== null && s.mean_sus !== undefined ? `${s.mean_sus.toFixed(1)}` : "—";
  if ($("sus-stat-c4")) $("sus-stat-c4").textContent = s.c4_usefulness_high_pct !== null && s.c4_usefulness_high_pct !== undefined ? `%${s.c4_usefulness_high_pct.toFixed(0)}` : "—";
  if ($("sus-stat-kvkk")) {
    const avg = (s.mean_transparency && s.mean_kvkk_comfort)
      ? ((s.mean_transparency + s.mean_kvkk_comfort) / 2).toFixed(2)
      : "—";
    $("sus-stat-kvkk").textContent = avg === "—" ? "—" : `${avg} / 5`;
  }
}

async function loadSusSummary() {
  try {
    const res = await fetch("/api/v1/study/summary");
    if (res.ok) paintSusSummary(await res.json());
  } catch {
    // ignore
  }
}

async function submitSusSurvey() {
  const payload = {
    ...susAnswers,
    role_group: $("sus-role")?.value || "student",
    language: lang,
    comment: ($("sus-comment")?.value || "").trim()
  };
  try {
    const res = await fetch("/api/v1/study/sus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) { showToast(data.detail || "Anket gönderilemedi."); return; }
    paintSusSummary(data.summary);
    if ($("sus-result-msg")) {
      $("sus-result-msg").textContent = `Teşekkürler (${data.participant_code})! Hesaplanan SUS Skorunuz: ${data.sus_score.toFixed(1)} / 100 · ${data.grade}`;
    }
    if ($("sus-comment")) $("sus-comment").value = "";
    showToast(`Anonim SUS yanıtınız kaydedildi: ${data.sus_score.toFixed(1)} / 100!`);
  } catch {
    showToast("Sunucuya bağlanılamadı.");
  }
}

/* KARBONAI v8 NEURAL CLIMATE COPILOT (3D STUDIO SYNC + 4 PERSONAS + REASONING TRACE + VOICE) */
let aiHistory = [];
let aiActionStore = [];
let aiTextStore = [];
let aiSpeechRec = null;
let aiPersona = "scientist";

const AI_PERSONA_LABELS = {
  scientist: "Mod: Bilim İnsanı · Sıfır Halüsinasyon",
  coach: "Mod: İklim Koçu · Aksiyon Odaklı",
  finance: "Mod: Finansal Analist · TL & SKDM ROI",
  jury: "Mod: Bilimsel Denetim · Akademik Kanıt & LOOCV"
};

function setAiPersona(p) {
  if (!AI_PERSONA_LABELS[p]) return;
  aiPersona = p;
  document.querySelectorAll("#ai-persona-pills .fpill-ai").forEach(b => b.classList.toggle("active", b.dataset.p === p));
  if ($("ai-studio-persona-lbl")) $("ai-studio-persona-lbl").textContent = AI_PERSONA_LABELS[p];
  showToast(`KarbonAI v8 uzman modu: ${AI_PERSONA_LABELS[p]}`);
}

function formatAiMarkdown(raw) {
  let safe = escHtml(raw || "");
  safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  safe = safe.replace(/`([^`]+)`/g, '<code class="mono" style="font-size:11.5px;padding:1px 5px;border-radius:5px;background:var(--bg-surface-solid);border:1px solid var(--border);">$1</code>');
  safe = safe.replace(/\n/g, "<br/>");
  return safe;
}

function toggleAiWide() {
  $("ai-panel")?.classList.toggle("wide");
}

function exportAiChat() {
  if (!aiHistory.length) { showToast("Henüz dışa aktarılacak sohbet mesajı yok."); return; }
  const md = [
    "# KarbonAI v8 Neural Sohbet Dökümü",
    `Tarih: ${new Date().toLocaleString("tr-TR")}`,
    "",
    ...aiHistory.map(m => `### ${m.role === "user" ? "Kullanıcı" : "KarbonAI v8"}\n${m.content}\n`)
  ].join("\n");
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "karbonai-v8-sohbet.md"; a.click();
  URL.revokeObjectURL(url);
  showToast("KarbonAI sohbeti Markdown (.md) olarak indirildi!");
}

async function copyAiText(idx) {
  const txt = aiTextStore[idx];
  if (!txt) return;
  try {
    await navigator.clipboard.writeText(txt);
    showToast("AI yanıtı panoya kopyalandı!");
  } catch {
    showToast("Pano erişimi izni verilmedi.");
  }
}

function speakAiText(idx) {
  const txt = aiTextStore[idx];
  if (!txt || !window.speechSynthesis) {
    showToast("Tarayıcı sesli okuma (TTS) desteklemiyor.");
    return;
  }
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    return;
  }
  const clean = txt.replace(/[*`#•]/g, " ").replace(/\s+/g, " ").trim();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = lang === "tr" ? "tr-TR" : "en-US";
  u.rate = 1.05;
  window.speechSynthesis.speak(u);
}

function syncAiAuthGate(_signedIn) {
  // KarbonAI v8 is unlocked for all users (anonymous and signed-in alike)
  $("ai-lock-gate")?.classList.add("hidden");
  $("ai-msgs")?.classList.remove("hidden");
  $("ai-chips")?.classList.remove("hidden");
  $("ai-input-bar")?.classList.remove("hidden");
  $("ai-clear-btn")?.classList.remove("hidden");
  $("ai-export-btn")?.classList.remove("hidden");
  $("ai-studio-lock")?.classList.add("hidden");
  $("ai-studio-msgs")?.classList.remove("hidden");
  $("ai-studio-input-bar")?.classList.remove("hidden");
}

function toggleAiPanel(forceState) {
  const panel = $("ai-panel");
  if (!panel) return;
  const open = typeof forceState === "boolean" ? forceState : !panel.classList.contains("open");
  if (open && window.innerWidth <= 860) toggleSidebar(false);
  panel.classList.toggle("open", open);
  document.body.classList.toggle("mobile-ai-open", open && window.innerWidth <= 860);
  syncAiAuthGate(Boolean(authToken));
  if (open) {
    if (!aiHistory.length && !$("ai-msgs")?.children.length) renderAiWelcome();
    if (window.innerWidth > 860) {
      setTimeout(() => $("ai-input")?.focus(), 80);
    } else {
      syncMobileAiViewport();
    }
  } else {
    panel.style.height = "";
    panel.style.top = "";
  }
}

function syncMobileAiViewport() {
  const panel = $("ai-panel");
  if (!panel || !panel.classList.contains("open") || window.innerWidth > 860) return;
  if (window.visualViewport) {
    const vh = Math.max(260, Math.round(window.visualViewport.height - 16));
    const topOff = Math.max(8, Math.round(window.visualViewport.offsetTop + 8));
    panel.style.top = `${topOff}px`;
    panel.style.height = `${vh}px`;
    panel.style.bottom = "auto";
    const msgs = $("ai-msgs");
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  }
}
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", syncMobileAiViewport);
  window.visualViewport.addEventListener("scroll", syncMobileAiViewport);
}

function renderAiWelcome() {
  const name = (authUser?.display_name || authUser?.email?.split("@")[0] || "").split(" ")[0];
  const hello = name ? `Merhaba **${name}**!` : "Merhaba!";
  const totalStr = lastResult ? `${lastResult.total_annual_t_co2e.toFixed(2)} t CO₂e/yıl` : "canlı profiliniz";
  const welcomeHtml = `
    <div class="ai-bubble assistant">
      ${formatAiMarkdown(`${hello} Ben **KarbonAI v8 Neural**, **25 niyetli BM25 ML + 6 uzman analiz motoru + 3D Biyosfer Komuta Ajanı** ile çalışan kişisel iklim zekânım.\n• Ekrandaki **${totalStr}** profilini ve 81 il canlı verilerini anlık okuyorum.\n• **Togg EV & Isı Pompası 10 yıl ROI**, **Orman Dengeleme**, **Protein-Karbon Beslenme**, **AB SKDM Vergi**, **Uçuş Bütçesi** veya **"3D Biyosfer gezegenini göster"** diyebilirsin!`)}
    </div>
  `;
  if ($("ai-msgs")) $("ai-msgs").innerHTML = welcomeHtml;
  if ($("ai-studio-msgs")) $("ai-studio-msgs").innerHTML = welcomeHtml;
}

function resetAiChat() {
  aiHistory = [];
  aiActionStore = [];
  aiTextStore = [];
  if (window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
  renderAiWelcome();
}

function appendAiBubble(role, text, extras = null) {
  const targets = [$("ai-msgs"), $("ai-studio-msgs")].filter(Boolean);
  if (!targets.length) return;
  let html = formatAiMarkdown(text);

  if (extras && Array.isArray(extras.bars) && extras.bars.length) {
    html += `<div class="ai-bars-box">${extras.bars.map(b => `
      <div class="ai-bar-row">
        <div class="ai-bar-top"><span>${escHtml(b.label)}</span><strong class="mono" style="color:${b.color || "var(--accent)"};">${escHtml(b.value)}</strong></div>
        <div class="ai-bar-track"><div class="ai-bar-fill" style="width:${Math.max(4, Math.min(100, Number(b.pct || 0)))}%;background:${b.color || "var(--accent)"};"></div></div>
      </div>`).join("")}</div>`;
  }
  if (extras && Array.isArray(extras.metrics) && extras.metrics.length) {
    html += `<div class="ai-metrics-row">${extras.metrics.map(m =>
      `<span class="ai-metric-chip"><span>${escHtml(m.label)}:</span><strong>${escHtml(m.value)}</strong></span>`
    ).join("")}</div>`;
  }
  if (extras && Array.isArray(extras.actions) && extras.actions.length) {
    html += `<div class="ai-actions-row">${extras.actions.map(act => {
      const idx = aiActionStore.push(act) - 1;
      return `<button type="button" class="btn-primary btn-emerald" style="height:30px;font-size:11px;padding:0 11px;" onclick="executeAiAction(${idx})">${escHtml(act.label)}</button>`;
    }).join("")}</div>`;
  }
  if (extras && Array.isArray(extras.reasoning) && extras.reasoning.length) {
    html += `
      <details class="ai-reasoning-box">
        <summary>Akıl Yürütme Zinciri (${extras.reasoning.length} doğrulama adımı) ▾</summary>
        <ul>${extras.reasoning.map(step => `<li>${formatAiMarkdown(step)}</li>`).join("")}</ul>
      </details>`;
  }
  if (role === "assistant") {
    const tIdx = aiTextStore.push(text || "") - 1;
    const eng = extras?.engine ? extras.engine.replace("karbonai-", "") : "v8";
    const conf = typeof extras?.confidence === "number" ? ` · %${Math.round(extras.confidence * 100)}` : "";
    html += `
      <div class="ai-bubble-meta">
        <span class="mono">KarbonAI v8 · ${escHtml(eng)}${conf}</span>
        <span class="ai-meta-btns">
          <button type="button" class="ai-mini-btn" onclick="copyAiText(${tIdx})" title="Yanıtı Kopyala">Kopyala</button>
          <button type="button" class="ai-mini-btn" onclick="speakAiText(${tIdx})" title="Türkçe Sesli Dinle / Durdur">Dinle</button>
        </span>
      </div>`;
  }
  targets.forEach(box => {
    const div = document.createElement("div");
    div.className = `ai-bubble ${role}`;
    div.innerHTML = html;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  });
}

function updateAiSuggestions(list) {
  const wrap = $("ai-chips");
  if (!wrap || !Array.isArray(list) || !list.length) return;
  wrap.innerHTML = list.map(s => {
    const safe = escHtml(s);
    return `<button type="button" class="ai-chip" onclick="sendAiPrompt(this.dataset.q)" data-q="${safe}">${safe}</button>`;
  }).join("");
}

function executeAiAction(idx) {
  const act = aiActionStore[idx];
  if (!act) return;
  if (act.type === "open_3d_studio") {
    toggleAiPanel(false);
    switchView("karbonai");
    setTimeout(() => {
      window.Studio3D?.init();
      if (act.mode) window.Studio3D?.setMode(act.mode);
      if (act.scenario) window.Studio3D?.setScenario(act.scenario);
    }, 60);
    showToast("KarbonAI: 3D Biyosfer Stüdyosu güncellendi!");
  } else if (act.type === "apply_whatif" && Array.isArray(act.action_ids)) {
    selectedActions = act.action_ids;
    switchView("whatif");
    runWhatIf();
    showToast("KarbonAI: Seçilen aksiyonlar What-If Şelalesine uygulandı!");
  } else if (act.type === "apply_patch" && act.patch) {
    const p = act.patch;
    if (p.city) selectTrCity(p.city);
    if (p.car_fuel_type) setFuel(p.car_fuel_type);
    if (typeof p.car_km_per_month === "number") setVal("car_km_per_month", p.car_km_per_month);
    if (typeof p.flight_domestic_km_per_year === "number") setVal("flight_domestic_km_per_year", p.flight_domestic_km_per_year);
    if (typeof p.monthly_kwh === "number") setVal("monthly_kwh", p.monthly_kwh);
    if (typeof p.natural_gas_m3_per_month === "number") setVal("natural_gas_m3_per_month", p.natural_gas_m3_per_month);
    if (typeof p.household_size === "number") syncHouseholds(p.household_size);
    if (p.diet_profile) setDiet(p.diet_profile);
    switchView("overview");
    showToast("KarbonAI: Doğal dilden çıkarılan profil panele uygulandı!");
  } else if (act.type === "draw_route" && act.origin && act.dest) {
    switchView("overview");
    setMapMode("route");
    drawIntercityRoute(act.origin, act.dest);
    document.querySelector(".tr-map-wrap")?.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast("KarbonAI: Şehirlerarası rota haritada çizildi!");
  } else if (act.type === "map_mode" && act.mode) {
    switchView("overview");
    setMapMode(act.mode);
    document.querySelector(".tr-map-wrap")?.scrollIntoView({ behavior: "smooth", block: "center" });
  } else if (act.type === "open_national") {
    switchView("overview");
    setLiveHubTab("national");
    setTimeout(() => $("national-data-card")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
  } else if (act.type === "switch_view" && act.view) {
    switchView(act.view);
  } else if (act.type === "export_pdf") {
    exportPdf();
  }
}

async function sendAiPrompt(text) {
  const clean = (text || "").trim();
  if (!clean) return;
  if (currentView !== "karbonai" && !$("ai-panel")?.classList.contains("open")) toggleAiPanel(true);
  appendAiBubble("user", clean);

  const typingEls = [];
  [$("ai-msgs"), $("ai-studio-msgs")].filter(Boolean).forEach(box => {
    const typing = document.createElement("div");
    typing.className = "ai-bubble assistant";
    typing.innerHTML = `<div class="ai-typing"><span></span><span></span><span></span></div>`;
    box.appendChild(typing);
    box.scrollTop = box.scrollHeight;
    typingEls.push(typing);
  });

  try {
    const payload = lastPayload || buildPayload();
    const safeHistory = aiHistory
      .slice(-8)
      .filter(m => m && (m.role === "user" || m.role === "assistant") && String(m.content || "").trim().length > 0)
      .map(m => ({ role: m.role, content: String(m.content).slice(0, 900) }));

    const postAi = (hist, useAuth = Boolean(authToken)) => fetch("/api/v1/ai/chat", {
      method: "POST",
      headers: useAuth ? authHeaders() : { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: clean.slice(0, 1500),
        calculation: payload,
        history: hist,
        language: lang === "en" ? "en" : "tr",
        persona: AI_PERSONA_LABELS[aiPersona] ? aiPersona : "scientist"
      })
    });

    let res = await postAi(safeHistory, Boolean(authToken));
    if (res.status === 401) {
      res = await postAi(safeHistory, false);
    }
    if (res.status === 422 && safeHistory.length) {
      aiHistory = [];
      res = await postAi([], false);
    }
    const data = await res.json();
    typingEls.forEach(el => el.remove());
    if (!res.ok) {
      const errMsg = Array.isArray(data?.detail)
        ? data.detail.map(e => e?.msg || "").filter(Boolean).join(" · ")
        : (typeof data?.detail === "string" ? data.detail : "KarbonAI şu an yanıt veremedi.");
      appendAiBubble("assistant", errMsg || "KarbonAI şu an yanıt veremedi.");
      return;
    }
    const replyText = typeof data.reply === "string" ? data.reply : String(data.reply || "");
    aiHistory.push({ role: "user", content: clean.slice(0, 900) });
    aiHistory.push({ role: "assistant", content: replyText.slice(0, 900) });
    appendAiBubble("assistant", replyText, {
      metrics: data.metrics,
      actions: data.actions,
      bars: data.bars,
      reasoning: data.reasoning,
      engine: data.engine,
      confidence: data.confidence
    });
    // Auto-morph 3D studio live if the AI returned a 3D command while user is already in 3D studio!
    if (currentView === "karbonai" && Array.isArray(data.actions)) {
      const cmd3d = data.actions.find(a => a.type === "open_3d_studio");
      if (cmd3d) {
        if (cmd3d.mode) window.Studio3D?.setMode(cmd3d.mode);
        if (cmd3d.scenario) window.Studio3D?.setScenario(cmd3d.scenario);
      }
    }
    if (data.suggestions) updateAiSuggestions(data.suggestions);
  } catch {
    typingEls.forEach(el => el.remove());
    appendAiBubble("assistant", "Sunucuya bağlanılamadı. Lütfen tekrar deneyin.");
  }
}

function sendAiStudioInput() {
  const inp = $("ai-studio-input");
  if (!inp) return;
  const text = inp.value.trim();
  if (!text) return;
  inp.value = "";
  sendAiPrompt(text);
}

function sendAiInput() {
  const inp = $("ai-input");
  if (!inp) return;
  const text = inp.value.trim();
  if (!text) return;
  inp.value = "";
  sendAiPrompt(text);
}

function toggleAiVoice() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = $("ai-mic-btn");
  if (!SpeechRec) {
    showToast("Tarayıcınız sesli girişi (Web Speech API) desteklemiyor.");
    return;
  }
  if (aiSpeechRec) {
    aiSpeechRec.stop();
    aiSpeechRec = null;
    btn?.classList.remove("recording");
    return;
  }
  const rec = new SpeechRec();
  rec.lang = lang === "tr" ? "tr-TR" : "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  aiSpeechRec = rec;
  btn?.classList.add("recording");
  showToast(lang === "tr" ? "Dinliyorum — konuşabilirsiniz..." : "Listening...");
  rec.onresult = (ev) => {
    const spoken = ev.results?.[0]?.[0]?.transcript || "";
    if ($("ai-input")) $("ai-input").value = spoken;
    if (spoken) sendAiInput();
  };
  rec.onerror = () => {
    btn?.classList.remove("recording");
    aiSpeechRec = null;
  };
  rec.onend = () => {
    btn?.classList.remove("recording");
    aiSpeechRec = null;
  };
  rec.start();
}

/* MONTE CARLO (2,000 ITERATIONS), AI MODEL CARD, CLIMATE PASSPORT PNG & SHAREABLE URL */
async function renderAboutView() {
  window.KarbonCinema?.init();
  try {
    const [rH, rM] = await Promise.all([
      fetch("/api/v1/health"),
      fetch("/api/v1/ai/model-info")
    ]);
    if (rH.ok) {
      const h = await rH.json();
      if ($("ab-db")) $("ab-db").textContent = (h.database || "PostgreSQL").toUpperCase().includes("POSTGRES") ? "PostgreSQL" : "SQLite";
    }
    if (rM.ok) {
      const m = await rM.json();
      if ($("ab-ai-acc")) $("ab-ai-acc").textContent = `%${m.loocv_accuracy_pct}`;
    }
  } catch {
    // ignore
  }
}

function openAboutVideo() {
  switchView("about", true);
  setTimeout(() => {
    $("about-cinema-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.KarbonCinema?.play();
  }, 180);
}

async function loadAiModelCard() {
  try {
    const res = await fetch("/api/v1/ai/model-info");
    if (!res.ok) return;
    const d = await res.json();
    if ($("mc-ai-loocv")) $("mc-ai-loocv").textContent = `LOOCV %${d.loocv_accuracy_pct}`;
    if ($("aim-corpus")) $("aim-corpus").textContent = `${d.corpus_size} örnek · ${d.intent_count} niyet`;
    if ($("aim-vocab")) $("aim-vocab").textContent = `${Number(d.vocab_size || 0).toLocaleString()} BM25 özellik`;
  } catch {
    // ignore
  }
}

async function runMonteCarloLive() {
  if (!lastPayload) return;
  try {
    const res = await fetch("/api/v1/calculate/monte-carlo?iterations=2000", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lastPayload)
    });
    if (!res.ok) return;
    const mc = await res.json();
    if ($("mc-p5")) $("mc-p5").textContent = `${mc.p5_t.toFixed(2)} t`;
    if ($("mc-p50")) $("mc-p50").textContent = `${mc.median_t.toFixed(2)} t`;
    if ($("mc-p95")) $("mc-p95").textContent = `${mc.p95_t.toFixed(2)} t`;
    if ($("mc-prob-tr")) $("mc-prob-tr").textContent = `%${mc.prob_below_tr_avg_pct.toFixed(0)}`;

    const svg = $("mc-histogram-svg");
    const bins = mc.histogram || [];
    if (!svg || !bins.length) return;
    const W = 540, H = 155, padL = 28, padR = 12, padT = 18, padB = 26;
    const cw = W - padL - padR, ch = H - padT - padB;
    const maxCnt = Math.max(1, ...bins.map(b => b.count));
    const bw = cw / bins.length;
    svg.innerHTML = `
      <defs>
        <linearGradient id="mcBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#10b981"/>
          <stop offset="100%" stop-color="#06b6d4" stop-opacity="0.35"/>
        </linearGradient>
      </defs>
      ${bins.map((b, i) => {
        const h = Math.max(3, (b.count / maxCnt) * ch);
        const x = padL + i * bw + 2;
        const y = padT + ch - h;
        const inCore = b.mid_t >= mc.p5_t && b.mid_t <= mc.p95_t;
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(6, bw - 4).toFixed(1)}" height="${h.toFixed(1)}" rx="3.5" fill="url(#mcBarGrad)" opacity="${inCore ? 0.95 : 0.35}"><title>${b.min_t.toFixed(2)}–${b.max_t.toFixed(2)} t: ${b.count} senaryo (%${b.pct})</title></rect>`;
      }).join("")}
      <text x="${padL}" y="${H - 7}" font-size="10" fill="var(--ink-3)" class="mono">${bins[0].min_t.toFixed(2)} t</text>
      <text x="${W / 2}" y="${H - 7}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)" class="mono">Medyan ${mc.median_t.toFixed(2)} t (±${mc.std_t.toFixed(2)} σ · N=2.000)</text>
      <text x="${W - padR}" y="${H - 7}" text-anchor="end" font-size="10" fill="var(--ink-3)" class="mono">${bins[bins.length - 1].max_t.toFixed(2)} t</text>
    `;
  } catch {
    // ignore
  }
}

function downloadClimatePassport() {
  if (!lastResult) return;
  const r = lastResult;
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 630;
  const ctx = c.getContext("2d");

  // Obsidian-Aurora Background
  const bg = ctx.createLinearGradient(0, 0, 1200, 630);
  bg.addColorStop(0, "#06090f");
  bg.addColorStop(0.55, "#0b1523");
  bg.addColorStop(1, "#071a18");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle ambient glow
  const glow = ctx.createRadialGradient(260, 260, 20, 260, 260, 360);
  glow.addColorStop(0, "rgba(16,185,129,0.22)");
  glow.addColorStop(1, "rgba(16,185,129,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 630);

  // Card border
  ctx.strokeStyle = "rgba(16,185,129,0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 1144, 574);

  // Header
  ctx.fillStyle = "#10b981";
  ctx.font = "700 22px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("KARBONTR PRO · TÜRKİYE İKLİM PASAPORTU", 64, 88);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 18px 'JetBrains Mono', monospace";
  const cityBit = `${lastLiveCityName}${lastLiveTempStr ? ` (${lastLiveTempStr})` : ""} · ${r.registry_version}`;
  ctx.fillText(cityBit, 64, 120);

  // Big Footprint Number
  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 112px 'Space Grotesk', sans-serif";
  ctx.fillText(r.total_annual_t_co2e.toFixed(2), 64, 265);
  ctx.fillStyle = "#10b981";
  ctx.font = "700 32px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("t CO₂e / yıl", 330, 265);

  // Grade & Score badge
  const score = Math.max(8, Math.min(99, Math.round(108 - r.total_annual_t_co2e * 7.8)));
  const grade = $("hero-grade")?.textContent || "İKLİM NOTU: B";
  ctx.fillStyle = "rgba(16,185,129,0.18)";
  ctx.fillRect(64, 295, 360, 46);
  ctx.fillStyle = "#10b981";
  ctx.font = "700 20px 'JetBrains Mono', monospace";
  ctx.fillText(`${grade} · SKOR ${score}/100`, 84, 325);

  // 5-Category Share Bar
  let bx = 64;
  const barW = 1072;
  r.categories.forEach(cat => {
    const w = (cat.share_pct / 100) * barW;
    ctx.fillStyle = CAT_COLORS[cat.category] || "#10b981";
    ctx.fillRect(bx, 380, Math.max(2, w - 3), 18);
    bx += w;
  });

  // Equivalencies
  const trees = Math.round(r.total_annual_kg_co2e / 22).toLocaleString();
  const ice = (r.total_annual_t_co2e * 3.0).toFixed(1);
  const km = Math.round(r.total_annual_kg_co2e / 0.171).toLocaleString();
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 24px 'JetBrains Mono', monospace";
  ctx.fillText(`${trees} yetişkin ağaç`, 64, 465);
  ctx.fillText(`${ice} m² Arktik buz`, 440, 465);
  ctx.fillText(`${km} km otomobil`, 800, 465);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 15px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Yıllık dengeleme eşdeğeri", 64, 492);
  ctx.fillText("Yıllık deniz buzu kaybı", 440, 492);
  ctx.fillText("Benzinli sürüş eşdeğeri", 800, 492);

  // Footer
  ctx.fillStyle = "#64748b";
  ctx.font = "600 16px 'JetBrains Mono', monospace";
  ctx.fillText(`RSS Bandı: ${r.rss_low_annual_t_co2e.toFixed(2)}–${r.rss_high_annual_t_co2e.toFixed(2)} t · TR Ort. Farkı: ${r.benchmarks.vs_turkiye_avg_pct >= 0 ? "+" : ""}${r.benchmarks.vs_turkiye_avg_pct}% · karbontr.vercel.app`, 64, 568);

  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = `karbontr-iklim-pasaportu-${activeTrCity || "turkiye"}.png`;
  a.click();
  showToast("1200×630 İklim Pasaportu PNG kartınız indirildi!");
}

async function copyShareUrl() {
  const p = buildPayload();
  const compact = {
    c: activeTrCity || "ankara",
    f: p.transport.car_fuel_type,
    km: Math.round(p.transport.car_km_per_month),
    kw: Math.round(p.electricity.monthly_kwh),
    ng: Math.round(p.heating.natural_gas_m3_per_month),
    hh: p.electricity.household_size,
    d: p.diet.diet_profile
  };
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
  const shareUrl = `${window.location.origin}/?share=${encodeURIComponent(encoded)}`;
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast("Canlı profil paylaşım linki panoya kopyalandı!");
  } catch {
    showToast("Paylaşım linki hazır: " + shareUrl.slice(0, 48) + "...");
  }
}

function applyShareUrlIfPresent() {
  try {
    const sp = new URLSearchParams(window.location.search).get("share");
    if (!sp) return;
    const obj = JSON.parse(decodeURIComponent(escape(atob(sp))));
    if (obj.c) activeTrCity = obj.c;
    if (obj.f) setFuel(obj.f);
    if (typeof obj.hh === "number") syncHouseholds(obj.hh, true);
    if (typeof obj.km === "number") setVal("car_km_per_month", obj.km);
    if (typeof obj.kw === "number") setVal("monthly_kwh", obj.kw);
    if (typeof obj.ng === "number") setVal("natural_gas_m3_per_month", obj.ng);
    if (obj.d) setDiet(obj.d);
    showToast("Paylaşılan karbon profili URL'den yüklendi!");
  } catch {
    // ignore invalid share tokens
  }
}

/* LIVE SITE CONFIG APPLIER (READ-ONLY PUBLIC CONFIG FROM /api/v1/site-config) */
let siteConfigState = null;

function sanitizeLinkUrl(raw) {
  const s = (raw || "").trim();
  if (!s) return "";
  if (s.startsWith("/") || s.startsWith("https://") || s.startsWith("http://")) return s;
  return "";
}

function renderCustomModulesGrid(containerId, items) {
  const el = $(containerId);
  if (!el) return;
  if (!items || !items.length) {
    el.classList.add("hidden");
    el.innerHTML = "";
    return;
  }
  el.classList.remove("hidden");
  el.innerHTML = items.map(m => {
    const safeHref = sanitizeLinkUrl(m.link_url);
    const isExternal = safeHref.startsWith("http");
    const linkHtml = safeHref
      ? `<a href="${escHtml(safeHref)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""} class="q-btn" style="text-decoration:none;width:fit-content;margin-top:4px;">İncele →</a>`
      : "";
    return `
      <article class="custom-mod-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="tag tag-emerald mono">${escHtml(m.badge || "YENİ")}</span>
          ${m.metric ? `<span class="mono" style="font-size:13px;font-weight:800;color:var(--accent);">${escHtml(m.metric)}</span>` : ""}
        </div>
        <h3 style="margin:2px 0 0;font-size:14.5px;font-weight:700;">${escHtml(m.title)}</h3>
        <p style="margin:0;font-size:12px;color:var(--ink-2);line-height:1.5;">${escHtml(m.description)}</p>
        ${linkHtml}
      </article>
    `;
  }).join("");
}

function applySiteConfig(cfg) {
  if (!cfg) return;
  siteConfigState = cfg;
  const f = cfg.flags || {};

  // 1) Toggle live platform sections cleanly
  $("live-telemetry-bar")?.classList.toggle("hidden", f.live_telemetry_bar === false);
  $("map-81-card")?.classList.toggle("hidden", f.turkiye_map_81 === false);
  const natTabActive = $("hub-tab-national")?.classList.contains("active") || $("hub-tab-all")?.classList.contains("active");
  $("national-data-card")?.classList.toggle("hidden", f.national_data_center === false || !natTabActive);
  $("radar-card")?.classList.toggle("hidden", f.radar_chart === false);
  $("mc-card")?.classList.toggle("hidden", f.monte_carlo === false);
  $("btn-climate-passport")?.classList.toggle("hidden", f.climate_passport_png === false);
  $("btn-share-url")?.classList.toggle("hidden", f.climate_passport_png === false);
  $("sus-study-card")?.classList.toggle("hidden", f.sus_survey === false);
  $("hero-live-ticker")?.classList.toggle("hidden", f.live_ticker === false);

  const aiOff = f.karbon_ai === false;
  $("ai-fab")?.classList.toggle("hidden", aiOff);
  $("side-ai-launch")?.classList.toggle("hidden", aiOff);
  if (aiOff) $("ai-panel")?.classList.remove("open");

  const regTab = $("m-tab-register");
  if (regTab) {
    regTab.style.opacity = f.allow_registrations === false ? "0.45" : "1";
    regTab.title = f.allow_registrations === false ? "Yeni üye kayıtları yönetici tarafından geçici olarak kapatıldı" : "";
  }

  // 2) Site-wide announcement banner
  const ann = cfg.announcement || {};
  const bar = $("site-announcement-bar");
  if (bar) {
    if (ann.enabled && ann.text) {
      bar.className = `site-announcement-bar ${["emerald", "cyan", "amber", "rose"].includes(ann.variant) ? ann.variant : "emerald"} no-print`;
      bar.innerHTML = `<span class="mono" style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.12);">DUYURU</span><span>${escHtml(ann.text)}</span>`;
    } else {
      bar.className = "site-announcement-bar hidden no-print";
      bar.innerHTML = "";
    }
  }

  // 3) Dynamic custom extra modules (Overview / About / Both)
  const mods = Array.isArray(cfg.custom_modules) ? cfg.custom_modules : [];
  renderCustomModulesGrid("custom-modules-overview", mods.filter(m => m.target_page === "overview" || m.target_page === "both"));
  renderCustomModulesGrid("custom-modules-about", mods.filter(m => m.target_page === "about" || m.target_page === "both"));
}

async function fetchSiteConfig() {
  try {
    const res = await fetch("/api/v1/site-config");
    if (!res.ok) return;
    const cfg = await res.json();
    applySiteConfig(cfg);
  } catch {
    // keep defaults silently
  }
}

/* USER MANUAL MODAL, LIVE 6-STEP SPOTLIGHT TOUR, PERSONAL GOAL TRACKER & JSON PROFILE IMPORT/EXPORT */
let personalGoalT = Number(localStorage.getItem("karbontr_goal_t") || 3.0);

function setPersonalGoal(val) {
  personalGoalT = Math.max(0.5, Math.min(12.0, Number(val) || 3.0));
  try { localStorage.setItem("karbontr_goal_t", String(personalGoalT)); } catch {}
  document.querySelectorAll("#goal-pills .q-btn").forEach(b => {
    b.classList.toggle("active-scen", Math.abs(Number(b.dataset.g) - personalGoalT) < 0.05);
  });
  if (lastResult) updatePersonalGoalUi(lastResult.total_annual_t_co2e);
  showToast(`Kişisel yıllık karbon hedefin ${personalGoalT.toFixed(1)} t CO₂e olarak güncellendi!`);
}

function updatePersonalGoalUi(totalT) {
  const el = $("goal-gap-txt");
  if (!el) return;
  document.querySelectorAll("#goal-pills .q-btn").forEach(b => {
    b.classList.toggle("active-scen", Math.abs(Number(b.dataset.g) - personalGoalT) < 0.05);
  });
  const diff = Number(totalT || 0) - personalGoalT;
  if (diff <= 0) {
    el.style.color = "var(--accent)";
    el.textContent = `✓ Tebrikler! ${personalGoalT.toFixed(1)} t hedefinin ${Math.abs(diff).toFixed(2)} t altındasın!`;
  } else {
    el.style.color = "var(--amber)";
    el.textContent = `Hedefe ${diff.toFixed(2)} t kaldı`;
  }
}

function solveGoalWithAi() {
  switchView("karbonai", true);
  sendAiPrompt(`Hedefim ${personalGoalT.toFixed(1)} ton, nasıl inerim?`);
}

function exportProfileJson() {
  const snap = {
    schema: "karbontr-profile-v1",
    exported_at: new Date().toISOString(),
    city: activeTrCity || "ankara",
    personal_goal_t: personalGoalT,
    payload: buildPayload()
  };
  const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `karbontr-profil-${activeTrCity || "turkiye"}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Mevcut profil ayarların .json olarak indirildi!");
}

function triggerProfileImport() {
  $("profile-import-input")?.click();
}

function handleProfileImport(ev) {
  const file = ev.target?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || "{}"));
      const p = parsed.payload || parsed;
      if (parsed.city) activeTrCity = parsed.city;
      if (typeof parsed.personal_goal_t === "number") setPersonalGoal(parsed.personal_goal_t);
      if (p.transport) {
        if (p.transport.car_fuel_type) setFuel(p.transport.car_fuel_type);
        ["car_km_per_month", "car_occupancy", "motorcycle_km_per_month", "bus_km_per_month",
          "minibus_dolmus_km_per_month", "metro_tram_km_per_month", "rail_yht_km_per_month",
          "intercity_coach_km_per_month", "ferry_km_per_month", "flight_domestic_km_per_year",
          "flight_short_haul_km_per_year", "flight_long_haul_km_per_year"].forEach(f => {
          if ($(f) && typeof p.transport[f] === "number") setVal(f, p.transport[f]);
        });
      }
      if (p.electricity) {
        if (typeof p.electricity.household_size === "number") syncHouseholds(p.electricity.household_size, true);
        if (typeof p.electricity.monthly_kwh === "number") setVal("monthly_kwh", p.electricity.monthly_kwh);
        if (typeof p.electricity.renewable_share_pct === "number") setVal("renewable_share_pct", p.electricity.renewable_share_pct);
      }
      if (p.heating) {
        if (typeof p.heating.natural_gas_m3_per_month === "number") setVal("natural_gas_m3_per_month", p.heating.natural_gas_m3_per_month);
        if (typeof p.heating.lpg_kg_per_month === "number") setVal("lpg_kg_per_month", p.heating.lpg_kg_per_month);
        if (typeof p.heating.coal_kg_per_month === "number") setVal("coal_kg_per_month", p.heating.coal_kg_per_month);
      }
      if (p.diet?.diet_profile) setDiet(p.diet.diet_profile);
      if (p.waste && typeof p.waste.weekly_waste_kg_household === "number") {
        setVal("weekly_waste_kg_household", p.waste.weekly_waste_kg_household);
      }
      scheduleCalc();
      showToast("Profil JSON dosyasından başarıyla yüklendi!");
    } catch {
      showToast("Geçersiz JSON profil dosyası.");
    } finally {
      ev.target.value = "";
    }
  };
  reader.readAsText(file);
}

function openUserGuide(tab = "start") {
  const bd = $("guide-modal-backdrop");
  if (!bd) return;
  bd.classList.add("open");
  setGuideTab(tab);
}
function closeUserGuide() {
  $("guide-modal-backdrop")?.classList.remove("open");
}
function setGuideTab(tab) {
  ["start", "pages", "ai", "keys"].forEach(k => {
    document.querySelector(`.guide-tab[data-gt="${k}"]`)?.classList.toggle("active", k === tab);
    $(`gt-${k}`)?.classList.toggle("hidden", k !== tab);
  });
}

const TOUR_STEPS = [
  {
    sel: "#hero-spotlight",
    title: "1 · Canlı Karbon Sonucun & Paris Ölçeği",
    desc: "Burada yıllık toplam ayak izini, Türkiye ortalamasına göre konumunu, hızlı azaltım potansiyelini ve tek tık PDF / Pasaport PNG aksiyonlarını görürsün."
  },
  {
    sel: ".persona-bar-clean",
    title: "2 · Hazır Profillerle 1 Saniyede Başla",
    desc: "Sıfırdan girmek istemiyorsan sana en yakın Türkiye yaşam profilini (İstanbul Öğrenci, Ankara Aile vb.) tek tıkla seçip ardından ince ayar yapabilirsin."
  },
  {
    sel: "#bill-converter-card",
    title: "3 · Hızlı TL Fatura Dönüştürücü",
    desc: "kWh veya m³ bilmesen bile aylık TL elektrik, doğalgaz ve akaryakıt tutarını yazıp tek tıkla hesaplayıcıya aktarabilirsin."
  },
  {
    sel: "#calculator-studio",
    title: "4 · 5 Adımlı Rehberli Hesaplayıcı & Hedefin",
    desc: "Ulaşım → Elektrik → Isınma → Beslenme → Atık adımlarını doldur; Kişisel Hedefini belirle ve sağdaki grafiklerin anlık değişimini izle."
  },
  {
    sel: "#live-hub-section",
    title: "5 · 81 İl Canlı Harita, İki İl Kıyası & Ulusal Veriler",
    desc: "81 ilin canlı hava/AQI/güneş verilerini, iki ili yan yana kıyaslamayı ve Türkiye günlük/aylık/yıllık emisyon grafiklerini incele."
  },
  {
    sel: "#ai-fab",
    title: "6 · KarbonAI & 3D Biyosfer Stüdyosu",
    desc: "Her an buradan KarbonAI'yi açabilir veya üst menüden KarbonAI sayfasına geçerek ayak izini 360° 3D Kuleler/Gezegen/Orman olarak keşfedebilirsin!"
  }
];
let tourIdx = -1;

function positionTourSpotlight() {
  if (tourIdx < 0 || tourIdx >= TOUR_STEPS.length) return;
  const st = TOUR_STEPS[tourIdx];
  const el = document.querySelector(st.sel);
  const ring = $("tour-ring");
  const card = $("tour-card");
  if (!el || !ring || !card) return;
  const r = el.getBoundingClientRect();
  const pad = 6;
  const top = Math.max(8, r.top - pad);
  const left = Math.max(8, r.left - pad);
  const width = Math.min(window.innerWidth - 16, r.width + pad * 2);
  const height = Math.min(window.innerHeight - 16, r.height + pad * 2);
  ring.style.top = `${top}px`;
  ring.style.left = `${left}px`;
  ring.style.width = `${width}px`;
  ring.style.height = `${height}px`;

  // Position popover card cleanly below or above spotlight within viewport
  const cardW = Math.min(350, window.innerWidth - 24);
  const cardLeft = Math.max(12, Math.min(window.innerWidth - cardW - 12, left + width / 2 - cardW / 2));
  const spaceBelow = window.innerHeight - (top + height);
  const cardTop = spaceBelow >= 190
    ? top + height + 12
    : Math.max(16, Math.min(window.innerHeight - 210, top - 196));
  card.style.left = `${cardLeft}px`;
  card.style.top = `${cardTop}px`;
}

function renderTourStep() {
  if (tourIdx < 0 || tourIdx >= TOUR_STEPS.length) { endInteractiveTour(); return; }
  const st = TOUR_STEPS[tourIdx];
  const el = document.querySelector(st.sel);
  if (!el) { stepInteractiveTour(1); return; }
  $("tour-step-pill").textContent = `Adım ${tourIdx + 1} / ${TOUR_STEPS.length}`;
  $("tour-title").textContent = st.title;
  $("tour-desc").textContent = st.desc;
  $("tour-prev-btn").disabled = tourIdx === 0;
  $("tour-prev-btn").style.opacity = tourIdx === 0 ? "0.4" : "1";
  $("tour-next-btn").textContent = tourIdx === TOUR_STEPS.length - 1 ? "Turu Bitir ✓" : "İleri →";
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  setTimeout(positionTourSpotlight, 260);
}

function startInteractiveTour() {
  if (currentView !== "overview") switchView("overview", true);
  tourIdx = 0;
  $("tour-backdrop")?.classList.remove("hidden");
  $("tour-ring")?.classList.remove("hidden");
  $("tour-card")?.classList.remove("hidden");
  setTimeout(renderTourStep, 80);
}

function stepInteractiveTour(dir) {
  tourIdx += dir;
  if (tourIdx >= TOUR_STEPS.length) {
    endInteractiveTour();
    showToast("Tebrikler! Canlı site turunu tamamladın — artık hazırsın.");
    return;
  }
  if (tourIdx < 0) tourIdx = 0;
  renderTourStep();
}

function endInteractiveTour() {
  tourIdx = -1;
  $("tour-backdrop")?.classList.add("hidden");
  $("tour-ring")?.classList.add("hidden");
  $("tour-card")?.classList.add("hidden");
}

window.addEventListener("scroll", () => { if (tourIdx >= 0) positionTourSpotlight(); }, { passive: true });
window.addEventListener("resize", () => {
  if (tourIdx >= 0) positionTourSpotlight();
  updateNavSpringPill();
  updateWbSpringPill();
});

window.addEventListener("DOMContentLoaded", () => {
  initCinematicIntro();
  localStorage.removeItem("karbontr_preview_code");
  try {
    if (sessionStorage.getItem("karbontr_strip_closed") === "1") {
      $("top-strip")?.classList.add("hidden");
    }
  } catch {}
  restoreStudioStateIfAny();
  applyShareUrlIfPresent();
  applyTheme();
  syncSoundBtnUi();
  applyI18n();
  paintAllRanges();
  updateQuickBillPreview();
  const initialView = resolveViewFromPath(window.location.pathname);
  if (initialView !== "overview") switchView(initialView, false);
  else triggerViewCascade("view-overview");
  requestAnimationFrame(() => {
    updateNavSpringPill();
    updateWbSpringPill();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      updateNavSpringPill();
      updateWbSpringPill();
    });
  }
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => {
      updateNavSpringPill();
      updateWbSpringPill();
    });
    if ($("main-nav-pill")) ro.observe($("main-nav-pill"));
    if ($("workbench-tabs")) ro.observe($("workbench-tabs"));
  }
  loadAll81Provinces();
  renderTurkiyeMap();
  initCarbonGlobe();
  initCardSpotlights();
  initScrollChoreography();
  initLiveEmissionTicker();
  initOtpBoxes();
  syncAuthUi();
  syncServerHealth();
  fetchSiteConfig();
  fetchLiveClimate(activeTrCity || "ankara");
  fetchTurkiyeNationalData();
  if (authToken) {
    refreshSessionUser();
    loadDbHistory();
  }
  runCalculation();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
});
