from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text
from datetime import datetime
from ..database.base import Base


class CityAnalytics(Base):
    """Hourly city-wide analytics snapshot."""
    __tablename__ = "city_analytics"

    id = Column(Integer, primary_key=True, index=True)
    snapshot_hour = Column(DateTime, index=True)   # rounded to the hour
    city = Column(String(100), default="Ahmedabad")

    # Throughput
    total_vehicles_cleared = Column(Integer, default=0)
    avg_intersection_delay_s = Column(Float, default=0.0)
    peak_density = Column(Float, default=0.0)
    avg_density = Column(Float, default=0.0)

    # Signal efficiency
    signal_efficiency_pct = Column(Float, default=0.0)
    green_wave_count = Column(Integer, default=0)
    emergency_overrides = Column(Integer, default=0)

    # Environment
    co2_saved_kg = Column(Float, default=0.0)
    fuel_saved_liters = Column(Float, default=0.0)

    # Congestion summary (JSON text)
    worst_intersections = Column(Text, default="[]")
    best_intersections = Column(Text, default="[]")

    created_at = Column(DateTime, default=datetime.utcnow)


class AuditLog(Base):
    """Immutable audit trail for security-sensitive actions."""
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True, index=True)
    action = Column(String(200), nullable=False)
    resource = Column(String(200), default="")
    resource_id = Column(Integer, nullable=True)
    details = Column(Text, default="")
    ip_address = Column(String(50), default="")
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
