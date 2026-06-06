"""Weather service — OpenWeather API + smart fallback."""
import requests
from datetime import datetime
from ..core.config import settings


class WeatherService:
    CITY = "Ahmedabad"

    @classmethod
    def get_current(cls) -> dict:
        key = settings.get_weather_key()
        if key and "YOUR_" not in key:
            try:
                url = (
                    f"https://api.openweathermap.org/data/2.5/weather"
                    f"?q={cls.CITY}&appid={key}&units=metric"
                )
                res = requests.get(url, timeout=5)
                if res.status_code == 200:
                    return cls._parse_api(res.json())
            except Exception as e:
                print(f"[Weather] API failed: {e}. Using fallback.")
        return cls._fallback()

    @classmethod
    def _parse_api(cls, data: dict) -> dict:
        temp = data["main"]["temp"]
        feels_like = data["main"].get("feels_like", temp)
        humidity = data["main"].get("humidity", 0)
        wind_ms = data["wind"].get("speed", 0)
        weather_main = data["weather"][0]["main"].lower()
        desc = data["weather"][0]["description"].capitalize()
        visibility = data.get("visibility", 10000)

        delay_pct, alerts, flood_risk = 0, [], "Low"
        if "rain" in weather_main or "drizzle" in weather_main:
            delay_pct, flood_risk = 25, "Moderate"
            alerts.append("Rain Alert: Wet roadways. Brake friction degraded.")
        elif "storm" in weather_main or "thunderstorm" in weather_main:
            delay_pct, flood_risk = 45, "High"
            alerts.append("Storm Warning: Flash flooding risk near underpasses.")
        elif "fog" in weather_main or "mist" in weather_main or "haze" in weather_main:
            delay_pct = 15
            alerts.append("Visibility Alert: Heavy haze/fog. Maintain 3× stopping distance.")
        elif "snow" in weather_main:
            delay_pct = 35
            alerts.append("Snow Warning: Slippery roads. Reduce speed significantly.")

        return {
            "city": cls.CITY,
            "condition": weather_main.capitalize(),
            "description": desc,
            "temp_c": round(temp, 1),
            "feels_like_c": round(feels_like, 1),
            "humidity_pct": humidity,
            "wind_kmph": round(wind_ms * 3.6, 1),
            "visibility_m": visibility,
            "flood_risk": flood_risk,
            "delay_percentage": delay_pct,
            "alerts": alerts,
            "traffic_impact": f"Weather delay impact: +{delay_pct}% travel time." if delay_pct > 0 else "Clear conditions. Normal flow.",
        }

    @classmethod
    def _fallback(cls) -> dict:
        hour = datetime.now().hour
        is_monsoon = 6 <= hour <= 19
        condition = "Rainy" if is_monsoon else "Mist"
        delay_pct = 25 if is_monsoon else 15
        return {
            "city": cls.CITY,
            "condition": condition,
            "description": "Scattered monsoonal showers" if is_monsoon else "Heavy localized mist",
            "temp_c": 28.5 if is_monsoon else 24.0,
            "feels_like_c": 30.0 if is_monsoon else 22.0,
            "humidity_pct": 85 if is_monsoon else 70,
            "wind_kmph": 12.0,
            "visibility_m": 4500 if is_monsoon else 2000,
            "flood_risk": "Moderate" if is_monsoon else "Low",
            "delay_percentage": delay_pct,
            "alerts": [f"{'Rain Alert: Wet roadways.' if is_monsoon else 'Mist Warning: Reduced visibility.'}"],
            "traffic_impact": f"Heavy monsoon rain expected. Travel time may increase by {delay_pct}%.",
        }

    @classmethod
    def get_impact(cls) -> dict:
        weather = cls.get_current()
        delay = weather["delay_percentage"]
        impact_score = min(delay * 2.5, 100)
        brake_safety = max(0.3, 1.0 - (delay / 100))
        return {
            "impact_score": round(impact_score, 1),
            "delay_pct": delay,
            "flood_risk": weather["flood_risk"],
            "recommended_action": (
                "Avoid travel if possible. Use elevated bypasses." if delay >= 40
                else "Drive cautiously. Reduce speed by 20%." if delay >= 20
                else "Normal driving. Stay alert."
            ),
            "affected_routes": ["SP Ring Road", "Sardar Patel Bridge"] if delay >= 20 else [],
            "brake_safety_index": round(brake_safety, 2),
        }
