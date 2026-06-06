from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from datetime import datetime
from ..database.base import Base


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    # Types: accident | construction | weather | roadblock | diversion | event | pothole
    type = Column(String(50), index=True)
    title = Column(String(200), nullable=False)
    desc = Column(String(1000), default="")
    # Severity: low | medium | high | critical  (UI uses: danger | warning | info)
    severity = Column(String(30), default="warning", index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    impact_radius_km = Column(Float, default=0.5)
    delay_minutes = Column(Integer, default=0)
    suggested_route = Column(String(500), default="")
    reported_by = Column(String(100), default="system")   # system | police | citizen
    is_active = Column(Boolean, default=True, index=True)
    verified = Column(Boolean, default=False)
    resolved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
