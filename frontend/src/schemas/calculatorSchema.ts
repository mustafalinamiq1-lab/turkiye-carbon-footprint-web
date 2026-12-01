import { z } from "zod";

export const calculationFormSchema = z.object({
  transport: z.object({
    car_fuel_type: z.enum(["petrol", "diesel", "lpg", "hybrid", "ev", "none"]),
    car_km_per_month: z.coerce.number().min(0).max(20000),
    car_occupancy: z.coerce.number().min(1).max(8),
    motorcycle_km_per_month: z.coerce.number().min(0).max(10000),
    bus_km_per_month: z.coerce.number().min(0).max(10000),
    minibus_dolmus_km_per_month: z.coerce.number().min(0).max(10000),
    metro_tram_km_per_month: z.coerce.number().min(0).max(10000),
    rail_yht_km_per_month: z.coerce.number().min(0).max(20000),
    intercity_coach_km_per_month: z.coerce.number().min(0).max(20000),
    ferry_km_per_month: z.coerce.number().min(0).max(5000),
    flight_domestic_km_per_year: z.coerce.number().min(0).max(200000),
    flight_short_haul_km_per_year: z.coerce.number().min(0).max(300000),
    flight_long_haul_km_per_year: z.coerce.number().min(0).max(500000),
  }),
  electricity: z.object({
    input_mode: z.enum(["kwh", "bill_try"]),
    monthly_kwh: z.coerce.number().min(0).max(10000),
    monthly_bill_try: z.coerce.number().min(0).max(100000),
    household_size: z.coerce.number().int().min(1).max(20),
    renewable_share_pct: z.coerce.number().min(0).max(100),
    grid_accounting_mode: z.enum([
      "consumption_lv",
      "consumption_mv",
      "production",
      "eu_reference",
    ]),
  }),
  heating: z.object({
    natural_gas_input_mode: z.enum(["m3", "bill_try"]),
    natural_gas_m3_per_month: z.coerce.number().min(0).max(5000),
    natural_gas_bill_try_per_month: z.coerce.number().min(0).max(100000),
    lpg_kg_per_month: z.coerce.number().min(0).max(1000),
    coal_kg_per_month: z.coerce.number().min(0).max(5000),
    fuel_oil_liters_per_month: z.coerce.number().min(0).max(5000),
    wood_kg_per_month: z.coerce.number().min(0).max(5000),
    household_size: z.coerce.number().int().min(1).max(20),
  }),
  diet: z.object({
    mode: z.enum(["profile", "servings"]),
    diet_profile: z.enum([
      "heavy_meat",
      "medium_meat",
      "low_meat",
      "pescatarian",
      "vegetarian",
      "vegan",
    ]),
    beef_lamb_servings_per_week: z.coerce.number().min(0).max(35),
    poultry_servings_per_week: z.coerce.number().min(0).max(35),
    fish_servings_per_week: z.coerce.number().min(0).max(35),
    dairy_servings_per_week: z.coerce.number().min(0).max(70),
    eggs_servings_per_week: z.coerce.number().min(0).max(42),
  }),
  waste: z
    .object({
      weekly_waste_kg_household: z.coerce.number().min(0).max(500),
      household_size: z.coerce.number().int().min(1).max(20),
      recycling_rate_pct: z.coerce.number().min(0).max(100),
      compost_rate_pct: z.coerce.number().min(0).max(100),
    })
    .refine((w) => w.recycling_rate_pct + w.compost_rate_pct <= 100, {
      message: "Recycling % + Compost % cannot exceed 100%",
      path: ["compost_rate_pct"],
    }),
  options: z.object({
    factor_version: z.string(),
    uncertainty_setting: z.enum(["low", "central", "high"]),
  }),
});

export type CalculationFormValues = z.infer<typeof calculationFormSchema>;
