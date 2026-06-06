"""Module 15 — AI Traffic Assistant API."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ...core.dependencies import get_db
from ...schemas.notification import ChatRequest, ChatResponse
from ...services.ai_service import AIService
from ...models.incident import Incident
from ...services.weather_service import WeatherService

router = APIRouter(prefix="/ai", tags=["Module 15 — AI Traffic Assistant"])


@router.post("/chat", response_model=ChatResponse, summary="Chat with AI traffic assistant")
def chat(req: ChatRequest, db: Session = Depends(get_db)):
    # Gather live context
    incidents = db.query(Incident).filter(Incident.is_active == True).limit(4).all()
    incident_list = [
        {
            "title": i.title, "desc": i.desc,
            "latitude": i.latitude, "longitude": i.longitude,
            "delay_minutes": i.delay_minutes, "severity": i.severity,
        }
        for i in incidents
    ]
    weather = WeatherService.get_current()
    result = AIService.chat(req.message, incidents=incident_list, weather=weather)
    return ChatResponse(reply=result["reply"], source=result["source"])


@router.get("/recommendations", summary="Get AI-powered contextual recommendations")
def get_recommendations():
    return AIService.get_recommendations()
