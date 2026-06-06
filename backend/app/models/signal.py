from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database.base import Base


class Intersection(Base):
    __tablename__ = "intersections"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    city = Column(String(100), default="Ahmedabad")
    # Modes: four-way | three-way-n | three-way-s | three-way-e
    mode = Column(String(30), default="four-way")
    is_active = Column(Boolean, default=True)
    description = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    signals = relationship("Signal", back_populates="intersection", lazy="select")


class Signal(Base):
    __tablename__ = "signals"

    id = Column(Integer, primary_key=True, index=True)
    intersection_id = Column(Integer, ForeignKey("intersections.id"), nullable=False, index=True)
    lane = Column(String(10), nullable=False)    # N, S, E, W

    # Current live state
    current_state = Column(String(20), default="red")   # green, red, yellow
    green_time_seconds = Column(Integer, default=30)
    red_time_seconds = Column(Integer, default=60)
    current_density = Column(Float, default=0.0)
    vehicle_count = Column(Integer, default=0)
    wait_time_seconds = Column(Integer, default=0)
    vehicles_cleared = Column(Integer, default=0)

    # Control flags
    is_emergency_override = Column(Boolean, default=False)
    missed_cycles = Column(Integer, default=0)    # for starvation prevention
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    intersection = relationship("Intersection", back_populates="signals")


class SignalHistory(Base):
    __tablename__ = "signal_history"

    id = Column(Integer, primary_key=True, index=True)
    intersection_id = Column(Integer, ForeignKey("intersections.id"), index=True)
    lane = Column(String(10))
    state = Column(String(20))
    density = Column(Float)
    green_time = Column(Integer)
    vehicles_cleared = Column(Integer)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
