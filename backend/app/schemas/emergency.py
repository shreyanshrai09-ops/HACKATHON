from pydantic import BaseModel
from typing import Optional, List


class EmergencyCreate(BaseModel):
    emergency_type: str = "ambulance"  # ambulance | fire | police
    vehicle_id: Optional[str] = ""
    origin_lat: Optional[float] = None
    origin_lng: Optional[float] = None
    dest_lat: Optional[float] = None
    dest_lng: Optional[float] = None
    destination_name: Optional[str] = ""


class EmergencyActivate(BaseModel):
    active: bool
    emergency_id: Optional[int] = None
    corridor: Optional[List[dict]] = None   # [{lat, lng}, ...]


class EmergencyStatusResponse(BaseModel):
    active: bool
    emergency_id: Optional[int] = None
    emergency_type: Optional[str] = None
    corridor: Optional[List[dict]] = None
    message: str
