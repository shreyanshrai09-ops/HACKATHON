from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class UserProfileResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: str
    phone: str
    role: str
    is_active: bool
    is_verified: bool
    home_address: Optional[str]
    office_address: Optional[str]
    commute_preference: str
    created_at: datetime

    class Config:
        from_attributes = True


class UpdateProfileRequest(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    home_address: Optional[str] = None
    home_lat: Optional[float] = None
    home_lng: Optional[float] = None
    office_address: Optional[str] = None
    office_lat: Optional[float] = None
    office_lng: Optional[float] = None


class UpdatePreferencesRequest(BaseModel):
    commute_preference: Optional[str] = None    # fastest, eco, safety, night
    notification_email: Optional[bool] = None
    notification_push: Optional[bool] = None


class VehicleCreate(BaseModel):
    vehicle_type: str = "car"
    make: Optional[str] = ""
    model: Optional[str] = ""
    registration: Optional[str] = ""
    fuel_type: str = "petrol"
    fuel_efficiency_kmpl: float = 15.0


class SavedRouteCreate(BaseModel):
    name: str
    source_address: str
    source_lat: Optional[float] = None
    source_lng: Optional[float] = None
    dest_address: str
    dest_lat: Optional[float] = None
    dest_lng: Optional[float] = None
    route_mode: str = "fastest"
