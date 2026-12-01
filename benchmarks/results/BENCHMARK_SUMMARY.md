# Cross-Calculator Consistency Benchmark & Ablation Report (C5)

## Mean Absolute Deviation (MAD) across 5 Türkiye Standard Personas
- **vs. Carbon Footprint Ltd. (Activity-Based):** `0.315 t CO₂e/yr`
- **vs. WWF-UK (Consumption-Based MRIO):** `1.405 t CO₂e/yr` (includes embodied goods/services scope)
- **vs. CoolClimate / US EPA:** `1.095 t CO₂e/yr` (US grid/fleet & consumption scope)

## Persona Results (t CO₂e/year)
| Persona | Ours (Central) | RSS Range | CarbonFootprint Ltd | WWF-UK | CoolClimate/EPA | Top Action Saving |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Istanbul Public-Transit University Student | **3.54** | 3.02–4.22 | 3.25 (+0.28) | 5.40 (-1.86) | 4.85 (-1.31) | `diet_plant_based` (-0.78 t) |
| Ankara Middle-Income Commuter Household | **4.89** | 4.25–5.84 | 4.75 (+0.14) | 6.80 (-1.91) | 6.35 (-1.46) | `diet_plant_based` (-1.15 t) |
| Izmir Frequent-Flyer Corporate Professional | **12.22** | 11.06–13.98 | 11.60 (+0.62) | 13.40 (-1.18) | 12.90 (-0.68) | `diet_plant_based` (-1.73 t) |
| Low-Carbon Eco-Conscious Urban Resident | **2.44** | 2.10–2.92 | 2.35 (+0.09) | 4.10 (-1.66) | 3.80 (-1.36) | `diet_plant_based` (-0.45 t) |
| Anatolian 4-Person Household (LPG Car + Coal/LPG Heating) | **5.79** | 5.10–6.81 | 5.35 (+0.44) | 6.20 (-0.41) | 6.45 (-0.66) | `diet_plant_based` (-1.15 t) |

## Factor-Version & Grid-Accounting Ablation (t CO₂e/year)
| Persona | v2024.1 LV (0.474) | v2023.1 LV (0.481) | Δ Version (kg) | Production Grid (0.438) | EU-27 Grid (0.251) | Uncertainty ±% |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| P1_istanbul_student | 3.535 | 3.548 | +12.6 kg | 3.505 | 3.348 | ±16.9% |
| P2_ankara_commuter | 4.890 | 4.914 | +24.5 kg | 4.853 | 4.658 | ±16.3% |
| P3_izmir_frequent_flyer | 12.216 | 12.256 | +40.3 kg | 12.134 | 11.707 | ±12.0% |
| P4_eco_urban_resident | 2.444 | 2.451 | +6.9 kg | 2.436 | 2.396 | ±16.7% |
| P5_anatolian_family_coal | 5.792 | 5.812 | +19.5 kg | 5.761 | 5.598 | ±14.8% |
