from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Index
from datetime import datetime
from ..database.base import Base


class TrafficData(Base):
    """Raw traffic telemetry — from OpenCV, WebSocket, or mock source."""
    __tablename__ = "traffic_data"

    id = Column(Integer, primary_key=True, index=True)
    intersection_id = Column(Integer, ForeignKey("intersections.id"), nullable=True, index=True)
    lane = Column(String(10), index=True)        # N, S, E, W
    density = Column(Float, default=0.0)         # 0–100%
    vehicle_count = Column(Integer, default=0)
    avg_speed_kmph = Column(Float, default=0.0)
    wait_time_seconds = Column(Integer, default=0)
    throughput = Column(Integer, default=0)      # vehicles cleared per cycle
    signal_state = Column(String(20), default="red")  # green, red, yellow
    green_time_seconds = Column(Integer, default=30)
    traffic_score = Column(Float, nullable=True)  # TrafficScore™ 0–100
    source = Column(String(50), default="mock")  # opencv, mock, websocket
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    __table_args__ = (
        Index("ix_traffic_data_ts_intersection", "timestamp", "intersection_id"),
    )


class TrafficForecast(Base):
    """AI-generated traffic forecast for a future time window."""
    __tablename__ = "traffic_forecasts"

    id = Column(Integer, primary_key=True, index=True)
    intersection_id = Column(Integer, nullable=True, index=True)
    # Periods: 15m, 30m, 1h, 3h, 6h, 24h
    forecast_period = Column(String(20), index=True)
    predicted_density = Column(Float, default=0.0)
    predicted_wait_time = Column(Float, default=0.0)
    predicted_congestion_level = Column(String(30), default="Moderate")
    predicted_vehicle_count = Column(Integer, default=0)
    confidence_score = Column(Float, default=0.85)
    created_at = Column(DateTime, default=datetime.utcnow)
    valid_until = Column(DateTime)
