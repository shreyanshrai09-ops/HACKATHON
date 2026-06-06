"""Module 6 — Route Optimization Engine API."""
from fastapi import APIRouter
from ...schemas.route import RouteGenerateRequest
from ...services.route_service import RouteService

router = APIRouter(prefix="/routes", tags=["Module 6 — Route Optimization Engine"])


@router.post("/generate", summary="Generate optimized route between two points")
def generate_route(req: RouteGenerateRequest):
    result = RouteService.generate_route(
        source=req.source, destination=req.destination,
        mode=req.mode,
        source_lat=req.source_lat, source_lng=req.source_lng,
        dest_lat=req.dest_lat, dest_lng=req.dest_lng,
    )
    return result


@router.post("/optimize", summary="Get optimal route with AI recommendations")
def optimize_route(req: RouteGenerateRequest):
    result = RouteService.generate_route(
        source=req.source, destination=req.destination,
        mode=req.mode,
        source_lat=req.source_lat, source_lng=req.source_lng,
        dest_lat=req.dest_lat, dest_lng=req.dest_lng,
    )
    return {**result.model_dump(), "optimized": True, "ai_confidence": result.confidence_score}


@router.post("/compare", summary="Compare all route modes side by side")
def compare_routes(req: RouteGenerateRequest):
    modes = ["fastest", "eco", "safety", "night"]
    return {
        mode: RouteService.generate_route(
            source=req.source, destination=req.destination,
            mode=mode,
            source_lat=req.source_lat, source_lng=req.source_lng,
            dest_lat=req.dest_lat, dest_lng=req.dest_lng,
        ).model_dump()
        for mode in modes
    }


@router.post("/commute", summary="AI Commute Planner — optimal departure time")
def plan_commute(req: dict):
    return RouteService.plan_commute(
        office_time=req.get("office_time", "09:00"),
        meeting_time=req.get("meeting_time", "11:00"),
        preference=req.get("preference", "fastest"),
    )
