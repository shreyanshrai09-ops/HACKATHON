from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class IncidentCreate(BaseModel):
    type: str
    title: str
    desc: Optional[str] = ""
    severity: str = "warning"
    latitude: float
    longitude: float
    impact_radius_km: float = 0.5
    delay_minutes: int = 0
    suggested_route: Optional[str] = ""
    reported_by: Optional[str] = "system"


class IncidentUpdate(BaseModel):
    severity: Optional[str] = None
    desc: Optional[str] = None
    is_active: Optional[bool] = None
    delay_minutes: Optional[int] = None
    suggested_route: Optional[str] = None


class IncidentResponse(BaseModel):
    id: int
    type: str
    title: str
    desc: str
    severity: str
    latitude: float
    longitude: float
    impact_radius_km: float
    delay_minutes: int
    suggested_route: str
    is_active: bool
    verified: bool
    created_at: datetime

    class Config:
        from_attributes = True
