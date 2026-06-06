"""Module 10 — Weather Service API."""
from fastapi import APIRouter
from ...services.weather_service import WeatherService

router = APIRouter(prefix="/weather", tags=["Module 10 — Weather Service"])


@router.get("/current", summary="Get current weather with traffic impact")
def get_current():
    return WeatherService.get_current()


@router.get("/forecast", summary="Get weather forecast (3-hour interval, 24h ahead)")
def get_forecast():
    # Simplified multi-period forecast using mock variation
    import random
    current = WeatherService.get_current()
    forecasts = []
    for i in range(8):  # 3h intervals x 8 = 24h
        hour = (i * 3 + 1) % 24
        variation = random.uniform(-2, 2)
        forecasts.append({
            "hour_offset": f"+{i * 3}h",
            "condition": current["condition"],
            "temp_c": round(current["temp_c"] + variation, 1),
            "delay_percentage": max(0, current["delay_percentage"] + random.randint(-5, 5)),
        })
    return {"city": current["city"], "forecasts": forecasts}


@router.get("/impact", summary="Get weather impact assessment on traffic")
def get_impact():
    return WeatherService.get_impact()
