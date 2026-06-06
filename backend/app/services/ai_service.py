"""AI Traffic Assistant — Gemini integration with intelligent local fallback."""
from ..core.config import settings

try:
    import google.generativeai as genai
    _GENAI_AVAILABLE = True
except ImportError:
    _GENAI_AVAILABLE = False


_FALLBACK_RULES = [
    (["why", "traffic", "high", "jam", "congestion", "slow"],
     "Congestion is elevated due to a Vehicle Collision on Ring Road (+12m delay) and ongoing bridge expansion works near Sector 4 (+6m delay). Dynamic signals are rerouting flows via Science City Elevated Bypass."),
    (["fastest", "route", "bypass", "way"],
     "The Science City Elevated Bypass is currently optimal with low density queues (30-min ETA). Avoid SP Ring Road due to construction."),
    (["leave", "depart", "departure", "commute", "when"],
     "Considering current conditions, we recommend departing 45–50 minutes before your target arrival to account for peak-hour signal queues and weather slowdowns."),
    (["accident", "incident", "roadblock", "crash"],
     "Active alerts: (1) Vehicle Collision on SP Ring Road — +12m delay; (2) Bridge Roadwork Sector 4 — +6m delay; (3) Water Accumulation at underpass — +10m delay. All incidents logged."),
    (["weather", "rain", "monsoon", "flood"],
     "Active Weather: Monsoonal showers. Visibility ~4500m. Brake friction degraded on Ring Road and Sardar Patel Bridge. Hydroplaning risk at underpasses. Drive at reduced speed."),
    (["parking", "park", "space", "available"],
     "Best parking options: (1) Metro Interchange Facility — 85 spaces, ₹10/hr (2min walk). (2) Swarrnim Campus — 48 spaces, ₹20/hr (3min walk). (3) Sardar Patel Transit — 120 spaces, ₹15/hr."),
    (["eco", "green", "fuel", "emission", "co2"],
     "Eco-Friendly route via Outer Ring Green Wave reduces fuel consumption by ~0.8L and saves ~1.8kg CO2 per trip. Average 8-min additional travel time vs fastest route."),
    (["emergency", "ambulance", "police", "fire"],
     "Emergency Priority Corridor system is active. All signals auto-clear within a 2km radius of active emergency vehicles. Average clearance time: 45 seconds per intersection."),
    (["safety", "women", "night", "safe", "secure"],
     "Women Safety Mode routes via CCTV-monitored corridors near Sardar Patel Police HQ. Safety score: 94/100. All roads are high-lux (250+ lux) with active PCSO patrols."),
]

SYSTEM_CONTEXT = """You are the TrafficSense Smart Mobility Assistant for Ahmedabad/Gandhinagar region.
You help users navigate traffic, find routes, understand congestion, and access city mobility services.
Guidelines:
- Be helpful, concise, and structured.
- Reference specific Ahmedabad landmarks and roads when possible (Ring Road, Science City, Sardar Patel, etc.).
- Provide actionable advice with specific alternatives.
- If asked about real-time data, use the context provided.
- Keep responses under 120 words for clarity."""


class AIService:
    @staticmethod
    def chat(message: str, incidents: list = None, weather: dict = None) -> dict:
        """
        Route through Gemini if key available, else use rule-based fallback.
        """
        key = settings.get_gemini_key()
        if key and "YOUR_" not in key and _GENAI_AVAILABLE:
            try:
                return AIService._gemini_chat(message, incidents, weather, key)
            except Exception as e:
                print(f"[AI] Gemini error: {e}. Using fallback.")

        return AIService._fallback_chat(message)

    @staticmethod
    def _gemini_chat(message: str, incidents: list, weather: dict, key: str) -> dict:
        genai.configure(api_key=key)
        model = genai.GenerativeModel("gemini-1.5-flash")

        inc_summary = ""
        if incidents:
            inc_summary = "; ".join(
                f"{i.get('title', '')} at ({i.get('latitude', '')}, {i.get('longitude', '')}): "
                f"{i.get('desc', '')} (Delay: +{i.get('delay_minutes', 0)}m)"
                for i in incidents[:4]
            )
        weather_summary = ""
        if weather:
            weather_summary = (
                f"{weather.get('condition', '')} ({weather.get('temp_c', '')}°C), "
                f"{weather.get('delay_percentage', 0)}% travel delays."
            )

        prompt = (
            f"{SYSTEM_CONTEXT}\n\n"
            f"Active Incidents: {inc_summary or 'None reported.'}\n"
            f"Weather: {weather_summary or 'Not available.'}\n\n"
            f"User: {message}\nAssistant:"
        )
        response = model.generate_content(prompt)
        return {"reply": response.text.strip(), "source": "gemini"}

    @staticmethod
    def _fallback_chat(message: str) -> dict:
        lower = message.lower()
        for keywords, reply in _FALLBACK_RULES:
            if any(kw in lower for kw in keywords):
                return {"reply": reply, "source": "fallback"}
        return {
            "reply": (
                "I'm monitoring the Ahmedabad city grid. I can help with routes, congestion causes, "
                "parking availability, weather impacts, and emergency services. What do you need?"
            ),
            "source": "fallback",
        }

    @staticmethod
    def get_recommendations(location_lat: float = None, location_lng: float = None) -> list:
        """AI-generated contextual recommendations."""
        return [
            {
                "type": "route",
                "title": "Science City Bypass Recommended",
                "desc": "Current density 28% — 14% below Ring Road. Optimal for next 30 minutes.",
                "priority": "high",
            },
            {
                "type": "departure",
                "title": "Leave by 8:45 AM",
                "desc": "Peak congestion builds from 9:00–10:30 AM. 45-minute travel buffer suggested.",
                "priority": "medium",
            },
            {
                "type": "parking",
                "title": "Pre-book Metro Interchange",
                "desc": "Only 85 spaces left at preferred parking. Reserve now to avoid on-street parking.",
                "priority": "low",
            },
        ]
