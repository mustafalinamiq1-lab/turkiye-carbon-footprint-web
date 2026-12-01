import React from "react";
import { Car, Zap, Flame, Utensils, Recycle } from "lucide-react";
import type { CalculationPayload, CalculationResult } from "../types/carbon";

interface Props {
  payload: CalculationPayload;
  result: CalculationResult | null;
  activeStep: number;
  lang: "tr" | "en";
  onStepChange: (step: number) => void;
  onChange: (next: CalculationPayload) => void;
}

const STEP_META = [
  { key: "transport", tr: "Ulaşım", en: "Transport", Icon: Car },
  { key: "electricity", tr: "Elektrik", en: "Electricity", Icon: Zap },
  { key: "heating", tr: "Isınma", en: "Heating", Icon: Flame },
  { key: "diet", tr: "Beslenme", en: "Diet", Icon: Utensils },
  { key: "waste", tr: "Atık", en: "Waste", Icon: Recycle },
] as const;

export const InputWorkbench: React.FC<Props> = ({
  payload,
  result,
  activeStep,
  lang,
  onStepChange,
  onChange,
}) => {
  const isTr = lang === "tr";

  const catValue = (cat: string) => {
    const found = result?.categories.find((c) => c.category === cat);
    return `${(found?.annual_t_co2e ?? 0).toFixed(2)}t`;
  };

  const patchTransport = (patch: Partial<CalculationPayload["transport"]>) =>
    onChange({ ...payload, transport: { ...payload.transport, ...patch } });

  const patchElectricity = (patch: Partial<CalculationPayload["electricity"]>) =>
    onChange({ ...payload, electricity: { ...payload.electricity, ...patch } });

  const patchHeating = (patch: Partial<CalculationPayload["heating"]>) =>
    onChange({ ...payload, heating: { ...payload.heating, ...patch } });

  const patchDiet = (patch: Partial<CalculationPayload["diet"]>) =>
    onChange({ ...payload, diet: { ...payload.diet, ...patch } });

  const patchWaste = (patch: Partial<CalculationPayload["waste"]>) =>
    onChange({ ...payload, waste: { ...payload.waste, ...patch } });

  const syncHouseholdSize = (n: number) => {
    const clamped = Math.max(1, Math.min(12, Math.round(n)));
    onChange({
      ...payload,
      electricity: { ...payload.electricity, household_size: clamped },
      heating: { ...payload.heating, household_size: clamped },
      waste: { ...payload.waste, household_size: clamped },
    });
  };

  const updateWasteRates = (rec: number, comp: number, changed: "rec" | "comp") => {
    let r = Math.max(0, Math.min(100, rec));
    let c = Math.max(0, Math.min(100, comp));
    if (r + c > 100) {
      if (changed === "rec") c = 100 - r;
      else r = 100 - c;
    }
    patchWaste({ recycling_rate_pct: r, compost_rate_pct: c });
  };

  return (
    <section className="pro-card overflow-hidden">
      {/* 5-Column Category Tab Rail */}
      <div
        role="tablist"
        className="grid grid-cols-5 gap-1 p-2 border-b border-[var(--border)]"
      >
        {STEP_META.map((s, idx) => {
          const active = idx === activeStep;
          const Icon = s.Icon;
          return (
            <button
              key={s.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStepChange(idx)}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-1.5 rounded-lg text-[11.5px] font-medium transition border ${
                active
                  ? "bg-[var(--bg-subtle)] border-[var(--border)] text-[var(--ink)] font-semibold"
                  : "border-transparent text-[var(--ink-2)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{isTr ? s.tr : s.en}</span>
              <span className="hidden sm:inline-block font-mono text-[10px] font-semibold px-1 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--ink-2)]">
                {catValue(s.key)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Step Bodies */}
      <div className="p-5 space-y-4">
        {activeStep === 0 && (
          <>
            <div>
              <h2 className="text-sm font-semibold">
                {isTr ? "Bireysel ve Toplu Ulaşım Parametreleri" : "Personal & Public Transport"}
              </h2>
              <p className="text-xs text-[var(--ink-3)] mt-0.5">
                {isTr
                  ? "Kaydırma çubukları ve Türkiye uçuş kısayolları ile anlık modelleme."
                  : "Real-time modeling with precision sliders and Türkiye flight route presets."}
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold mb-2">
                {isTr ? "Otomobil Yakıt Tipi" : "Passenger Car Fuel"}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(
                  [
                    ["petrol", isTr ? "Benzin" : "Petrol", "0.171 kg/km"],
                    ["diesel", isTr ? "Dizel" : "Diesel", "0.168 kg/km"],
                    ["lpg", "LPG / Otogaz", "0.197 kg/km"],
                    ["hybrid", isTr ? "Hibrit" : "Hybrid", "0.120 kg/km"],
                    ["ev", isTr ? "Elektrikli (BEV)" : "Electric (BEV)", "TR Grid"],
                    ["none", isTr ? "Araç Yok" : "No Car", "0.000 kg/km"],
                  ] as const
                ).map(([id, label, meta]) => {
                  const active = payload.transport.car_fuel_type === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => patchTransport({ car_fuel_type: id })}
                      className="text-left rounded-lg px-3 py-2.5 border transition"
                      style={{
                        borderColor: active ? "var(--accent)" : "var(--border)",
                        background: active ? "var(--accent-soft)" : "var(--bg-surface)",
                      }}
                    >
                      <div className="text-xs font-semibold">{label}</div>
                      <div className="font-mono text-[11px] text-[var(--ink-3)]">{meta}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SliderControl
                label={isTr ? "Otomobil Mesafesi" : "Car Distance"}
                unit={isTr ? "km/ay" : "km/mo"}
                value={payload.transport.car_km_per_month}
                min={0}
                max={2500}
                step={25}
                onChange={(v) => patchTransport({ car_km_per_month: v })}
              />
              <SliderControl
                label={isTr ? "Araç Doluluğu" : "Car Occupancy"}
                unit={isTr ? "kişi" : "ppl"}
                value={payload.transport.car_occupancy}
                min={1}
                max={5}
                step={0.5}
                onChange={(v) => patchTransport({ car_occupancy: Math.max(1, v) })}
              />
              <SliderControl
                label="Metro / Marmaray"
                unit={isTr ? "km/ay" : "km/mo"}
                value={payload.transport.metro_tram_km_per_month}
                min={0}
                max={1000}
                step={10}
                onChange={(v) => patchTransport({ metro_tram_km_per_month: v })}
              />
              <SliderControl
                label={isTr ? "Otobüs / Metrobüs" : "City Bus / Metrobüs"}
                unit={isTr ? "km/ay" : "km/mo"}
                value={payload.transport.bus_km_per_month}
                min={0}
                max={1000}
                step={10}
                onChange={(v) => patchTransport({ bus_km_per_month: v })}
              />
              <SliderControl
                label="Minibüs / Dolmuş"
                unit={isTr ? "km/ay" : "km/mo"}
                value={payload.transport.minibus_dolmus_km_per_month}
                min={0}
                max={600}
                step={10}
                onChange={(v) => patchTransport({ minibus_dolmus_km_per_month: v })}
              />
              <SliderControl
                label={isTr ? "Şehirlerarası Otobüs" : "Intercity Coach"}
                unit={isTr ? "km/ay" : "km/mo"}
                value={payload.transport.intercity_coach_km_per_month}
                min={0}
                max={1200}
                step={20}
                onChange={(v) => patchTransport({ intercity_coach_km_per_month: v })}
              />
            </div>

            <div className="rounded-xl p-3.5 border border-[var(--border)] bg-[var(--bg-subtle)] space-y-3">
              <div>
                <div className="text-xs font-semibold">
                  {isTr ? "Yurt İçi & Uluslararası Uçuşlar (Yıllık)" : "Annual Aviation (incl. RF)"}
                </div>
                <div className="text-[11px] text-[var(--ink-3)]">
                  DESNZ 2024 radiative forcing included
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <SliderControl
                  label={isTr ? "Yurt İçi" : "Domestic"}
                  unit="km"
                  value={payload.transport.flight_domestic_km_per_year}
                  min={0}
                  max={10000}
                  step={350}
                  compact
                  onChange={(v) => patchTransport({ flight_domestic_km_per_year: v })}
                />
                <SliderControl
                  label={isTr ? "Avrupa / Kısa" : "Short-Haul"}
                  unit="km"
                  value={payload.transport.flight_short_haul_km_per_year}
                  min={0}
                  max={20000}
                  step={500}
                  compact
                  onChange={(v) => patchTransport({ flight_short_haul_km_per_year: v })}
                />
                <SliderControl
                  label={isTr ? "Kıtalararası" : "Long-Haul"}
                  unit="km"
                  value={payload.transport.flight_long_haul_km_per_year}
                  min={0}
                  max={32000}
                  step={1000}
                  compact
                  onChange={(v) => patchTransport({ flight_long_haul_km_per_year: v })}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    patchTransport({
                      flight_domestic_km_per_year:
                        payload.transport.flight_domestic_km_per_year + 700,
                    })
                  }
                  className="text-[11px] font-semibold px-2 py-1 rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)]"
                >
                  + İST ↔ ANK (700 km)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    patchTransport({
                      flight_short_haul_km_per_year:
                        payload.transport.flight_short_haul_km_per_year + 5000,
                    })
                  }
                  className="text-[11px] font-semibold px-2 py-1 rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)]"
                >
                  + İST ↔ Londra (5.000 km)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    patchTransport({
                      flight_long_haul_km_per_year:
                        payload.transport.flight_long_haul_km_per_year + 16000,
                    })
                  }
                  className="text-[11px] font-semibold px-2 py-1 rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)]"
                >
                  + İST ↔ New York (16.000 km)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    patchTransport({
                      flight_domestic_km_per_year: 0,
                      flight_short_haul_km_per_year: 0,
                      flight_long_haul_km_per_year: 0,
                    })
                  }
                  className="text-[11px] font-semibold px-2 py-1 rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--rose)]"
                >
                  {isTr ? "Sıfırla" : "Reset"}
                </button>
              </div>
            </div>
          </>
        )}

        {activeStep === 1 && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">
                  {isTr ? "Konut Elektriği (EVÇED Şebeke Modeli)" : "Home Electricity (EVÇED Grid)"}
                </h2>
                <p className="text-xs text-[var(--ink-3)] mt-0.5">
                  {isTr
                    ? "Hane tüketimi kişi sayısına bölünür. TL fatura modunda +%10 belirsizlik eklenir."
                    : "Divided per household member. Bill mode adds ±10% tariff uncertainty."}
                </p>
              </div>
              <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                {(["kwh", "bill_try"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => patchElectricity({ input_mode: m })}
                    className={`px-2.5 py-1 text-[11.5px] font-semibold rounded-md transition ${
                      payload.electricity.input_mode === m
                        ? "bg-[var(--bg-surface)] text-[var(--ink)] shadow-sm"
                        : "text-[var(--ink-2)]"
                    }`}
                  >
                    {m === "kwh" ? "kWh" : isTr ? "TL Fatura" : "TL Bill"}
                  </button>
                ))}
              </div>
            </div>

            {payload.electricity.input_mode === "kwh" ? (
              <SliderControl
                label={isTr ? "Aylık Hane Elektriği" : "Monthly Household Electricity"}
                hint={isTr ? "TR mesken ort. ≈ 240 kWh/ay" : "TR residential avg ≈ 240 kWh/mo"}
                unit="kWh"
                value={payload.electricity.monthly_kwh}
                min={0}
                max={1000}
                step={10}
                onChange={(v) => patchElectricity({ monthly_kwh: v })}
              />
            ) : (
              <SliderControl
                label={isTr ? "Aylık Elektrik Faturası" : "Monthly Electricity Bill"}
                hint="≈ 2.59 TRY/kWh"
                unit="TL"
                value={payload.electricity.monthly_bill_try}
                min={0}
                max={3000}
                step={25}
                onChange={(v) => patchElectricity({ monthly_bill_try: v })}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SliderControl
                label={isTr ? "Hane Kişi Sayısı" : "Household Size"}
                unit={isTr ? "kişi" : "ppl"}
                value={payload.electricity.household_size}
                min={1}
                max={8}
                step={1}
                onChange={syncHouseholdSize}
              />
              <SliderControl
                label={isTr ? "Çatı GES / YEK-G Payı" : "Solar PV / Green Tariff"}
                unit="%"
                value={payload.electricity.renewable_share_pct}
                min={0}
                max={100}
                step={5}
                onChange={(v) => patchElectricity({ renewable_share_pct: v })}
              />
            </div>

            <div>
              <div className="text-xs font-semibold mb-2">
                {isTr ? "Şebeke Emisyon Faktörü Sınırı (Ablasyon)" : "Grid Factor Boundary"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    ["consumption_lv", "TR Alçak Gerilim (Varsayılan)", "0.474 kgCO₂e/kWh · EVÇED"],
                    ["consumption_mv", "TR Orta Gerilim", "0.453 kgCO₂e/kWh · EVÇED"],
                    ["production", "TR Üretim Bazlı", "0.438 kgCO₂e/kWh · EVÇED"],
                    ["eu_reference", "AB-27 Referans Senaryosu", "0.251 kgCO₂e/kWh · EEA"],
                  ] as const
                ).map(([id, title, sub]) => {
                  const active = payload.electricity.grid_accounting_mode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => patchElectricity({ grid_accounting_mode: id })}
                      className="text-left rounded-lg px-3 py-2.5 border transition"
                      style={{
                        borderColor: active ? "var(--accent)" : "var(--border)",
                        background: active ? "var(--accent-soft)" : "var(--bg-surface)",
                      }}
                    >
                      <div className="text-xs font-semibold">{title}</div>
                      <div className="font-mono text-[11px] text-[var(--ink-3)]">{sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeStep === 2 && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">
                  {isTr ? "Konut Isınma ve Mutfak Yakıtları" : "Home Heating & Cooking Fuels"}
                </h2>
                <p className="text-xs text-[var(--ink-3)] mt-0.5">
                  {isTr
                    ? "12 aylık ortalama doğalgaz, LPG tüp, kömür ve yakacak odun."
                    : "Annualized monthly natural gas, bottled LPG, coal, and firewood."}
                </p>
              </div>
              <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                {(["m3", "bill_try"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => patchHeating({ natural_gas_input_mode: m })}
                    className={`px-2.5 py-1 text-[11.5px] font-semibold rounded-md transition ${
                      payload.heating.natural_gas_input_mode === m
                        ? "bg-[var(--bg-surface)] text-[var(--ink)] shadow-sm"
                        : "text-[var(--ink-2)]"
                    }`}
                  >
                    {m === "m3" ? "m³" : isTr ? "TL Fatura" : "TL Bill"}
                  </button>
                ))}
              </div>
            </div>

            {payload.heating.natural_gas_input_mode === "m3" ? (
              <SliderControl
                label={isTr ? "Doğalgaz (12 Aylık Ortalama)" : "Natural Gas (12-mo Avg)"}
                hint="BOTAŞ NCV: 2.02 kgCO₂e/m³"
                unit="m³"
                value={payload.heating.natural_gas_m3_per_month}
                min={0}
                max={400}
                step={5}
                onChange={(v) => patchHeating({ natural_gas_m3_per_month: v })}
              />
            ) : (
              <SliderControl
                label={isTr ? "Doğalgaz Faturası (Aylık Ort.)" : "Natural Gas Bill (Avg)"}
                hint="≈ 8.20 TRY/m³"
                unit="TL"
                value={payload.heating.natural_gas_bill_try_per_month}
                min={0}
                max={4000}
                step={25}
                onChange={(v) => patchHeating({ natural_gas_bill_try_per_month: v })}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SliderControl
                label="LPG / Tüpgaz"
                hint={isTr ? "1 mutfak tüpü = 12 kg" : "1 TR cylinder = 12 kg"}
                unit="kg"
                value={payload.heating.lpg_kg_per_month}
                min={0}
                max={60}
                step={3}
                onChange={(v) => patchHeating({ lpg_kg_per_month: v })}
              />
              <SliderControl
                label={isTr ? "Konut Kömürü / Linyit" : "Residential Coal"}
                hint="2.42 kgCO₂e/kg (IPCC)"
                unit="kg"
                value={payload.heating.coal_kg_per_month}
                min={0}
                max={500}
                step={10}
                onChange={(v) => patchHeating({ coal_kg_per_month: v })}
              />
              <SliderControl
                label={isTr ? "Yakacak Odun / Pelet" : "Firewood / Pellets"}
                unit="kg"
                value={payload.heating.wood_kg_per_month}
                min={0}
                max={300}
                step={10}
                onChange={(v) => patchHeating({ wood_kg_per_month: v })}
              />
              <SliderControl
                label="Fuel-Oil / Motorin"
                unit="L"
                value={payload.heating.fuel_oil_liters_per_month}
                min={0}
                max={200}
                step={5}
                onChange={(v) => patchHeating({ fuel_oil_liters_per_month: v })}
              />
            </div>
          </>
        )}

        {activeStep === 3 && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">
                  {isTr ? "Beslenme Alışkanlıkları" : "Dietary Habits"}
                </h2>
                <p className="text-xs text-[var(--ink-3)] mt-0.5">
                  Poore &amp; Nemecek (Science, 2018) LCA meta-analysis
                </p>
              </div>
              <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                {(["profile", "servings"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => patchDiet({ mode: m })}
                    className={`px-2.5 py-1 text-[11.5px] font-semibold rounded-md transition ${
                      payload.diet.mode === m
                        ? "bg-[var(--bg-surface)] text-[var(--ink)] shadow-sm"
                        : "text-[var(--ink-2)]"
                    }`}
                  >
                    {m === "profile"
                      ? isTr
                        ? "Profil"
                        : "Profile"
                      : isTr
                      ? "Haftalık Porsiyon"
                      : "Weekly Servings"}
                  </button>
                ))}
              </div>
            </div>

            {payload.diet.mode === "profile" ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(
                  [
                    ["heavy_meat", isTr ? "Yoğun Et" : "Heavy Meat", "2.63 t/yr"],
                    ["medium_meat", isTr ? "Ortalama Karma" : "Medium Meat", "2.05 t/yr"],
                    ["low_meat", isTr ? "Az Etli Akdeniz" : "Low Meat", "1.68 t/yr"],
                    ["pescatarian", isTr ? "Pesketaryen" : "Pescatarian", "1.43 t/yr"],
                    ["vegetarian", isTr ? "Vejetaryen" : "Vegetarian", "1.35 t/yr"],
                    ["vegan", isTr ? "Vegan / Bitkisel" : "Vegan", "0.90 t/yr"],
                  ] as const
                ).map(([id, title, sub]) => {
                  const active = payload.diet.diet_profile === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => patchDiet({ diet_profile: id })}
                      className="text-left rounded-lg px-3 py-2.5 border transition"
                      style={{
                        borderColor: active ? "var(--accent)" : "var(--border)",
                        background: active ? "var(--accent-soft)" : "var(--bg-surface)",
                      }}
                    >
                      <div className="text-xs font-semibold">{title}</div>
                      <div className="font-mono text-[11px] text-[var(--ink-3)]">{sub}</div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SliderControl
                  label={isTr ? "Kırmızı Et (150g)" : "Beef / Lamb (150g)"}
                  unit={isTr ? "/hf" : "/wk"}
                  value={payload.diet.beef_lamb_servings_per_week}
                  min={0}
                  max={14}
                  step={1}
                  onChange={(v) => patchDiet({ beef_lamb_servings_per_week: v })}
                />
                <SliderControl
                  label={isTr ? "Tavuk / Hindi" : "Poultry"}
                  unit={isTr ? "/hf" : "/wk"}
                  value={payload.diet.poultry_servings_per_week}
                  min={0}
                  max={14}
                  step={1}
                  onChange={(v) => patchDiet({ poultry_servings_per_week: v })}
                />
                <SliderControl
                  label={isTr ? "Balık / Deniz Ürünü" : "Fish / Seafood"}
                  unit={isTr ? "/hf" : "/wk"}
                  value={payload.diet.fish_servings_per_week}
                  min={0}
                  max={10}
                  step={1}
                  onChange={(v) => patchDiet({ fish_servings_per_week: v })}
                />
                <SliderControl
                  label={isTr ? "Süt / Yoğurt / Peynir" : "Dairy"}
                  unit={isTr ? "/hf" : "/wk"}
                  value={payload.diet.dairy_servings_per_week}
                  min={0}
                  max={28}
                  step={1}
                  onChange={(v) => patchDiet({ dairy_servings_per_week: v })}
                />
                <SliderControl
                  label={isTr ? "Yumurta (2 adet)" : "Eggs (2 eggs)"}
                  unit={isTr ? "/hf" : "/wk"}
                  value={payload.diet.eggs_servings_per_week}
                  min={0}
                  max={14}
                  step={1}
                  onChange={(v) => patchDiet({ eggs_servings_per_week: v })}
                />
              </div>
            )}
          </>
        )}

        {activeStep === 4 && (
          <>
            <div>
              <h2 className="text-sm font-semibold">
                {isTr ? "Evsel Atık ve Döngüsel Ayrıştırma" : "Household Waste & Diversion"}
              </h2>
              <p className="text-xs text-[var(--ink-3)] mt-0.5">
                {isTr
                  ? "Düzenli depolama metan faktörü (0.52 kgCO₂e/kg) vs geri dönüşüm & kompost."
                  : "Landfill methane factor (0.52 kgCO₂e/kg) vs. recycling & composting."}
              </p>
            </div>
            <SliderControl
              label={isTr ? "Haftalık Hane Atığı" : "Weekly Household Waste"}
              hint={isTr ? "1 büyük çöp poşeti ≈ 4.5 kg" : "1 large bag ≈ 4.5 kg"}
              unit={isTr ? "kg/hf" : "kg/wk"}
              value={payload.waste.weekly_waste_kg_household}
              min={0}
              max={50}
              step={1}
              onChange={(v) => patchWaste({ weekly_waste_kg_household: v })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SliderControl
                label={isTr ? "Geri Dönüşüm" : "Recycling"}
                unit="%"
                value={payload.waste.recycling_rate_pct}
                min={0}
                max={100}
                step={5}
                onChange={(v) => updateWasteRates(v, payload.waste.compost_rate_pct, "rec")}
              />
              <SliderControl
                label={isTr ? "Organik Kompost" : "Composting"}
                unit="%"
                value={payload.waste.compost_rate_pct}
                min={0}
                max={100}
                step={5}
                onChange={(v) => updateWasteRates(payload.waste.recycling_rate_pct, v, "comp")}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
};

interface SliderProps {
  label: string;
  hint?: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  compact?: boolean;
  onChange: (val: number) => void;
}

const SliderControl: React.FC<SliderProps> = ({
  label,
  hint,
  unit,
  value,
  min,
  max,
  step,
  compact = false,
  onChange,
}) => {
  const fillPct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;
  return (
    <div
      className={
        compact
          ? "space-y-1.5"
          : "rounded-xl p-3 border border-[var(--border)] bg-[var(--bg-subtle)] space-y-2.5"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold truncate">{label}</div>
          {hint && <div className="text-[11px] text-[var(--ink-3)]">{hint}</div>}
        </div>
        <div className="inline-flex items-center gap-1 bg-[var(--bg-surface)] border border-[var(--border)] rounded-md px-2 py-0.5 shrink-0">
          <input
            type="number"
            min={min}
            step={step}
            value={value}
            onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))}
            className="w-14 text-right font-mono text-xs font-semibold bg-transparent outline-none"
          />
          <span className="text-[10.5px] text-[var(--ink-3)]">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="pro-range"
        style={{ "--fill": `${fillPct}%` } as React.CSSProperties}
      />
    </div>
  );
};
