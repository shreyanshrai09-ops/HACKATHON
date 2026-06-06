"""Module 9 — Emergency Response API."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ...core.dependencies import get_db
from ...schemas.emergency import EmergencyCreate, EmergencyActivate
from ...services.emergency_service import EmergencyService

router = APIRouter(prefix="/emergency", tags=["Module 9 — Emergency Response"])


@router.post("/create", summary="Register a new emergency dispatch")
def create_emergency(req: EmergencyCreate, db: Session = Depends(get_db)):
    em = EmergencyService.create(db, req.model_dump())
    return {
        "success": True,
        "emergency_id": em.id,
        "message": "Emergency registered. Corridor activation pending.",
    }


@router.post("/activate", summary="Activate or deactivate emergency green corridor")
def activate_corridor(req: EmergencyActivate, db: Session = Depends(get_db)):
    return EmergencyService.activate(
        db,
        active=req.active,
        emergency_id=req.emergency_id,
        corridor=req.corridor,
    )


@router.get("/status", summary="Get current emergency corridor status")
def get_status():
    return EmergencyService.get_status()
