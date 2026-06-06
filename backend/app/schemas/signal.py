from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class SignalState(BaseModel):
    lane: str
    current_state: str
    green_time_seconds: int
    red_time_seconds: int
    current_density: float
    vehicle_count: int
    wait_time_seconds: int
    vehicles_cleared: int
    is_emergency_override: bool


class IntersectionLiveResponse(BaseModel):
    id: int
    name: str
    mode: str
    latitude: float
    longitude: float
    signals: List[SignalState]
    current_cycle: int
    session_vehicles_cleared: int
    emergency_override: bool


class SignalControlRequest(BaseModel):
    """Police/Admin override for signal control."""
    intersection_id: int
    lane: str
    action: str  # force_green | force_red | emergency_override | reset
    duration_seconds: Optional[int] = 60


class EmergencyOverrideRequest(BaseModel):
    active: bool
    corridor: Optional[list] = None
