"""Module 3 — Traffic Data Engine API."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ...core.dependencies import get_db
from ...schemas.traffic import TrafficIngestRequest
from ...services.traffic_service import TrafficService

router = APIRouter(prefix="/traffic", tags=["Module 3 — Traffic Data Engine"])


@router.get("/live", summary="Get live traffic telemetry frame")
def get_live():
    return TrafficService.get_live_frame()


@router.get("/score", summary="Get current TrafficScore™ (0–100)")
def get_score():
    return TrafficService.get_score()


@router.get("/history", summary="Get historical traffic data")
def get_history(
    hours: int = Query(1, ge=1, le=72),
    intersection_id: int = Query(None),
    db: Session = Depends(get_db),
):
    return TrafficService.get_history(db, hours=hours, intersection_id=intersection_id)


@router.get("/heatmap", summary="Get city-wide traffic heatmap data")
def get_heatmap():
    return TrafficService.get_heatmap()


@router.post("/ingest", summary="Ingest OpenCV or external detection data")
def ingest(req: TrafficIngestRequest, db: Session = Depends(get_db)):
    record = TrafficService.ingest(db, req.model_dump())
    return {"success": True, "id": record.id, "message": "Traffic data ingested"}
