from pydantic import BaseModel
from typing import Optional, List


class WeatherResponse(BaseModel):
    city: str
    condition: str
    description: str
    temp_c: float
    feels_like_c: Optional[float] = None
    humidity_pct: Optional[int] = None
    wind_kmph: Optional[float] = None
    visibility_m: int
    flood_risk: str
    delay_percentage: int
    alerts: List[str]
    traffic_impact: str


class WeatherImpactResponse(BaseModel):
    impact_score: float           # 0–100, higher = worse impact
    delay_pct: int
    flood_risk: str
    recommended_action: str
    affected_routes: List[str]
    brake_safety_index: float     # 0–1, lower = more dangerous
