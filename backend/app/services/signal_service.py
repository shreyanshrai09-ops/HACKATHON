"""Signal control service — adaptive algorithm, intersection management."""
import random
from sqlalchemy.orm import Session
from ..models.signal import Intersection, Signal, SignalHistory
from ..utils.signal_algorithm import calculate_green_time, generate_mock_frame


class SignalService:
    @staticmethod
    def get_live_signals(db: Session) -> list:
        intersections = db.query(Intersection).filter(Intersection.is_active == True).all()
        result = []
        for inter in intersections:
            signals = db.query(Signal).filter(Signal.intersection_id == inter.id).all()
            # Simulate a live tick: pick random active lane
            active_idx = random.randint(0, max(0, len(signals) - 1))
            total_cleared = 0
            sig_data = []
            for i, sig in enumerate(signals):
                is_active = (i == active_idx)
                density = random.uniform(15, 85)
                green_t = calculate_green_time(density, sig.missed_cycles or 0) if is_active else 0
                cleared = round(density * green_t * 0.02) if is_active else 0
                total_cleared += cleared
                sig_data.append({
                    "lane": sig.lane,
                    "current_state": "green" if is_active else "red",
                    "green_time_seconds": green_t,
                    "red_time_seconds": 60,
                    "current_density": round(density, 1),
                    "vehicle_count": round(density * 0.18),
                    "wait_time_seconds": 0 if is_active else round(20 + density * 0.4),
                    "vehicles_cleared": cleared,
                    "is_emergency_override": sig.is_emergency_override,
                })
            result.append({
                "id": inter.id,
                "name": inter.name,
                "mode": inter.mode,
                "latitude": inter.latitude,
                "longitude": inter.longitude,
                "signals": sig_data,
                "current_cycle": random.randint(10, 100),
                "session_vehicles_cleared": total_cleared,
                "emergency_override": any(s["is_emergency_override"] for s in sig_data),
            })
        return result

    @staticmethod
    def control_signal(db: Session, intersection_id: int, lane: str, action: str,
                       duration: int = 60) -> dict:
        signal = db.query(Signal).filter(
            Signal.intersection_id == intersection_id,
            Signal.lane == lane,
        ).first()
        if not signal:
            return {"success": False, "message": "Signal not found"}

        if action == "force_green":
            signal.current_state = "green"
            signal.green_time_seconds = duration
        elif action == "force_red":
            signal.current_state = "red"
        elif action == "emergency_override":
            signal.is_emergency_override = True
            signal.current_state = "green"
            signal.green_time_seconds = 120
        elif action == "reset":
            signal.is_emergency_override = False
            signal.current_state = "red"
            signal.green_time_seconds = 30

        db.add(SignalHistory(
            intersection_id=intersection_id,
            lane=lane,
            state=signal.current_state,
            density=signal.current_density,
            green_time=signal.green_time_seconds,
            vehicles_cleared=signal.vehicles_cleared,
        ))
        db.commit()
        return {"success": True, "message": f"Signal {lane} at intersection {intersection_id}: {action}"}

    @staticmethod
    def get_history(db: Session, intersection_id: int = None, limit: int = 50) -> list:
        q = db.query(SignalHistory)
        if intersection_id:
            q = q.filter(SignalHistory.intersection_id == intersection_id)
        records = q.order_by(SignalHistory.timestamp.desc()).limit(limit).all()
        return [
            {
                "intersection_id": r.intersection_id,
                "lane": r.lane,
                "state": r.state,
                "density": r.density,
                "green_time": r.green_time,
                "vehicles_cleared": r.vehicles_cleared,
                "timestamp": r.timestamp.isoformat(),
            }
            for r in records
        ]
