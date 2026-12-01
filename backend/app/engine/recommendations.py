"""Savings-ranked mitigation recommendation & interactive What-If engine (Contribution C4).

Grounded in Wynes & Nicholas (2017) so high-impact actions (car-free / modal shift,
avoiding flights, plant-forward diet, clean home energy) are quantified and ranked
strictly by estimated tCO2e/year saved.
"""

from __future__ import annotations

import copy
from dataclasses import dataclass
from typing import Callable

from .calculator import calculate_footprint
from .models import (
    CalculationInput,
    CalculationResult,
    RecommendationItem,
    WhatIfResult,
)
from .registry import FactorRegistry, get_registry


@dataclass(frozen=True)
class _ActionSpec:
    id: str
    category: str
    title_en: str
    title_tr: str
    description_en: str
    description_tr: str
    difficulty: str
    cost_impact: str
    source: str
    source_citation: str
    applies: Callable[[CalculationInput], bool]
    transform: Callable[[CalculationInput], None]


def _shift_car_to_transit(inp: CalculationInput) -> None:
    shifted = inp.transport.car_km_per_month * 0.50
    inp.transport.car_km_per_month -= shifted
    inp.transport.metro_tram_km_per_month += shifted * 0.7
    inp.transport.bus_km_per_month += shifted * 0.3


def _switch_car_to_ev(inp: CalculationInput) -> None:
    inp.transport.car_fuel_type = "ev"


def _carpool_commute(inp: CalculationInput) -> None:
    inp.transport.car_occupancy = max(inp.transport.car_occupancy, 2.0)


def _replace_domestic_flights_with_yht(inp: CalculationInput) -> None:
    replaced_km = inp.transport.flight_domestic_km_per_year * 0.60
    inp.transport.flight_domestic_km_per_year -= replaced_km
    inp.transport.rail_yht_km_per_month += replaced_km / 12.0


def _reduce_international_flights(inp: CalculationInput) -> None:
    # Avoid one short-haul (~2500 km RT) or 30% of long-haul flights
    if inp.transport.flight_long_haul_km_per_year > 0:
        inp.transport.flight_long_haul_km_per_year *= 0.65
    if inp.transport.flight_short_haul_km_per_year > 0:
        inp.transport.flight_short_haul_km_per_year *= 0.60


def _switch_green_electricity(inp: CalculationInput) -> None:
    inp.electricity.renewable_share_pct = min(100.0, max(inp.electricity.renewable_share_pct, 80.0))


def _reduce_electricity_15pct(inp: CalculationInput) -> None:
    inp.electricity.monthly_kwh *= 0.85
    inp.electricity.monthly_bill_try *= 0.85


def _insulate_and_lower_thermostat(inp: CalculationInput) -> None:
    # ~18% residential heating energy reduction via 2°C thermostat lowering + draft sealing/insulation
    inp.heating.natural_gas_m3_per_month *= 0.82
    inp.heating.natural_gas_bill_try_per_month *= 0.82
    inp.heating.coal_kg_per_month *= 0.82
    inp.heating.fuel_oil_liters_per_month *= 0.82


def _replace_coal_with_natural_gas(inp: CalculationInput) -> None:
    # 1 kg coal (~25 MJ) replaced by ~0.70 m3 natural gas (~25.2 MJ) at higher boiler efficiency (~0.62 m3)
    coal_kg = inp.heating.coal_kg_per_month
    inp.heating.coal_kg_per_month = 0.0
    inp.heating.natural_gas_input_mode = "m3"
    inp.heating.natural_gas_m3_per_month += coal_kg * 0.62


def _shift_diet_lower_meat(inp: CalculationInput) -> None:
    if inp.diet.mode == "profile":
        step_down = {
            "heavy_meat": "low_meat",
            "medium_meat": "low_meat",
            "low_meat": "vegetarian",
            "pescatarian": "vegetarian",
            "vegetarian": "vegan",
        }
        inp.diet.diet_profile = step_down.get(inp.diet.diet_profile, inp.diet.diet_profile)
    else:
        # Cut red meat servings by 75% and dairy by 25%
        inp.diet.beef_lamb_servings_per_week *= 0.25
        inp.diet.dairy_servings_per_week *= 0.75


def _shift_diet_plant_based(inp: CalculationInput) -> None:
    if inp.diet.mode == "profile":
        inp.diet.diet_profile = "vegan"
    else:
        inp.diet.beef_lamb_servings_per_week = 0.0
        inp.diet.poultry_servings_per_week = 0.0
        inp.diet.fish_servings_per_week = 0.0
        inp.diet.dairy_servings_per_week *= 0.2
        inp.diet.eggs_servings_per_week = 0.0


def _boost_recycling_composting(inp: CalculationInput) -> None:
    inp.waste.recycling_rate_pct = max(inp.waste.recycling_rate_pct, 50.0)
    inp.waste.compost_rate_pct = max(inp.waste.compost_rate_pct, 30.0)
    if inp.waste.recycling_rate_pct + inp.waste.compost_rate_pct > 100.0:
        inp.waste.compost_rate_pct = 100.0 - inp.waste.recycling_rate_pct


ACTION_CATALOG: list[_ActionSpec] = [
    _ActionSpec(
        id="shift_car_50pct_public_transit",
        category="transport",
        title_en="Shift 50% of Car Trips to Metro & Bus",
        title_tr="Araç Yolculuklarının %50'sini Metro ve Otobüse Kaydırın",
        description_en="Replace half of monthly private car distance with urban electric rail (metro/Marmaray/tram) and city buses.",
        description_tr="Aylık özel araç mesafenizin yarısını metro, Marmaray, tramvay ve şehir içi otobüs ile gerçekleştirin.",
        difficulty="medium",
        cost_impact="saves_money",
        source="Wynes & Nicholas (2017); EVÇED (2024)",
        source_citation="Wynes & Nicholas, Environ. Res. Lett. 12 (2017) 074024; EVÇED 2024 urban electric rail factor.",
        applies=lambda i: i.transport.car_km_per_month >= 50 and i.transport.car_fuel_type != "none",
        transform=_shift_car_to_transit,
    ),
    _ActionSpec(
        id="switch_car_to_ev",
        category="transport",
        title_en="Switch Combustion Car to Battery Electric Vehicle (BEV)",
        title_tr="İçten Yanmalı Aracı Elektrikli Otomobile (BEV) Geçirin",
        description_en="Replace petrol, diesel, LPG, or hybrid car travel with a battery electric vehicle charged on the Türkiye grid.",
        description_tr="Benzinli, dizel veya LPG'li araç kullanımını Türkiye elektrik şebekesinden şarj edilen elektrikli araçla değiştirin.",
        difficulty="high",
        cost_impact="investment",
        source="IEA (2024); EVÇED (2024)",
        source_citation="DESNZ 2024 BEV energy intensity (0.18 kWh/km) coupled with EVÇED 2024 Türkiye consumption-point grid factor.",
        applies=lambda i: i.transport.car_km_per_month >= 100
        and i.transport.car_fuel_type in {"petrol", "diesel", "lpg", "hybrid"},
        transform=_switch_car_to_ev,
    ),
    _ActionSpec(
        id="carpool_commute",
        category="transport",
        title_en="Share Commutes (Carpool Occupancy ≥ 2)",
        title_tr="Yolculuk Paylaşımı Yapın (Araç Doluluğu ≥ 2 Kişi)",
        description_en="Share regular commutes with at least one colleague or family member, halving per-person car emissions.",
        description_tr="Düzenli işe/okula gidiş gelişlerde en az bir kişiyle araç paylaşarak kişi başı emisyonu yarıya indirin.",
        difficulty="easy",
        cost_impact="saves_money",
        source="DESNZ (2024)",
        source_citation="Per-passenger vehicle allocation principle (DESNZ 2024).",
        applies=lambda i: i.transport.car_km_per_month >= 80
        and i.transport.car_fuel_type != "none"
        and i.transport.car_occupancy < 1.8,
        transform=_carpool_commute,
    ),
    _ActionSpec(
        id="replace_domestic_flights_yht",
        category="transport",
        title_en="Replace 60% of Domestic Flights with High-Speed Rail (YHT)",
        title_tr="Yurt İçi Uçuşların %60'ını Yüksek Hızlı Tren (YHT) ile Değiştirin",
        description_en="Use YHT electric high-speed rail on corridors like Istanbul–Ankara–Eskişehir–Konya instead of short domestic flights.",
        description_tr="İstanbul–Ankara–Eskişehir–Konya gibi hatlarda kısa mesafe uçuş yerine elektrikli YHT tercih edin.",
        difficulty="easy",
        cost_impact="saves_money",
        source="Wynes & Nicholas (2017); EVÇED (2024)",
        source_citation="DESNZ 2024 domestic flight RF factor (0.255) vs. EVÇED-adjusted YHT rail (0.036 kgCO2e/pkm).",
        applies=lambda i: i.transport.flight_domestic_km_per_year >= 300,
        transform=_replace_domestic_flights_with_yht,
    ),
    _ActionSpec(
        id="reduce_international_flights",
        category="transport",
        title_en="Cut International Air Travel by ~35–40%",
        title_tr="Uluslararası Uçak Seyahatlerini %35–40 Azaltın",
        description_en="Avoid one or more international round-trip flights per year via virtual meetings or closer regional holidays.",
        description_tr="Yılda bir veya daha fazla yurt dışı uçuşunu çevrimiçi toplantı ya da daha yakın destinasyonlarla ikame edin.",
        difficulty="medium",
        cost_impact="saves_money",
        source="Wynes & Nicholas (2017)",
        source_citation="Wynes & Nicholas, Environ. Res. Lett. 12 (2017): avoiding a transatlantic flight saves ~1.6 tCO2e/yr.",
        applies=lambda i: (
            i.transport.flight_short_haul_km_per_year + i.transport.flight_long_haul_km_per_year
        )
        >= 1000,
        transform=_reduce_international_flights,
    ),
    _ActionSpec(
        id="switch_green_electricity_80pct",
        category="electricity",
        title_en="Switch to Certified Green Tariff / Rooftop Solar (80%)",
        title_tr="Yeşil Elektrik Tarifesine (YEK-G) veya Çatı GES'e Geçin (%80)",
        description_en="Cover 80% of household electricity via Türkiye YEK-G certified renewable tariff or rooftop solar PV.",
        description_tr="Ev elektriğinizin %80'ini YEK-G sertifikalı yenilenebilir enerji tarifesi veya çatı güneş paneli ile karşılayın.",
        difficulty="medium",
        cost_impact="investment",
        source="EVÇED (2024); IPCC AR5",
        source_citation="EVÇED 2024 TR LV grid (0.474 kgCO2e/kWh) vs. IPCC AR5 solar PV lifecycle (0.045 kgCO2e/kWh).",
        applies=lambda i: (i.electricity.monthly_kwh > 0 or i.electricity.monthly_bill_try > 0)
        and i.electricity.renewable_share_pct < 75,
        transform=_switch_green_electricity,
    ),
    _ActionSpec(
        id="electricity_efficiency_15pct",
        category="electricity",
        title_en="Cut Home Electricity Use by 15% (LED, A+++ Appliances, Standby)",
        title_tr="Ev Elektrik Tüketimini %15 Azaltın (LED, Verimli Cihazlar)",
        description_en="Eliminate standby loads, switch fully to LED lighting, and optimize A/C and refrigerator setpoints.",
        description_tr="Bekleme (standby) tüketimini kesin, LED aydınlatmaya geçin ve klima/buzdolabı verimliliğini artırın.",
        difficulty="easy",
        cost_impact="saves_money",
        source="EVÇED / IEA Efficiency",
        source_citation="T.C. ETKB Energy Efficiency residential savings benchmarks (10–20%).",
        applies=lambda i: i.electricity.monthly_kwh >= 50 or i.electricity.monthly_bill_try >= 150,
        transform=_reduce_electricity_15pct,
    ),
    _ActionSpec(
        id="heating_thermostat_insulation",
        category="heating",
        title_en="Lower Heating Thermostat by 2°C & Improve Insulation (-18%)",
        title_tr="Kombi/Isıtma Sıcaklığını 2°C Düşürün ve Yalıtımı İyileştirin (-%18)",
        description_en="Each 1°C reduction saves ~6–7% heating fuel; adding radiator reflectors and window seals reaches ~18% savings.",
        description_tr="Her 1°C düşüş yaklaşık %6–7 yakıt tasarrufu sağlar; pencere fitili ve termostatik vana ile %18'e ulaşılır.",
        difficulty="easy",
        cost_impact="saves_money",
        source="IEA / ETKB Energy Efficiency",
        source_citation="IEA Residential Heating Efficiency & T.C. ETKB Verimlilik Rehberi.",
        applies=lambda i: (
            i.heating.natural_gas_m3_per_month > 10
            or i.heating.natural_gas_bill_try_per_month > 100
            or i.heating.coal_kg_per_month > 20
            or i.heating.fuel_oil_liters_per_month > 10
        ),
        transform=_insulate_and_lower_thermostat,
    ),
    _ActionSpec(
        id="replace_coal_with_natural_gas",
        category="heating",
        title_en="Transition Residential Coal Heating to Condensing Natural Gas",
        title_tr="Kömürlü Isınmadan Yoğuşmalı Doğalgaz Sistemine Geçin",
        description_en="Replacing coal stoves/boilers with condensing natural gas cuts heating CO2e nearly in half and slashes local air pollution.",
        description_tr="Kömür sobası/kazanı yerine yoğuşmalı doğalgaz kullanımı ısıtma kaynaklı CO2e emisyonunu neredeyse yarıya indirir.",
        difficulty="high",
        cost_impact="investment",
        source="IPCC 2006; TÜİK NIR",
        source_citation="IPCC 2006 Vol. 2 Coal (96.1 kgCO2/GJ) vs. Natural Gas (56.1 kgCO2/GJ) plus boiler efficiency gain.",
        applies=lambda i: i.heating.coal_kg_per_month >= 30,
        transform=_replace_coal_with_natural_gas,
    ),
    _ActionSpec(
        id="diet_reduce_red_meat",
        category="diet",
        title_en="Adopt Mediterranean Low-Meat Diet (Cut Red Meat 75%)",
        title_tr="Akdeniz Tipi Az Etli Beslenmeye Geçin (Kırmızı Eti %75 Azaltın)",
        description_en="Replace most beef and lamb meals with legumes (lentils, chickpeas, beans), vegetables, or poultry.",
        description_tr="Kırmızı et öğünlerinin çoğunu baklagil (mercimek, nohut, fasulye), sebze yemekleri veya kümes hayvanlarıyla değiştirin.",
        difficulty="easy",
        cost_impact="saves_money",
        source="Poore & Nemecek (2018)",
        source_citation="Poore & Nemecek, Science 360 (2018) 987–992; Scarborough et al., Nature Food (2023).",
        applies=lambda i: (
            (i.diet.mode == "profile" and i.diet.diet_profile in {"heavy_meat", "medium_meat", "low_meat", "pescatarian"})
            or (i.diet.mode == "servings" and (i.diet.beef_lamb_servings_per_week >= 1 or i.diet.dairy_servings_per_week >= 5))
        ),
        transform=_shift_diet_lower_meat,
    ),
    _ActionSpec(
        id="diet_plant_based",
        category="diet",
        title_en="Transition to a Fully Plant-Based (Vegan) Diet",
        title_tr="Tamamen Bitkisel (Vegan) Beslenmeye Geçin",
        description_en="Eliminate meat, fish, eggs, and most dairy for the highest dietary greenhouse-gas reduction.",
        description_tr="Et, balık, yumurta ve süt ürünlerini bitkisel proteinlerle ikame ederek beslenme kaynaklı en yüksek tasarrufu sağlayın.",
        difficulty="high",
        cost_impact="saves_money",
        source="Wynes & Nicholas (2017); Poore & Nemecek (2018)",
        source_citation="Wynes & Nicholas (2017) ~0.8 tCO2e/yr; Poore & Nemecek (2018) plant-based dietary LCA.",
        applies=lambda i: (
            (i.diet.mode == "profile" and i.diet.diet_profile != "vegan")
            or (
                i.diet.mode == "servings"
                and (
                    i.diet.beef_lamb_servings_per_week
                    + i.diet.poultry_servings_per_week
                    + i.diet.fish_servings_per_week
                    + i.diet.eggs_servings_per_week
                )
                >= 2
            )
        ),
        transform=_shift_diet_plant_based,
    ),
    _ActionSpec(
        id="waste_recycle_compost",
        category="waste",
        title_en="Separate Recyclables (50%) & Compost Kitchen Waste (30%)",
        title_tr="Atıkları Ayrıştırın (%50 Geri Dönüşüm) ve Mutfak Kompostu Yapın (%30)",
        description_en="Divert paper, plastic, glass, metal, and food scraps away from municipal landfill methane generation.",
        description_tr="Kağıt, plastik, cam, metal ve organik mutfak atıklarını düzenli depolama sahasından uzaklaştırarak metan salımını önleyin.",
        difficulty="easy",
        cost_impact="neutral",
        source="DESNZ (2024); Sıfır Atık",
        source_citation="UK DESNZ 2024 landfill (0.52) vs. recycling (0.021) & composting (0.010 kgCO2e/kg).",
        applies=lambda i: i.waste.weekly_waste_kg_household >= 2
        and (i.waste.recycling_rate_pct + i.waste.compost_rate_pct) < 75,
        transform=_boost_recycling_composting,
    ),
]

ACTION_BY_ID: dict[str, _ActionSpec] = {spec.id: spec for spec in ACTION_CATALOG}


def generate_recommendations(
    calc_input: CalculationInput,
    baseline_result: CalculationResult,
    registry: FactorRegistry | None = None,
) -> list[RecommendationItem]:
    """Evaluate all applicable reduction actions and rank strictly by tCO2e/yr saved."""
    reg = registry or get_registry(calc_input.options.factor_version)
    baseline_kg = baseline_result.total_annual_kg_co2e
    recs: list[RecommendationItem] = []

    for spec in ACTION_CATALOG:
        if not spec.applies(calc_input):
            continue
        modified = copy.deepcopy(calc_input)
        spec.transform(modified)
        new_res = calculate_footprint(modified, registry=reg, include_recommendations=False)
        saving_kg = baseline_kg - new_res.total_annual_kg_co2e
        if saving_kg <= 1.0:  # ignore negligible < 1 kg/yr noise
            continue
        pct = (saving_kg / baseline_kg * 100.0) if baseline_kg > 0 else 0.0
        recs.append(
            RecommendationItem(
                id=spec.id,
                category=spec.category,
                title_en=spec.title_en,
                title_tr=spec.title_tr,
                description_en=spec.description_en,
                description_tr=spec.description_tr,
                estimated_saving_kg_co2e_year=round(saving_kg, 2),
                estimated_saving_t_co2e_year=round(saving_kg / 1000.0, 4),
                percent_of_total=round(pct, 2),
                difficulty=spec.difficulty,
                cost_impact=spec.cost_impact,
                source=spec.source,
                source_citation=spec.source_citation,
            )
        )

    # Strictly rank by estimated savings descending (Wynes & Nicholas, 2017)
    recs.sort(key=lambda r: r.estimated_saving_kg_co2e_year, reverse=True)
    return recs


def apply_what_if(
    calc_input: CalculationInput,
    action_ids: list[str],
    registry: FactorRegistry | None = None,
) -> WhatIfResult:
    """Apply a user-selected set of mitigation actions and fully recalculate footprint."""
    reg = registry or get_registry(calc_input.options.factor_version)
    baseline = calculate_footprint(calc_input, registry=reg, include_recommendations=False)

    modified = copy.deepcopy(calc_input)
    applied: list[str] = []
    # Apply in deterministic catalog order to handle overlapping selections cleanly
    selected_set = set(action_ids)
    for spec in ACTION_CATALOG:
        if spec.id in selected_set and spec.applies(modified):
            spec.transform(modified)
            applied.append(spec.id)

    unknown = [aid for aid in action_ids if aid not in ACTION_BY_ID]
    if unknown:
        raise ValueError(f"Unknown what-if action IDs: {unknown}")

    new_res = calculate_footprint(modified, registry=reg, include_recommendations=True)
    saved_kg = max(0.0, baseline.total_annual_kg_co2e - new_res.total_annual_kg_co2e)
    reduction_pct = (
        (saved_kg / baseline.total_annual_kg_co2e) * 100.0 if baseline.total_annual_kg_co2e > 0 else 0.0
    )

    return WhatIfResult(
        baseline_annual_t_co2e=baseline.total_annual_t_co2e,
        new_annual_t_co2e=new_res.total_annual_t_co2e,
        saved_annual_kg_co2e=round(saved_kg, 2),
        saved_annual_t_co2e=round(saved_kg / 1000.0, 4),
        reduction_pct=round(reduction_pct, 2),
        applied_action_ids=applied,
        new_result=new_res,
    )
