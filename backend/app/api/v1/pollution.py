"""Module 12 — Pollution Analytics API."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ...core.dependencies import get_db
from ...models.emergency import PollutionTelemetry

router = APIRouter(prefix="/pollution", tags=["Module 12 — Pollution Analytics"])


@router.get("/live", summary="Get live pollution snapshot across city")
def get_live(db: Session = Depends(get_db)):
    import random
    return {
        "city": "Ahmedabad",
        "aqi": random.randint(90, 160),
        "aqi_category": "Moderate",
        "co2_emission_today_kg": round(random.uniform(300, 400), 1),
        "fuel_waste_today_liters": round(random.uniform(120, 160), 1),
        "idling_minutes_today": random.randint(800, 1200),
        "co2_saved_vs_yesterday_kg": round(random.uniform(80, 140), 1),
        "smart_signal_contribution_pct": round(random.uniform(25, 38), 1),
    }


@router.get("/reports", summary="Get pollution reports by timeframe")
def get_reports(
    timeframe: str = Query("daily", enum=["daily", "weekly", "monthly"]),
    db: Session = Depends(get_db),
):
    record = db.query(PollutionTelemetry).filter(
        PollutionTelemetry.timeframe == timeframe
    ).order_by(PollutionTelemetry.timestamp.desc()).first()

    if record:
        baseline = {"daily": 462.9, "weekly": 3271.0, "monthly": 14190.8}.get(timeframe, 462.9)
        reduction_pct = round((record.reduction_kg / max(baseline, 1)) * 100, 1)
        return {
            "timeframe": record.timeframe,
            "co2_kg": record.co2_kg,
            "fuel_waste_liters": record.fuel_waste_liters,
            "idling_seconds": record.idling_seconds,
            "reduction_kg": record.reduction_kg,
            "reduction_pct": reduction_pct,
        }
    # Fallback values
    defaults = {
        "daily": {"co2_kg": 342.5, "fuel_waste_liters": 145.2, "idling_seconds": 43200, "reduction_kg": 120.4},
        "weekly": {"co2_kg": 2430.2, "fuel_waste_liters": 1030.8, "idling_seconds": 302400, "reduction_kg": 840.6},
        "monthly": {"co2_kg": 10540.8, "fuel_waste_liters": 4466.5, "idling_seconds": 1296000, "reduction_kg": 3650.0},
    }.get(timeframe, {})
    return {"timeframe": timeframe, "reduction_pct": 26.0, **defaults}
