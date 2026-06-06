from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from datetime import datetime
from ..database.base import Base


class Parking(Base):
    __tablename__ = "parking_spaces"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(300), nullable=False)
    address = Column(String(500), default="")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    available_spaces = Column(Integer, default=0)
    total_spaces = Column(Integer, default=100)
    reserved_spaces = Column(Integer, default=0)

    distance_meters = Column(Integer, default=0)   # from default centre
    cost_per_hour = Column(Float, default=0.0)
    walking_time_minutes = Column(Integer, default=5)

    # Features
    is_covered = Column(Boolean, default=False)
    has_ev_charging = Column(Boolean, default=False)
    is_24h = Column(Boolean, default=True)
    # Type: surface | multi-story | underground | on-street
    parking_type = Column(String(50), default="surface")

    is_active = Column(Boolean, default=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
