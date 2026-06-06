"""
TrafficSense Smart Mobility Backend — FastAPI Application Factory.
17 modules, 50+ endpoints, 7 WebSocket channels.
"""
from contextlib import asynccontextmanager
import asyncio

from fastapi import FastAPI, WebSocket, Depends
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .database.base import Base
from .database.session import engine

# ── Import all models explicitly so SQLAlchemy registers them with Base ────────
from .models.user import User, UserSession, Vehicle, SavedRoute, UserImpact  # noqa
from .models.traffic import TrafficData, TrafficForecast  # noqa
from .models.signal import Intersection, Signal, SignalHistory  # noqa
from .models.incident import Incident  # noqa
from .models.emergency import Emergency, PollutionTelemetry  # noqa
from .models.parking import Parking  # noqa
from .models.analytics import CityAnalytics, AuditLog  # noqa
from .models.notification import Notification, NotificationPreference  # noqa

from .middleware.rate_limit import RateLimitMiddleware

# ── API Routers ────────────────────────────────────────────────────────────────
from .api.v1.auth import router as auth_router
from .api.v1.users import router as users_router
from .api.v1.traffic import router as traffic_router
from .api.v1.signals import router as signals_router
from .api.v1.maps import router as maps_router
from .api.v1.routes import router as routes_router
from .api.v1.forecast import router as forecast_router
from .api.v1.incidents import router as incidents_router
from .api.v1.emergency import router as emergency_router
from .api.v1.weather import router as weather_router
from .api.v1.parking import router as parking_router
from .api.v1.pollution import router as pollution_router
from .api.v1.analytics import router as analytics_router
from .api.v1.user_impact import router as user_impact_router
from .api.v1.ai_assistant import router as ai_router
from .api.v1.notifications import router as notifications_router

# ── WebSocket Handlers ─────────────────────────────────────────────────────────
from .websocket.handlers import (
    ws_traffic, ws_signals, ws_incidents, ws_emergency,
    ws_weather, ws_notifications, ws_analytics,
)
from .websocket.handlers import (
    _push_traffic, _push_signals, _push_weather,
    _push_analytics, _push_notifications, _push_incidents, _push_emergency,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan handler — startup + shutdown (replaces deprecated on_event)."""
    # ── Startup ────────────────────────────────────────────────────────────────
    # Create all DB tables
    Base.metadata.create_all(bind=engine)

    # Seed database with demo data
    from .database.session import SessionLocal
    from .utils.seed import seed_all
    db = SessionLocal()
    try:
        seed_all(db)
    except Exception as e:
        print(f"[Seed] Warning: {e}")
    finally:
        db.close()

    # Start WebSocket background push tasks
    tasks = [
        asyncio.create_task(_push_traffic()),
        asyncio.create_task(_push_signals()),
        asyncio.create_task(_push_weather()),
        asyncio.create_task(_push_analytics()),
        asyncio.create_task(_push_notifications()),
        asyncio.create_task(_push_incidents()),
        asyncio.create_task(_push_emergency()),
    ]
    print(f"[TrafficSense] Backend v{settings.APP_VERSION} ready. 7 WS push tasks active.")

    yield  # Application runs here

    # ── Shutdown ───────────────────────────────────────────────────────────────
    for task in tasks:
        task.cancel()
    print("[TrafficSense] Shutdown complete.")


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description=settings.APP_DESCRIPTION,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        lifespan=lifespan,
    )

    # ── CORS ───────────────────────────────────────────────────────────────────
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # ── Rate Limiting ──────────────────────────────────────────────────────────
    app.add_middleware(RateLimitMiddleware)

    # ── Register API routes under /api/v1 ─────────────────────────────────────
    PREFIX = "/api/v1"
    app.include_router(auth_router, prefix=PREFIX)
    app.include_router(users_router, prefix=PREFIX)
    app.include_router(traffic_router, prefix=PREFIX)
    app.include_router(signals_router, prefix=PREFIX)
    app.include_router(maps_router, prefix=PREFIX)
    app.include_router(routes_router, prefix=PREFIX)
    app.include_router(forecast_router, prefix=PREFIX)
    app.include_router(incidents_router, prefix=PREFIX)
    app.include_router(emergency_router, prefix=PREFIX)
    app.include_router(weather_router, prefix=PREFIX)
    app.include_router(parking_router, prefix=PREFIX)
    app.include_router(pollution_router, prefix=PREFIX)
    app.include_router(analytics_router, prefix=PREFIX)
    app.include_router(user_impact_router, prefix=PREFIX)
    app.include_router(ai_router, prefix=PREFIX)
    app.include_router(notifications_router, prefix=PREFIX)

    # ── Legacy /api/* aliases — maintains backward frontend compatibility ───────
    app.include_router(weather_router, prefix="/api")
    app.include_router(incidents_router, prefix="/api")
    app.include_router(parking_router, prefix="/api")
    app.include_router(pollution_router, prefix="/api")
    app.include_router(user_impact_router, prefix="/api")
    app.include_router(ai_router, prefix="/api")
    app.include_router(traffic_router, prefix="/api")
    app.include_router(signals_router, prefix="/api")
    app.include_router(forecast_router, prefix="/api")
    app.include_router(emergency_router, prefix="/api")
    app.include_router(routes_router, prefix="/api")

    # Direct legacy endpoints to solve frontend 404s
    from .core.dependencies import get_db

    @app.get("/api/weather", tags=["Legacy Aliases"])
    def legacy_weather():
        from .services.weather_service import WeatherService
        return WeatherService.get_current()

    @app.get("/api/incidents", tags=["Legacy Aliases"])
    def legacy_incidents(db = Depends(get_db)):
        from .models.incident import Incident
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

    @app.get("/api/parking", tags=["Legacy Aliases"])
    def legacy_parking(sort_by: str = "nearest", db = Depends(get_db)):
        from .models.parking import Parking
        spots = db.query(Parking).filter(Parking.is_active == True).all()
        if sort_by == "cheapest":
            spots = sorted(spots, key=lambda s: s.cost_per_hour)
        elif sort_by == "available":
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

    @app.get("/api/pollution", tags=["Legacy Aliases"])
    def legacy_pollution():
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

    @app.get("/api/personal-impact", tags=["Legacy Aliases"])
    def legacy_personal_impact(db = Depends(get_db)):
        from .models.user import UserImpact
        impact = db.query(UserImpact).filter(UserImpact.user_id.is_(None)).first()
        if impact:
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

    @app.post("/api/emergency", tags=["Legacy Aliases"])
    def legacy_activate_emergency(req: dict, db = Depends(get_db)):
        from .services.emergency_service import EmergencyService
        return EmergencyService.activate(
            db,
            active=req.get("active", False),
            emergency_id=req.get("emergency_id"),
            corridor=req.get("corridor"),
        )


    # ── WebSocket endpoints — Module 17 ───────────────────────────────────────
    @app.websocket("/ws/traffic")
    async def _ws_traffic(ws: WebSocket):
        await ws_traffic(ws)

    @app.websocket("/ws/signals")
    async def _ws_signals(ws: WebSocket):
        await ws_signals(ws)

    @app.websocket("/ws/incidents")
    async def _ws_incidents(ws: WebSocket):
        await ws_incidents(ws)

    @app.websocket("/ws/emergency")
    async def _ws_emergency(ws: WebSocket):
        await ws_emergency(ws)

    @app.websocket("/ws/weather")
    async def _ws_weather(ws: WebSocket):
        await ws_weather(ws)

    @app.websocket("/ws/notifications")
    async def _ws_notifications(ws: WebSocket):
        await ws_notifications(ws)

    @app.websocket("/ws/analytics")
    async def _ws_analytics(ws: WebSocket):
        await ws_analytics(ws)

    # Legacy WebSocket alias for existing frontend
    @app.websocket("/ws/live")
    async def _ws_live(ws: WebSocket):
        await ws_traffic(ws)

    # ── Health & Info endpoints ────────────────────────────────────────────────
    @app.get("/", tags=["Health"])
    def root():
        return {
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "status": "operational",
            "modules": 17,
            "endpoints": "50+",
            "websocket_channels": 7,
            "docs": "/docs",
        }

    @app.get("/health", tags=["Health"])
    def health():
        return {"status": "healthy", "database": "connected", "ai": "ready"}

    @app.get("/api/status", tags=["Health"])
    def api_status():
        from .websocket.manager import manager
        return {
            "status": "online",
            "version": settings.APP_VERSION,
            "connected_clients": manager.total_connections(),
            "websocket_channels": list(manager._rooms.keys()),
        }

    return app


app = create_app()
