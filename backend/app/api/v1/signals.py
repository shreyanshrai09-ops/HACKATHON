"""Module 4 — Adaptive Signal Control API."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ...core.dependencies import get_db
from ...schemas.signal import SignalControlRequest
from ...services.signal_service import SignalService

router = APIRouter(prefix="/signals", tags=["Module 4 — Adaptive Signal Control"])


@router.get("/live", summary="Get live signal states for all intersections")
def get_live_signals(db: Session = Depends(get_db)):
    return SignalService.get_live_signals(db)


@router.post("/control", summary="Send signal control command (police/admin only)")
def control_signal(req: SignalControlRequest, db: Session = Depends(get_db)):
    return SignalService.control_signal(
        db, req.intersection_id, req.lane, req.action,
        duration=req.duration_seconds or 60,
    )


@router.get("/history", summary="Get signal phase history")
def get_history(
    intersection_id: int = Query(None),
    limit: int = Query(50, le=200),
    db: Session = Depends(get_db),
):
    return SignalService.get_history(db, intersection_id=intersection_id, limit=limit)
