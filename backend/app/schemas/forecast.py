from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class ForecastPoint(BaseModel):
    period: str             # 15m, 30m, 1h, 3h, 6h, 24h
    predicted_density: float
    predicted_wait_time: float
    predicted_congestion: str
    predicted_vehicle_count: int
    confidence: float
    valid_until: datetime


class ForecastResponse(BaseModel):
    intersection_id: Optional[int] = None
    city: str = "Ahmedabad"
    generated_at: datetime
    forecasts: List[ForecastPoint]


class PeakHourAnalysis(BaseModel):
    morning_peak: str       # e.g. "08:00–09:30"
    evening_peak: str
    off_peak: str
    recommended_departure: str
    expected_savings_mins: int


class PollutionReport(BaseModel):
    timeframe: str
    co2_kg: float
    fuel_waste_liters: float
    idling_seconds: int
    reduction_kg: float
    reduction_pct: float

    class Config:
        from_attributes = True
