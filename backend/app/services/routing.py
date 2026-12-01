"""Optional OSRM route-distance estimation with Haversine road-factor fallback."""

from __future__ import annotations

import math
from typing import Any

from ..core.config import settings


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


async def estimate_route_distance_km(
    origin_lat: float,
    origin_lon: float,
    dest_lat: float,
    dest_lon: float,
) -> dict[str, Any]:
    """Query public OSRM API for road distance, falling back gracefully to detour-adjusted Haversine."""
    url = (
        f"{settings.osrm_base_url.rstrip('/')}/route/v1/driving/"
        f"{origin_lon},{origin_lat};{dest_lon},{dest_lat}?overview=false"
    )
    try:
        import httpx

        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                payload = resp.json()
                routes = payload.get("routes", [])
                if routes:
                    dist_km = round(routes[0]["distance"] / 1000.0, 2)
                    duration_min = round(routes[0]["duration"] / 60.0, 1)
                    return {
                        "distance_km": dist_km,
                        "duration_min": duration_min,
                        "provider": "osrm",
                        "fallback_used": False,
                    }
    except Exception:
        pass

    # Fallback: straight-line distance × 1.25 typical road circuity factor
    straight_km = haversine_km(origin_lat, origin_lon, dest_lat, dest_lon)
    road_approx_km = round(straight_km * 1.25, 2)
    return {
        "distance_km": road_approx_km,
        "duration_min": None,
        "provider": "haversine_fallback",
        "fallback_used": True,
    }
