"""Backward-compatibility shim — re-exports all models from the new package."""
from app.models import (
    User, UserSession, Vehicle, SavedRoute, UserImpact,
    TrafficData, TrafficForecast,
    Intersection, Signal, SignalHistory,
    Incident,
    Emergency, PollutionTelemetry,
    Parking,
    CityAnalytics, AuditLog,
    Notification, NotificationPreference,
)

# Legacy aliases from original models.py
CommutePlan = None  # Replaced by route_service.plan_commute()
PersonalImpact = UserImpact

__all__ = [
    "User", "UserSession", "Vehicle", "SavedRoute", "UserImpact",
    "TrafficData", "TrafficForecast",
    "Intersection", "Signal", "SignalHistory",
    "Incident", "Emergency", "PollutionTelemetry",
    "Parking", "CityAnalytics", "AuditLog",
    "Notification", "NotificationPreference",
]
