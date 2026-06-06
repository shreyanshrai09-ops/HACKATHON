# Import all models so SQLAlchemy sees them at metadata creation time
from .user import User, UserSession, Vehicle, SavedRoute, UserImpact
from .traffic import TrafficData, TrafficForecast
from .signal import Intersection, Signal, SignalHistory
from .incident import Incident
from .emergency import Emergency, PollutionTelemetry
from .parking import Parking
from .analytics import CityAnalytics, AuditLog
from .notification import Notification, NotificationPreference

__all__ = [
    "User", "UserSession", "Vehicle", "SavedRoute", "UserImpact",
    "TrafficData", "TrafficForecast",
    "Intersection", "Signal", "SignalHistory",
    "Incident",
    "Emergency", "PollutionTelemetry",
    "Parking",
    "CityAnalytics", "AuditLog",
    "Notification", "NotificationPreference",
]
