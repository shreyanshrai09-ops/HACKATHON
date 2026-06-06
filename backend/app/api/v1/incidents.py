"""Module 8 — Incident Management API."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from ...core.dependencies import get_db
from ...schemas.incident import IncidentCreate, IncidentUpdate, IncidentResponse
from ...models.incident import Incident

router = APIRouter(prefix="/incidents", tags=["Module 8 — Incident Management"])


@router.get("/live", summary="Get all active incidents")
def get_live_incidents(db: Session = Depends(get_db)):
    incidents = db.query(Incident).filter(Incident.is_active == True).order_by(
        Incident.created_at.desc()
    ).all()
    return [
        {
            "id": i.id, "type": i.type, "title": i.title, "desc": i.desc,
            "severity": i.severity, "latitude": i.latitude, "longitude": i.longitude,
            "impact_radius_km": i.impact_radius_km, "delay_minutes": i.delay_minutes,
            "suggested_route": i.suggested_route, "is_active": i.is_active,
            "created_at": i.created_at.isoformat(),
        }
        for i in incidents
    ]


@router.get("/history", summary="Get resolved incident history")
def get_history(
    db: Session = Depends(get_db),
    limit: int = Query(50, le=200),
):
    incidents = db.query(Incident).order_by(Incident.created_at.desc()).limit(limit).all()
    return [
        {
            "id": i.id, "type": i.type, "title": i.title, "severity": i.severity,
            "is_active": i.is_active, "created_at": i.created_at.isoformat(),
        }
        for i in incidents
    ]


@router.post("/create", summary="Report a new incident")
def create_incident(req: IncidentCreate, db: Session = Depends(get_db)):
    incident = Incident(**req.model_dump())
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return {"success": True, "id": incident.id, "message": "Incident reported"}


@router.put("/{incident_id}/update", summary="Update incident details")
def update_incident(
    incident_id: int,
    req: IncidentUpdate,
    db: Session = Depends(get_db),
):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        return {"success": False, "message": "Incident not found"}
    for field, value in req.model_dump(exclude_none=True).items():
        setattr(incident, field, value)
    db.commit()
    return {"success": True, "message": "Incident updated"}
