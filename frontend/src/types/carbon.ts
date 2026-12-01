export interface TransportInput {
  car_fuel_type: "petrol" | "diesel" | "lpg" | "hybrid" | "ev" | "none";
  car_km_per_month: number;
  car_occupancy: number;
  motorcycle_km_per_month: number;
  bus_km_per_month: number;
  minibus_dolmus_km_per_month: number;
  metro_tram_km_per_month: number;
  rail_yht_km_per_month: number;
  intercity_coach_km_per_month: number;
  ferry_km_per_month: number;
  flight_domestic_km_per_year: number;
  flight_short_haul_km_per_year: number;
  flight_long_haul_km_per_year: number;
}

export interface ElectricityInput {
  input_mode: "kwh" | "bill_try";
  monthly_kwh: number;
  monthly_bill_try: number;
  tariff_try_per_kwh?: number | null;
  household_size: number;
  renewable_share_pct: number;
  grid_accounting_mode: "consumption_lv" | "consumption_mv" | "production" | "eu_reference";
}

export interface HeatingInput {
  natural_gas_input_mode: "m3" | "bill_try";
  natural_gas_m3_per_month: number;
  natural_gas_bill_try_per_month: number;
  natural_gas_tariff_try_per_m3?: number | null;
  lpg_kg_per_month: number;
  coal_kg_per_month: number;
  fuel_oil_liters_per_month: number;
  wood_kg_per_month: number;
  household_size: number;
}

export interface DietInput {
  mode: "profile" | "servings";
  diet_profile:
    | "heavy_meat"
    | "medium_meat"
    | "low_meat"
    | "pescatarian"
    | "vegetarian"
    | "vegan";
  beef_lamb_servings_per_week: number;
  poultry_servings_per_week: number;
  fish_servings_per_week: number;
  dairy_servings_per_week: number;
  eggs_servings_per_week: number;
}

export interface WasteInput {
  weekly_waste_kg_household: number;
  household_size: number;
  recycling_rate_pct: number;
  compost_rate_pct: number;
}

export interface CalculationOptions {
  factor_version: string;
  uncertainty_setting: "low" | "central" | "high";
}

export interface CalculationPayload {
  transport: TransportInput;
  electricity: ElectricityInput;
  heating: HeatingInput;
  diet: DietInput;
  waste: WasteInput;
  options: CalculationOptions;
}

export interface LineItemBreakdown {
  category: string;
  subcategory: string;
  label_en: string;
  label_tr: string;
  activity_value_annual: number;
  activity_unit: string;
  factor_id: string;
  factor_value: number;
  factor_unit: string;
  factor_source: string;
  factor_citation: string;
  factor_year: number;
  uncertainty_class: "low" | "medium" | "high";
  formula: string;
  monthly_kg_co2e: number;
  annual_kg_co2e: number;
  low_annual_kg_co2e: number;
  high_annual_kg_co2e: number;
  notes: string;
}

export interface CategorySummary {
  category: "transport" | "electricity" | "heating" | "diet" | "waste";
  monthly_kg_co2e: number;
  annual_kg_co2e: number;
  annual_t_co2e: number;
  low_annual_kg_co2e: number;
  high_annual_kg_co2e: number;
  share_pct: number;
  item_count: number;
}

export interface RecommendationItem {
  id: string;
  category: string;
  title_en: string;
  title_tr: string;
  description_en: string;
  description_tr: string;
  estimated_saving_kg_co2e_year: number;
  estimated_saving_t_co2e_year: number;
  percent_of_total: number;
  difficulty: "easy" | "medium" | "high";
  cost_impact: "saves_money" | "neutral" | "investment";
  source: string;
  source_citation: string;
}

export interface CalculationResult {
  registry_version: string;
  uncertainty_setting: string;
  total_monthly_kg_co2e: number;
  total_annual_kg_co2e: number;
  total_annual_t_co2e: number;
  selected_annual_kg_co2e: number;
  selected_annual_t_co2e: number;
  rss_low_annual_kg_co2e: number;
  rss_high_annual_kg_co2e: number;
  rss_low_annual_t_co2e: number;
  rss_high_annual_t_co2e: number;
  linear_low_annual_kg_co2e: number;
  linear_high_annual_kg_co2e: number;
  categories: CategorySummary[];
  breakdown: LineItemBreakdown[];
  recommendations: RecommendationItem[];
  benchmarks: {
    turkiye_per_capita_tco2e_year: number;
    global_per_capita_tco2e_year: number;
    paris_2050_target_tco2e_year: number;
    vs_turkiye_avg_pct: number;
    vs_paris_target_ratio: number;
    source: string;
  };
}

export interface WhatIfResult {
  baseline_annual_t_co2e: number;
  new_annual_t_co2e: number;
  saved_annual_kg_co2e: number;
  saved_annual_t_co2e: number;
  reduction_pct: number;
  applied_action_ids: string[];
  new_result: CalculationResult;
}

export interface EmissionFactor {
  id: string;
  category: string;
  subcategory: string;
  name_en: string;
  name_tr: string;
  value: number;
  unit: string;
  activity_unit: string;
  source: string;
  source_citation: string;
  year: number;
  region: string;
  uncertainty_class: "low" | "medium" | "high";
  uncertainty_pct_low: number;
  uncertainty_pct_high: number;
  notes: string;
}

export interface UserProfile {
  id: number;
  email: string;
  display_name: string;
  preferred_language: "tr" | "en";
  kvkk_consent_at: string;
  created_at: string;
}

export interface SavedCalculation {
  id: number;
  label: string;
  registry_version: string;
  total_annual_t_co2e: number;
  rss_low_annual_t_co2e: number;
  rss_high_annual_t_co2e: number;
  created_at: string;
  input_payload: CalculationPayload;
  result_payload: CalculationResult;
}
