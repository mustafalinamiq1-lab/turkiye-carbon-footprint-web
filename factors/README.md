# Türkiye Personal Carbon Footprint Emission-Factor Registry

**License:** Creative Commons Attribution 4.0 International (**CC BY 4.0**)  
**Current Default Version:** `v2024.1` (40 source-documented emission factors across 5 categories)  
**Historical Version (Ablation):** `v2023.1` (40 factors using EVÇED 2021 electricity data)

## Overview

This directory contains the versioned, machine-validated emission-factor registry for the *Personal Carbon Footprint Calculation Web System for Türkiye-Specific Lifestyle Emissions* (Contribution **C2**).

Every factor entry strictly conforms to [emission_factors.schema.json](file:///c:/Users/Namık/Desktop/Bitirme%20Projesi/factors/schema/emission_factors.schema.json) and includes:
- `id`, `category`, `subcategory`, bilingual names (`name_en`, `name_tr`)
- Central `value`, `unit`, and `activity_unit`
- Provenance: `source`, `source_citation`, `year`, and `region`
- Uncertainty metadata: `uncertainty_class` (`low`, `medium`, `high`), `uncertainty_pct_low`, `uncertainty_pct_high`

## Factor Count by Category (`v2024.1`)

| Category | Factors | Primary Sources |
| :--- | :---: | :--- |
| **Transport** | 15 | UK DESNZ/DEFRA 2024, EVÇED 2024 + IEA/UITP (electric rail & BEV), IPCC 2006 |
| **Electricity** | 5 | T.C. ETKB EVÇED (`ETKB-EVÇED-FRM-042 Rev.01`, 2022 data), EEA 2024, IPCC AR5/NREL |
| **Heating (Gas/LPG/Solid)** | 5 | IPCC 2006 Vol. 2 + BOTAŞ NCV, TÜİK NIR, DESNZ 2024 |
| **Diet / Food** | 12 | Poore & Nemecek (*Science*, 2018), Scarborough et al. (*Nature Food*, 2023) |
| **Waste** | 3 | UK DESNZ 2024, IPCC 2006, TÜİK Municipal Waste Composition |
| **Total** | **40** | **100% source, year, unit & uncertainty documented** |

## Uncertainty Classes

| Class | Typical Range | Applied To |
| :--- | :--- | :--- |
| `low` | ±5% to ±8% | Official national grid factors (EVÇED), metered natural gas, LPG, fuel oil |
| `medium` | ±15% to ±25% | Road vehicles, public transit occupancy, coal calorific variation, solar LCA, recycling/compost |
| `high` | ±25% to ±50% | Aviation radiative forcing, dolmuş occupancy, dietary/food LCA (Poore & Nemecek ~50× producer spread), landfill methane |

## Updating or Adding a New Registry Version

1. Create a new folder `factors/vYYYY.N/` containing `factors.json`.
2. Validate against `factors/schema/emission_factors.schema.json` using `python backend/scripts/validate_factors.py` (automatically enforced in GitHub Actions CI).
3. Document any methodology or source changes in this README.
