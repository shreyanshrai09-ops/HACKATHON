"""Module 11 — Parking Service API."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ...core.dependencies import get_db
from ...models.parking import Parking

router = APIRouter(prefix="/parking", tags=["Module 11 — Parking Service"])


@router.get("/nearby", summary="Get nearby parking sorted by distance/price/availability")
def get_nearby(
    sort: str = Query("nearest", enum=["nearest", "cheapest", "available"]),
    db: Session = Depends(get_db),
):
    spots = db.query(Parking).filter(Parking.is_active == True).all()
    if sort == "cheapest":
        spots = sorted(spots, key=lambda s: s.cost_per_hour)
    elif sort == "available":
        spots = sorted(spots, key=lambda s: s.available_spaces, reverse=True)
    else:
        spots = sorted(spots, key=lambda s: s.distance_meters)

    return [
        {
            "id": s.id, "name": s.name,
            "available_spaces": s.available_spaces,
            "total_spaces": s.total_spaces,
            "distance_meters": s.distance_meters,
            "cost_per_hour": s.cost_per_hour,
            "walking_time_minutes": s.walking_time_minutes,
            "latitude": s.latitude, "longitude": s.longitude,
            "is_covered": s.is_covered,
            "has_ev_charging": s.has_ev_charging,
            "is_24h": s.is_24h,
            "parking_type": s.parking_type,
            "occupancy_pct": round((1 - s.available_spaces / max(s.total_spaces, 1)) * 100, 1),
        }
        for s in spots
    ]


@router.get("/status", summary="Get live occupancy status for a parking facility")
def get_status(parking_id: int = Query(...), db: Session = Depends(get_db)):
    spot = db.query(Parking).filter(Parking.id == parking_id).first()
    if not spot:
        return {"error": "Parking facility not found"}
    occupancy = round((1 - spot.available_spaces / max(spot.total_spaces, 1)) * 100, 1)
    return {
        "id": spot.id, "name": spot.name,
        "available": spot.available_spaces, "total": spot.total_spaces,
        "occupancy_pct": occupancy,
        "status": "Full" if occupancy >= 90 else "Limited" if occupancy >= 70 else "Available",
    }


@router.get("/recommend", summary="Get AI-recommended parking near a location")
def recommend(
    lat: float = Query(None), lng: float = Query(None),
    ev_required: bool = Query(False), covered_required: bool = Query(False),
    db: Session = Depends(get_db),
):
    spots = db.query(Parking).filter(Parking.is_active == True)
    if ev_required:
        spots = spots.filter(Parking.has_ev_charging == True)
    if covered_required:
        spots = spots.filter(Parking.is_covered == True)
    spots = spots.order_by(Parking.distance_meters).limit(3).all()
    return {
        "recommended": [
            {
                "id": s.id, "name": s.name,
                "available_spaces": s.available_spaces,
                "distance_meters": s.distance_meters,
                "cost_per_hour": s.cost_per_hour,
                "walking_time_minutes": s.walking_time_minutes,
                "has_ev_charging": s.has_ev_charging,
                "is_covered": s.is_covered,
            }
            for s in spots
        ]
    }
