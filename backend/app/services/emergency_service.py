"""Emergency response service — green corridor creation, signal override."""
import json
from datetime import datetime
from sqlalchemy.orm import Session
from ..models.emergency import Emergency
from ..models.signal import Signal
from ..services.traffic_service import TrafficService


DEFAULT_CORRIDOR = [
    {"lat": 23.2323, "lng": 72.6366},
    {"lat": 23.2350, "lng": 72.6400},
    {"lat": 23.2423, "lng": 72.6466},
]


class EmergencyService:
    @staticmethod
    def create(db: Session, data: dict) -> Emergency:
        em = Emergency(
            emergency_type=data.get("emergency_type", "ambulance"),
            vehicle_id=data.get("vehicle_id", ""),
            origin_lat=data.get("origin_lat"),
            origin_lng=data.get("origin_lng"),
            dest_lat=data.get("dest_lat"),
            dest_lng=data.get("dest_lng"),
            destination_name=data.get("destination_name", ""),
            status="active",
        )
        db.add(em)
        db.commit()
        db.refresh(em)
        return em

    @staticmethod
    def activate(db: Session, active: bool, emergency_id: int = None,
                 corridor: list = None) -> dict:
        corridor = corridor or (DEFAULT_CORRIDOR if active else None)
        TrafficService.set_emergency(active, corridor)

        if emergency_id:
            em = db.query(Emergency).filter(Emergency.id == emergency_id).first()
            if em:
                em.status = "active" if active else "resolved"
                em.is_corridor_active = active
                em.corridor_intersections = json.dumps(corridor or [])
                if not active:
                    em.resolved_at = datetime.utcnow()
                db.commit()

        if active:
            return {
                "active": True,
                "emergency_id": emergency_id,
                "emergency_type": "ambulance",
                "corridor": corridor,
                "message": "🚨 Emergency Mode Active: Priority corridor highlighted on SP Ring Road.",
                "event": "emergency_active",
            }
        return {
            "active": False,
            "corridor": None,
            "message": "Emergency corridor cleared. Normal AI scheduler routing active.",
            "event": "emergency_deactivated",
        }

    @staticmethod
    def get_status() -> dict:
        is_active = TrafficService._emergency_mode
        return {
            "active": is_active,
            "corridor": TrafficService._emergency_corridor,
            "message": (
                "Emergency corridor active on SP Ring Road."
                if is_active else
                "No active emergency. Normal signal operations."
            ),
        }
