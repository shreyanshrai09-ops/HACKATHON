from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List


class Settings(BaseSettings):
    # ── Application ────────────────────────────────────────────────
    APP_NAME: str = "TrafficSense Smart Mobility Backend"
    APP_VERSION: str = "2.0.0"
    APP_DESCRIPTION: str = (
        "Production-ready AI-powered Smart Traffic Management Platform. "
        "17 modules covering adaptive signal control, emergency corridors, "
        "AI forecasting, citizen mobility, and smart city analytics."
    )
    DEBUG: bool = True

    # ── Database ───────────────────────────────────────────────────
    DATABASE_URL: str = "sqlite:///./trafficsense.db"

    # ── JWT ────────────────────────────────────────────────────────
    JWT_SECRET_KEY: str = "trafficsense-super-secret-jwt-key-change-in-prod-2026"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── External APIs ──────────────────────────────────────────────
    GEMINI_API_KEY: str = ""
    VITE_GEMINI_API_KEY: str = ""
    OPENWEATHER_API_KEY: str = ""
    VITE_OPENWEATHER_API_KEY: str = ""
    GOOGLE_MAPS_API_KEY: str = ""
    VITE_GOOGLE_MAPS_API_KEY: str = ""

    # ── CORS ───────────────────────────────────────────────────────
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]

    # ── Algorithm Constants ─────────────────────────────────────────
    BASE_GREEN_TIME: int = 15
    WEIGHT_FACTOR: float = 0.45
    STARVATION_BOOST: int = 40
    FIXED_TIMER_DURATION: int = 60
    WEBSOCKET_PUSH_INTERVAL: float = 1.0

    # ── City ───────────────────────────────────────────────────────
    DEFAULT_CITY: str = "Ahmedabad"
    DEFAULT_LAT: float = 23.2323
    DEFAULT_LNG: float = 72.6366

    class Config:
        env_file = ".env"
        extra = "ignore"

    def get_gemini_key(self) -> str:
        return self.GEMINI_API_KEY or self.VITE_GEMINI_API_KEY or ""

    def get_weather_key(self) -> str:
        return self.OPENWEATHER_API_KEY or self.VITE_OPENWEATHER_API_KEY or ""

    def get_maps_key(self) -> str:
        return self.GOOGLE_MAPS_API_KEY or self.VITE_GOOGLE_MAPS_API_KEY or ""


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
