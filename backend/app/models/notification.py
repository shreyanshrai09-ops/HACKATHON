from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from datetime import datetime
from ..database.base import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    # Types: traffic | incident | weather | emergency | parking | system
    notification_type = Column(String(50), index=True)
    title = Column(String(300), nullable=False)
    message = Column(Text, nullable=False)
    severity = Column(String(30), default="info")   # info | warning | danger | success
    is_read = Column(Boolean, default=False, index=True)
    action_url = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class NotificationPreference(Base):
    __tablename__ = "notification_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    traffic_alerts = Column(Boolean, default=True)
    incident_alerts = Column(Boolean, default=True)
    weather_alerts = Column(Boolean, default=True)
    emergency_alerts = Column(Boolean, default=True)
    parking_alerts = Column(Boolean, default=False)
    email_enabled = Column(Boolean, default=True)
    push_enabled = Column(Boolean, default=True)
    quiet_hours_start = Column(Integer, default=23)  # 11 PM
    quiet_hours_end = Column(Integer, default=6)     # 6 AM
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
