"""Module 7 — AI Traffic Forecasting API."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ...core.dependencies import get_db
from ...services.forecast_service import ForecastService

router = APIRouter(prefix="/forecast", tags=["Module 7 — AI Traffic Forecasting"])


@router.get("/live", summary="Get multi-period traffic forecasts (15m–24h)")
def get_forecast_live(db: Session = Depends(get_db)):
    return ForecastService.get_forecasts(db)


@router.get("/hourly", summary="Get 24-hour hourly forecast")
def get_hourly(db: Session = Depends(get_db)):
    return ForecastService.get_hourly(db)


@router.get("/daily", summary="Get peak hour analysis and departure recommendations")
def get_daily():
    return ForecastService.get_peak_analysis()
