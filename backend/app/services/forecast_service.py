"""Forecast service — 6-period traffic prediction engine."""
import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session


PERIODS = [
    ("15m", 15), ("30m", 30), ("1h", 60), ("3h", 180), ("6h", 360), ("24h", 1440)
]

CONGESTION_LEVELS = ["Smooth", "Light", "Moderate", "Heavy", "Critical"]


def _hour_factor(future_hour: int) -> float:
    """Simulate hour-of-day traffic pattern."""
    if future_hour in [8, 9, 17, 18, 19]:
        return 1.5
    if future_hour in [7, 10, 16, 20]:
        return 1.2
    if future_hour in [0, 1, 2, 3, 4, 5]:
        return 0.4
    return 1.0


class ForecastService:
    @staticmethod
    def get_forecasts(db: Session = None) -> dict:
        now = datetime.utcnow()
        forecasts = []
        base_density = random.uniform(35, 65)

        for period_label, minutes in PERIODS:
            future = now + timedelta(minutes=minutes)
            factor = _hour_factor(future.hour)
            density = min(100, base_density * factor + random.uniform(-8, 8))
            wait = round(max(5, density * 0.7 + random.uniform(-5, 5)), 1)
            vcount = round(density * 2.2)
            cong_idx = min(4, int(density / 20))
            confidence = max(0.60, 0.97 - (minutes / 1440) * 0.25)

            forecasts.append({
                "period": period_label,
                "predicted_density": round(density, 1),
                "predicted_wait_time": wait,
                "predicted_congestion": CONGESTION_LEVELS[cong_idx],
                "predicted_vehicle_count": vcount,
                "confidence": round(confidence, 2),
                "valid_until": (now + timedelta(minutes=minutes)).isoformat(),
            })

        return {
            "intersection_id": None,
            "city": "Ahmedabad",
            "generated_at": now.isoformat(),
            "forecasts": forecasts,
        }

    @staticmethod
    def get_hourly(db: Session = None) -> list:
        """24-hour hourly forecast."""
        now = datetime.utcnow()
        results = []
        for h in range(24):
            target = now + timedelta(hours=h)
            factor = _hour_factor(target.hour)
            density = min(100, 45 * factor + random.uniform(-10, 10))
            results.append({
                "hour": target.strftime("%H:00"),
                "density": round(density, 1),
                "congestion": CONGESTION_LEVELS[min(4, int(density / 20))],
                "vehicles": round(density * 2.2),
            })
        return results

    @staticmethod
    def get_peak_analysis() -> dict:
        return {
            "morning_peak": "08:00–09:30",
            "evening_peak": "17:30–19:00",
            "off_peak": "10:30–16:00",
            "recommended_departure": "07:45",
            "expected_savings_mins": 18,
        }
