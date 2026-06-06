"""Module 14 — Personal Impact Dashboard API."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ...core.dependencies import get_db, get_current_user
from ...models.user import UserImpact

router = APIRouter(prefix="/user-impact", tags=["Module 14 — Personal Impact Dashboard"])


@router.get("", summary="Get personal impact metrics")
def get_impact(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Try user-specific record first
    if current_user:
        impact = db.query(UserImpact).filter(UserImpact.user_id == current_user.id).first()
        if impact:
            return _format(impact)

    # Return global/demo record
    impact = db.query(UserImpact).filter(UserImpact.user_id.is_(None)).first()
    if impact:
        return _format(impact)

    return {
        "user_id": None,
        "minutes_saved": 185.0,
        "fuel_saved_liters": 42.5,
        "money_saved_inr": 3800.0,
        "co2_reduced_kg": 98.2,
        "trips_completed": 47,
        "streak_days": 12,
        "xp_points": 2840,
        "level": "Smart Traveler",
    }


@router.get("/stats", summary="Get gamification stats and achievements")
def get_stats(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    impact = None
    if current_user:
        impact = db.query(UserImpact).filter(UserImpact.user_id == current_user.id).first()
    if not impact:
        impact = db.query(UserImpact).filter(UserImpact.user_id.is_(None)).first()

    base = _format(impact) if impact else {"xp_points": 2840, "level": "Smart Traveler", "streak_days": 12}
    xp = base.get("xp_points", 0)
    return {
        **base,
        "achievements": [
            {"id": "eco_driver", "title": "Eco Driver", "desc": "Chose green route 5× in a row", "earned": xp > 500},
            {"id": "time_master", "title": "Time Master", "desc": "Saved 100+ minutes total", "earned": xp > 1000},
            {"id": "safety_hero", "title": "Safety Hero", "desc": "Used safety mode 10× times", "earned": xp > 1500},
            {"id": "city_champion", "title": "City Champion", "desc": "Top 10% traveler this month", "earned": xp > 2500},
        ],
        "next_level": "City Expert",
        "xp_to_next": max(0, 3500 - xp),
        "progress_pct": min(100, round((xp / 3500) * 100, 1)),
    }


def _format(impact: UserImpact) -> dict:
    return {
        "user_id": impact.user_id,
        "minutes_saved": impact.minutes_saved,
        "fuel_saved_liters": impact.fuel_saved_liters,
        "money_saved_inr": impact.money_saved_inr,
        "co2_reduced_kg": impact.co2_reduced_kg,
        "trips_completed": impact.trips_completed,
        "streak_days": impact.streak_days,
        "xp_points": impact.xp_points,
        "level": impact.level,
    }
