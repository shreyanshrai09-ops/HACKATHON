from pydantic import BaseModel
from typing import Optional, List


class ParkingResponse(BaseModel):
    id: int
    name: str
    available_spaces: int
    total_spaces: int
    distance_meters: int
    cost_per_hour: float
    walking_time_minutes: int
    latitude: float
    longitude: float
    is_covered: bool
    has_ev_charging: bool
    is_24h: bool
    parking_type: str
    occupancy_pct: float = 0.0

    class Config:
        from_attributes = True


class ParkingRecommendRequest(BaseModel):
    lat: Optional[float] = None
    lng: Optional[float] = None
    max_distance_meters: int = 1000
    ev_required: bool = False
    covered_required: bool = False
