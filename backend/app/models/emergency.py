from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text
from datetime import datetime
from ..database.base import Base


class Emergency(Base):
    __tablename__ = "emergencies"

    id = Column(Integer, primary_key=True, index=True)
    # Type: ambulance | fire | police
    emergency_type = Column(String(50), default="ambulance")
    vehicle_id = Column(String(100), default="")
    origin_lat = Column(Float, nullable=True)
    origin_lng = Column(Float, nullable=True)
    dest_lat = Column(Float, nullable=True)
    dest_lng = Column(Float, nullable=True)
    destination_name = Column(String(300), default="")

    # Status: active | resolved | cancelled
    status = Column(String(30), default="active", index=True)
    is_corridor_active = Column(Boolean, default=False)
    corridor_intersections = Column(Text, default="[]")  # JSON list of intersection IDs

    # Metrics
    response_time_seconds = Column(Float, nullable=True)
    time_saved_minutes = Column(Float, nullable=True)
    distance_km = Column(Float, nullable=True)

    # Audit
    activated_by = Column(String(100), default="system")
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    resolved_at = Column(DateTime, nullable=True)


class PollutionTelemetry(Base):
    """Pollution analytics — daily / weekly / monthly snapshots."""
    __tablename__ = "pollution_telemetry"

    id = Column(Integer, primary_key=True, index=True)
    timeframe = Column(String(20), index=True)   # daily, weekly, monthly
    co2_kg = Column(Float, default=0.0)
    fuel_waste_liters = Column(Float, default=0.0)
    idling_seconds = Column(Integer, default=0)
    reduction_kg = Column(Float, default=0.0)    # CO2 saved vs baseline
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
