"""Route optimization service — 4 route modes + commute planner."""
import math
import random
from datetime import datetime
from ..schemas.route import RouteResponse, RouteAlternative, CommutePlanResponse

LANDMARKS = {
    "ahmedabad airport": {"lat": 23.0734, "lng": 72.6266},
    "swarrnim university": {"lat": 23.2323, "lng": 72.6366},
    "science city": {"lat": 23.0772, "lng": 72.5000},
    "metro trade plaza": {"lat": 23.0120, "lng": 72.6010},
    "downtown central": {"lat": 23.0225, "lng": 72.5714},
    "sardar patel ring road": {"lat": 23.0300, "lng": 72.5800},
}

MODE_CONFIG = {
    "fastest": {
        "mode_text": "Fastest Route",
        "delay_range": (2, 6),
        "base_adj": 0,
        "fuel_saved": 0.0, "co2_saved": 0.0,
        "safety_score": 75, "lighting": "Standard road lighting",
    },
    "eco": {
        "mode_text": "Eco-Friendly Route (Green Wave)",
        "delay_range": (5, 10),
        "base_adj": 8,
        "fuel_saved_per_km": 0.08, "co2_per_liter": 2.3,
        "safety_score": 78, "lighting": "Normal",
    },
    "safety": {
        "mode_text": "Women Safety Route",
        "delay_range": (3, 8),
        "base_adj": 5,
        "fuel_saved": 0.0, "co2_saved": 0.0,
        "safety_score": 94, "lighting": "98% High-Lux CCTV Monitored Corridors",
    },
    "night": {
        "mode_text": "Night Travel Mode (Lit Expressway)",
        "delay_range": (2, 5),
        "base_adj": 3,
        "fuel_saved": 0.0, "co2_saved": 0.0,
        "safety_score": 88, "lighting": "Fully Lit Expressway (Emergency Services Active)",
    },
    "emergency": {
        "mode_text": "Emergency Priority Route",
        "delay_range": (0, 1),
        "base_adj": -10,
        "fuel_saved": 0.0, "co2_saved": 0.0,
        "safety_score": 100, "lighting": "Emergency Override Active",
    },
}


def _haversine(lat1, lng1, lat2, lng2) -> float:
    """Great-circle distance in km."""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2
    return R * 2 * math.asin(math.sqrt(a))


def _resolve_location(text: str, lat: float = None, lng: float = None) -> tuple:
    if lat and lng:
        return lat, lng, text
    lower = text.lower()
    for name, coords in LANDMARKS.items():
        if name in lower or lower in name:
            return coords["lat"], coords["lng"], text.title()
    # Default to Ahmedabad centre
    return 23.0300, 72.5714, text


class RouteService:
    @staticmethod
    def generate_route(
        source: str, destination: str,
        mode: str = "fastest",
        source_lat: float = None, source_lng: float = None,
        dest_lat: float = None, dest_lng: float = None,
    ) -> RouteResponse:
        cfg = MODE_CONFIG.get(mode, MODE_CONFIG["fastest"])

        src_lat, src_lng, src_name = _resolve_location(source, source_lat, source_lng)
        dst_lat, dst_lng, dst_name = _resolve_location(destination, dest_lat, dest_lng)

        dist_km = round(_haversine(src_lat, src_lng, dst_lat, dst_lng), 2) or 8.4
        base_mins = max(8, round(dist_km * 2.2))
        delay = random.randint(*cfg["delay_range"])

        fuel_saved = round(dist_km * cfg.get("fuel_saved_per_km", 0), 2)
        co2_saved = round(fuel_saved * cfg.get("co2_per_liter", 2.3), 2)

        alternatives = [
            RouteAlternative(
                summary="Sardar Patel Ring Road West",
                duration=f"{base_mins + delay - 2} mins",
                distance_km=dist_km + 1.2,
                delay_mins=delay - 2,
                condition="Moderate Traffic",
            ),
            RouteAlternative(
                summary="Metropolitan Elevated Bypass",
                duration=f"{base_mins + delay + 4} mins",
                distance_km=dist_km + 2.8,
                delay_mins=delay + 4,
                condition="Light Traffic",
            ),
        ]

        return RouteResponse(
            distance_km=dist_km,
            distance_text=f"{dist_km} km",
            normal_time=f"{base_mins} mins",
            traffic_time=f"{base_mins + delay} mins",
            delay_mins=delay,
            mode=mode,
            mode_text=cfg["mode_text"],
            start_address=src_name,
            end_address=dst_name,
            fuel_saved_liters=fuel_saved if fuel_saved > 0 else None,
            co2_saved_kg=co2_saved if co2_saved > 0 else None,
            safety_score=cfg["safety_score"],
            lighting_status=cfg["lighting"],
            confidence_score=round(random.uniform(0.82, 0.97), 2),
            alternatives=alternatives,
        )

    @staticmethod
    def plan_commute(office_time: str, meeting_time: str, preference: str) -> CommutePlanResponse:
        cfg = {
            "fastest": (38, 3, "Moderate", "Science City Elevated Bypass"),
            "eco":     (50, 8, "Low",      "Outer Ring Green Wave Link"),
            "safety":  (47, 6, "Moderate", "Downtown Central Police Corridor"),
            "night":   (42, 4, "Low",      "Sardar Patel Highway Ring Road"),
        }.get(preference, (45, 5, "Moderate", "Science City Elevated Bypass"))

        base_mins, extra, traffic_level, route = cfg
        try:
            parts = office_time.split(":")
            total_mins = int(parts[0]) * 60 + int(parts[1])
            dep = total_mins - (base_mins + extra)
            dep_str = f"{(dep // 60) % 24:02d}:{dep % 60:02d}"
        except Exception:
            dep_str = "08:42"

        return CommutePlanResponse(
            best_departure=dep_str,
            expected_traffic=traffic_level,
            recommended_route=route,
            estimated_travel_mins=base_mins + extra,
        )
