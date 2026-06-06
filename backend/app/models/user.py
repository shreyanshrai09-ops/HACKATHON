from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database.base import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(200), default="")
    phone = Column(String(20), default="")
    # Roles: citizen | driver | police | admin | system_admin
    role = Column(String(50), default="citizen", index=True)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)

    # Location preferences
    home_lat = Column(Float, nullable=True)
    home_lng = Column(Float, nullable=True)
    home_address = Column(String(500), default="")
    office_lat = Column(Float, nullable=True)
    office_lng = Column(Float, nullable=True)
    office_address = Column(String(500), default="")

    # Commute preferences
    commute_preference = Column(String(50), default="fastest")
    notification_email = Column(Boolean, default=True)
    notification_push = Column(Boolean, default=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    deleted_at = Column(DateTime, nullable=True)

    # Relationships
    vehicles = relationship("Vehicle", back_populates="user", lazy="select")
    sessions = relationship("UserSession", back_populates="user", lazy="select")
    saved_routes = relationship("SavedRoute", back_populates="user", lazy="select")
    impact = relationship("UserImpact", back_populates="user", uselist=False)


class UserSession(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    refresh_token = Column(String(500), unique=True)
    expires_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    user = relationship("User", back_populates="sessions")


class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    vehicle_type = Column(String(50), default="car")  # car, bike, truck, bus
    make = Column(String(100), default="")
    model = Column(String(100), default="")
    registration = Column(String(50), default="")
    fuel_type = Column(String(30), default="petrol")  # petrol, diesel, electric, cng
    fuel_efficiency_kmpl = Column(Float, default=15.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="vehicles")


class SavedRoute(Base):
    __tablename__ = "saved_routes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(200), default="My Route")
    source_address = Column(String(500))
    source_lat = Column(Float, nullable=True)
    source_lng = Column(Float, nullable=True)
    dest_address = Column(String(500))
    dest_lat = Column(Float, nullable=True)
    dest_lng = Column(Float, nullable=True)
    route_mode = Column(String(50), default="fastest")
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="saved_routes")


class UserImpact(Base):
    __tablename__ = "user_impact"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True, unique=True)
    minutes_saved = Column(Float, default=0.0)
    fuel_saved_liters = Column(Float, default=0.0)
    money_saved_inr = Column(Float, default=0.0)
    co2_reduced_kg = Column(Float, default=0.0)
    trips_completed = Column(Integer, default=0)
    streak_days = Column(Integer, default=0)
    xp_points = Column(Integer, default=0)
    level = Column(String(100), default="Beginner")
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="impact")
