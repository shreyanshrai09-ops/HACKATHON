from pydantic import BaseModel
from typing import Optional, Dict
from datetime import datetime


class LaneData(BaseModel):
    density: float
    signal: str
    vehicle_count: int
    green_time: int
    vehicles_cleared: int
    wait_time: int
    avg_speed_kmph: Optional[float] = 0.0


class TrafficFrame(BaseModel):
    """Live traffic telemetry frame (WebSocket and REST)."""
    timestamp: int
    lanes: Dict[str, LaneData]
    current_cycle: int
    session_vehicles_cleared: int
    emergency_override: bool = False
    active_lane: str
    traffic_score: Optional[float] = None
    score_label: Optional[str] = None
    emergency_corridor: Optional[list] = None


class TrafficIngestRequest(BaseModel):
    """Endpoint for OpenCV systems to POST raw detections."""
    intersection_id: Optional[int] = None
    lane: str
    vehicle_count: int
    density: float
    avg_speed_kmph: float = 0.0
    source: str = "opencv"


class TrafficHistoryQuery(BaseModel):
    intersection_id: Optional[int] = None
    lane: Optional[str] = None
    hours: int = 1


class TrafficScoreResponse(BaseModel):
    score: float
    label: str
    congestion: float
    throughput: int
    avg_wait_time: float
    avg_density: float
