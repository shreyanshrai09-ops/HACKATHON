"""Module 5 — Google Maps Service API."""
import requests
from fastapi import APIRouter, Query
from ...core.config import settings

router = APIRouter(prefix="/maps", tags=["Module 5 — Google Maps Service"])


@router.get("/search", summary="Autocomplete place search")
def search_places(query: str = Query(..., min_length=2)):
    key = settings.get_maps_key()
    if key and "YOUR_" not in key and "YourNew" not in key:
        try:
            url = (
                f"https://maps.googleapis.com/maps/api/place/autocomplete/json"
                f"?input={query}&components=country:in&key={key}"
            )
            res = requests.get(url, timeout=5)
            if res.status_code == 200:
                data = res.json()
                return {
                    "results": [
                        {
                            "name": p["description"],
                            "place_id": p["place_id"],
                        }
                        for p in data.get("predictions", [])[:8]
                    ]
                }
        except Exception as e:
            print(f"[Maps] API error: {e}")
    # Demo fallback — Ahmedabad landmarks
    LANDMARKS = [
        "Swarrnim University, Gandhinagar",
        "Science City, Ahmedabad",
        "Sardar Patel Bridge, Ahmedabad",
        "Metro Trade Plaza, Ahmedabad",
        "Ahmedabad Railway Station",
        "GIFT City, Gandhinagar",
        "Sabarmati Riverfront, Ahmedabad",
        "Kankaria Lake, Ahmedabad",
    ]
    q = query.lower()
    filtered = [l for l in LANDMARKS if q in l.lower()] or LANDMARKS[:6]
    return {"results": [{"name": loc, "place_id": f"demo_{i}"} for i, loc in enumerate(filtered)]}


@router.get("/routes", summary="Get routes between two locations")
def get_routes(
    origin: str = Query(...),
    destination: str = Query(...),
    mode: str = Query("driving"),
):
    key = settings.get_maps_key()
    if key and "YOUR_" not in key and "YourNew" not in key:
        try:
            url = (
                f"https://maps.googleapis.com/maps/api/directions/json"
                f"?origin={origin}&destination={destination}&mode={mode}"
                f"&departure_time=now&alternatives=true&key={key}"
            )
            res = requests.get(url, timeout=5)
            if res.status_code == 200:
                data = res.json()
                routes = data.get("routes", [])
                return {"routes": routes[:3], "status": data.get("status")}
        except Exception:
            pass
    return {
        "routes": [{
            "summary": "Science City Elevated Bypass (Demo)",
            "legs": [{"distance": {"text": "14.2 km"}, "duration": {"text": "32 mins"},
                      "duration_in_traffic": {"text": "38 mins"}}],
        }],
        "status": "DEMO_MODE",
    }


@router.get("/eta", summary="Get ETA between two locations")
def get_eta(origin: str = Query(...), destination: str = Query(...)):
    key = settings.get_maps_key()
    if key and "YOUR_" not in key and "YourNew" not in key:
        try:
            url = (
                f"https://maps.googleapis.com/maps/api/distancematrix/json"
                f"?origins={origin}&destinations={destination}&departure_time=now&key={key}"
            )
            res = requests.get(url, timeout=5)
            if res.status_code == 200:
                data = res.json()
                el = data.get("rows", [{}])[0].get("elements", [{}])[0]
                return {
                    "distance": el.get("distance", {}).get("text", "N/A"),
                    "duration": el.get("duration", {}).get("text", "N/A"),
                    "duration_in_traffic": el.get("duration_in_traffic", {}).get("text", "N/A"),
                }
        except Exception:
            pass
    return {"distance": "14.2 km", "duration": "32 mins", "duration_in_traffic": "38 mins"}
