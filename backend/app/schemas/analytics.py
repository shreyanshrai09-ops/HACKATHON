from pydantic import BaseModel
from typing import List, Optional


class AnalyticsCityResponse(BaseModel):
    city: str
    snapshot_hour: str
    total_vehicles_cleared: int
    avg_intersection_delay_s: float
    signal_efficiency_pct: float
    peak_density: float
    avg_density: float
    co2_saved_kg: float
    fuel_saved_liters: float
    emergency_overrides: int
    green_wave_count: int
    worst_intersections: List[dict]
    best_intersections: List[dict]


class IntersectionReportItem(BaseModel):
    id: int
    name: str
    avg_delay_s: float
    avg_density: float
    throughput: int
    efficiency_pct: float
    city: str
    latitude: float
    longitude: float


class UserImpactResponse(BaseModel):
    user_id: Optional[int] = None
    minutes_saved: float
    fuel_saved_liters: float
    money_saved_inr: float
    co2_reduced_kg: float
    trips_completed: int
    streak_days: int
    xp_points: int
    level: str

    class Config:
        from_attributes = True
