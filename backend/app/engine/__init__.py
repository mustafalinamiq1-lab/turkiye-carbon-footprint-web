"""Isolated pure-Python personal carbon footprint calculation engine."""

from .calculator import calculate_footprint
from .models import (
    CalculationInput,
    CalculationOptions,
    CalculationResult,
    CategorySummary,
    DietInput,
    ElectricityInput,
    HeatingInput,
    LineItemBreakdown,
    RecommendationItem,
    TransportInput,
    WasteInput,
    WhatIfResult,
)
from .recommendations import apply_what_if, generate_recommendations
from .registry import EmissionFactor, FactorRegistry, get_registry

__all__ = [
    "CalculationInput",
    "CalculationOptions",
    "CalculationResult",
    "CategorySummary",
    "DietInput",
    "ElectricityInput",
    "EmissionFactor",
    "FactorRegistry",
    "HeatingInput",
    "LineItemBreakdown",
    "RecommendationItem",
    "TransportInput",
    "WasteInput",
    "WhatIfResult",
    "apply_what_if",
    "calculate_footprint",
    "generate_recommendations",
    "get_registry",
]
