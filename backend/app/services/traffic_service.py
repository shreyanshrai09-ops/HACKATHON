"""Traffic service — live frame generation, history, TrafficScore™ calculation."""
import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from ..models.traffic import TrafficData
from ..utils.signal_algorithm import generate_mock_frame
from ..utils.traffic_score import calculate_traffic_score, aggregate_intersection_score


class TrafficService:
    # Shared in-memory emergency state
    _emergency_mode = False
    _emergency_corridor = None
    _cycle_count = 0

    @classmethod
    def get_live_frame(cls) -> dict:
        cls._cycle_count += 1
        frame = generate_mock_frame(
            emergency_override=cls._emergency_mode,
            cycle_count=cls._cycle_count,
        )
        # Attach TrafficScore™
        score_result = aggregate_intersection_score(frame["lanes"])
        frame["traffic_score"] = score_result["score"]
        frame["score_label"] = score_result["label"]
        if cls._emergency_corridor:
            frame["emergency_corridor"] = cls._emergency_corridor
        return frame

    @classmethod
    def set_emergency(cls, active: bool, corridor: list = None):
        cls._emergency_mode = active
        cls._emergency_corridor = corridor if active else None

    @staticmethod
    def get_history(db: Session, hours: int = 1, intersection_id: int = None) -> list:
        since = datetime.utcnow() - timedelta(hours=hours)
        q = db.query(TrafficData).filter(TrafficData.timestamp >= since)
        if intersection_id:
            q = q.filter(TrafficData.intersection_id == intersection_id)
        records = q.order_by(TrafficData.timestamp.desc()).limit(200).all()
        return [
            {
                "id": r.id,
                "lane": r.lane,
                "density": r.density,
                "vehicle_count": r.vehicle_count,
                "wait_time_seconds": r.wait_time_seconds,
                "traffic_score": r.traffic_score,
                "signal_state": r.signal_state,
                "timestamp": r.timestamp.isoformat(),
            }
            for r in records
        ]

    @staticmethod
    def get_score() -> dict:
        density = random.uniform(30, 70)
        wait = random.uniform(25, 65)
        throughput = random.randint(8, 25)
        result = calculate_traffic_score(density, wait, throughput)
        return {
            "score": result["score"],
            "label": result["label"],
            "congestion": result["components"]["congestion_factor"],
            "throughput": throughput,
            "avg_wait_time": round(wait, 1),
            "avg_density": round(density, 1),
        }

    @staticmethod
    def get_heatmap() -> list:
        """Return heatmap data for all known intersections."""
        intersections = [
            {"lat": 23.2423, "lng": 72.6466, "name": "SP Ring Road Jct 2", "intensity": random.uniform(0.7, 1.0)},
            {"lat": 23.2323, "lng": 72.6366, "name": "Swarrnim University", "intensity": random.uniform(0.3, 0.7)},
            {"lat": 23.0772, "lng": 72.5000, "name": "Science City", "intensity": random.uniform(0.2, 0.5)},
            {"lat": 23.0300, "lng": 72.5800, "name": "Sardar Patel Bridge", "intensity": random.uniform(0.6, 0.9)},
            {"lat": 23.0120, "lng": 72.6010, "name": "Metro Trade Plaza", "intensity": random.uniform(0.4, 0.8)},
            {"lat": 23.0225, "lng": 72.5714, "name": "Downtown Central", "intensity": random.uniform(0.5, 0.85)},
        ]
        return [
            {**pt, "intensity": round(pt["intensity"], 2),
             "score": round(pt["intensity"] * 100, 1)}
            for pt in intersections
        ]

    @staticmethod
    def ingest(db: Session, data: dict):
        """Store an OpenCV or external data frame."""
        record = TrafficData(
            intersection_id=data.get("intersection_id"),
            lane=data["lane"],
            density=data["density"],
            vehicle_count=data["vehicle_count"],
            avg_speed_kmph=data.get("avg_speed_kmph", 0),
            source=data.get("source", "opencv"),
        )
        db.add(record)
        db.commit()
        return record
