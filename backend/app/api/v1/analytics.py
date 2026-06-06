"""Module 13 — Smart City Analytics API."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ...core.dependencies import get_db
from ...services.analytics_service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["Module 13 — Smart City Analytics"])


@router.get("/city", summary="Get city-wide analytics snapshot")
def get_city(db: Session = Depends(get_db)):
    return AnalyticsService.get_city_snapshot(db)


@router.get("/intersections", summary="Get per-intersection performance report")
def get_intersections(db: Session = Depends(get_db)):
    return AnalyticsService.get_intersections_report(db)


@router.get("/reports", summary="Get peak hour and congestion analysis")
def get_reports(db: Session = Depends(get_db)):
    return AnalyticsService.get_peak_hour_report(db)
