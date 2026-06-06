from pydantic import BaseModel
from typing import Optional, List


class RouteGenerateRequest(BaseModel):
    source: str
    destination: str
    source_lat: Optional[float] = None
    source_lng: Optional[float] = None
    dest_lat: Optional[float] = None
    dest_lng: Optional[float] = None
    # Modes: fastest | eco | safety | night | emergency
    mode: str = "fastest"
    avoid_tolls: bool = False
    avoid_highways: bool = False


class RouteAlternative(BaseModel):
    summary: str
    duration: str
    distance_km: float
    delay_mins: int
    condition: str


class RouteResponse(BaseModel):
    distance_km: float
    distance_text: str
    normal_time: str
    traffic_time: str
    delay_mins: int
    mode: str
    mode_text: str
    start_address: str
    end_address: str
    # Mode-specific extras
    fuel_saved_liters: Optional[float] = None
    co2_saved_kg: Optional[float] = None
    safety_score: Optional[int] = None
    lighting_status: Optional[str] = None
    confidence_score: float = 0.9
    alternatives: List[RouteAlternative] = []
    polyline: Optional[str] = None   # Encoded polyline for map rendering


class RouteCompareResponse(BaseModel):
    fastest: RouteResponse
    eco: RouteResponse
    safety: RouteResponse
    night: RouteResponse


class CommuteRequest(BaseModel):
    office_time: str      # HH:MM
    meeting_time: str     # HH:MM
    preference: str = "fastest"


class CommutePlanResponse(BaseModel):
    best_departure: str
    expected_traffic: str
    recommended_route: str
    estimated_travel_mins: int
