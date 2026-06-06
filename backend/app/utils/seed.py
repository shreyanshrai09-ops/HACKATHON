"""Database seeder — populates all tables with realistic Ahmedabad data on startup."""
from datetime import datetime, timedelta
import random
from sqlalchemy.orm import Session


def seed_all(db: Session):
    """Idempotently seed all tables."""
    _seed_intersections(db)
    _seed_incidents(db)
    _seed_parking(db)
    _seed_pollution(db)
    _seed_user_impact(db)
    _seed_city_analytics(db)
    _seed_notifications(db)
    _seed_demo_user(db)
    db.commit()


def _seed_intersections(db: Session):
    from ..models.signal import Intersection, Signal
    if db.query(Intersection).count() > 0:
        return
    intersections = [
        Intersection(name="Swarrnim University Junction", latitude=23.2323, longitude=72.6366,
                     city="Gandhinagar", mode="four-way", description="Main campus intersection"),
        Intersection(name="SP Ring Road — Junction 2", latitude=23.2423, longitude=72.6466,
                     city="Ahmedabad", mode="four-way", description="High-traffic outer ring"),
        Intersection(name="Science City Elevated Bypass", latitude=23.0772, longitude=72.5000,
                     city="Ahmedabad", mode="four-way", description="Innovation hub corridor"),
        Intersection(name="Sardar Patel Bridge Approach", latitude=23.0300, longitude=72.5800,
                     city="Ahmedabad", mode="three-way-n", description="Bridge approach junction"),
        Intersection(name="Metro Trade Plaza Hub", latitude=23.0120, longitude=72.6010,
                     city="Ahmedabad", mode="four-way", description="Transit interchange"),
        Intersection(name="Downtown Central Cross", latitude=23.0225, longitude=72.5714,
                     city="Ahmedabad", mode="four-way", description="Metropolitan business district"),
    ]
    db.add_all(intersections)
    db.flush()

    lanes_map = {
        "four-way": ["N", "S", "E", "W"],
        "three-way-n": ["S", "E", "W"],
    }
    for intersection in intersections:
        lanes = lanes_map.get(intersection.mode, ["N", "S", "E", "W"])
        for lane in lanes:
            density = random.randint(20, 75)
            green_t = 15 + round(density * 0.45)
            db.add(Signal(
                intersection_id=intersection.id,
                lane=lane,
                current_state="red",
                green_time_seconds=green_t,
                red_time_seconds=60,
                current_density=density,
                vehicle_count=round(density * 0.18),
                wait_time_seconds=round(20 + density * 0.4),
                vehicles_cleared=round(density * green_t * 0.02),
            ))


def _seed_incidents(db: Session):
    from ..models.incident import Incident
    if db.query(Incident).count() > 0:
        return
    incidents = [
        Incident(type="accident", title="Vehicle Collision",
                 desc="Left lane blocked on Ring Rd near junction 2. Emergency fleets active. Severe congestion.",
                 severity="danger", latitude=23.2423, longitude=72.6466,
                 impact_radius_km=1.5, delay_minutes=12,
                 suggested_route="Sardar Patel Ring Rd East Bypass"),
        Incident(type="construction", title="Bridge Expansion Roadwork",
                 desc="Bridge widening project between Sector 4 and Sector 6. Speed limit reduced to 30km/h.",
                 severity="warning", latitude=23.2215, longitude=72.6250,
                 impact_radius_km=0.8, delay_minutes=6,
                 suggested_route="Metropolitan Bypass Lane B"),
        Incident(type="weather", title="Water Accumulation",
                 desc="Heavy seasonal logging reported in underpasses. High hydroplaning hazard.",
                 severity="warning", latitude=23.2390, longitude=72.6180,
                 impact_radius_km=1.2, delay_minutes=10,
                 suggested_route="Science City Elevated Expressway"),
        Incident(type="roadblock", title="Gridlock Junction Bottleneck",
                 desc="Extreme peak bottleneck queue near outer trade plaza. Avoid if possible.",
                 severity="danger", latitude=23.2180, longitude=72.6500,
                 impact_radius_km=2.0, delay_minutes=18,
                 suggested_route="Outer Beltway Trade Link"),
    ]
    db.add_all(incidents)


def _seed_parking(db: Session):
    from ..models.parking import Parking
    if db.query(Parking).count() > 0:
        return
    spots = [
        Parking(name="Swarrnim Campus Parking", latitude=23.2323, longitude=72.6366,
                available_spaces=48, total_spaces=100, distance_meters=250,
                cost_per_hour=20.0, walking_time_minutes=3, is_covered=True, parking_type="multi-story"),
        Parking(name="Downtown Trade Garage", latitude=23.0225, longitude=72.5714,
                available_spaces=12, total_spaces=150, distance_meters=600,
                cost_per_hour=50.0, walking_time_minutes=8, is_covered=True, parking_type="underground"),
        Parking(name="Sardar Patel Transit Parking", latitude=23.0300, longitude=72.5800,
                available_spaces=120, total_spaces=200, distance_meters=450,
                cost_per_hour=15.0, walking_time_minutes=5, has_ev_charging=True, parking_type="surface"),
        Parking(name="Science City Plaza Ground", latitude=23.0772, longitude=72.5000,
                available_spaces=3, total_spaces=80, distance_meters=800,
                cost_per_hour=30.0, walking_time_minutes=10, parking_type="surface"),
        Parking(name="Metro Interchange Facility", latitude=23.0120, longitude=72.6010,
                available_spaces=85, total_spaces=300, distance_meters=150,
                cost_per_hour=10.0, walking_time_minutes=2, has_ev_charging=True, is_covered=True,
                parking_type="multi-story"),
    ]
    db.add_all(spots)


def _seed_pollution(db: Session):
    from ..models.emergency import PollutionTelemetry
    if db.query(PollutionTelemetry).count() > 0:
        return
    telemetry = [
        PollutionTelemetry(timeframe="daily", co2_kg=342.5, fuel_waste_liters=145.2,
                           idling_seconds=43200, reduction_kg=120.4),
        PollutionTelemetry(timeframe="weekly", co2_kg=2430.2, fuel_waste_liters=1030.8,
                           idling_seconds=302400, reduction_kg=840.6),
        PollutionTelemetry(timeframe="monthly", co2_kg=10540.8, fuel_waste_liters=4466.5,
                           idling_seconds=1296000, reduction_kg=3650.0),
    ]
    db.add_all(telemetry)


def _seed_user_impact(db: Session):
    from ..models.user import UserImpact
    if db.query(UserImpact).filter(UserImpact.user_id.is_(None)).first():
        return
    impact = UserImpact(
        user_id=None,
        minutes_saved=185.0, fuel_saved_liters=42.5,
        money_saved_inr=3800.0, co2_reduced_kg=98.2,
        trips_completed=47, streak_days=12,
        xp_points=2840, level="Smart Traveler",
    )
    db.add(impact)


def _seed_city_analytics(db: Session):
    from ..models.analytics import CityAnalytics
    if db.query(CityAnalytics).count() > 0:
        return
    import json
    now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
    snapshots = []
    for i in range(24):
        hour = now - timedelta(hours=i)
        peak_hour = hour.hour in [8, 9, 17, 18, 19]
        density = random.uniform(60, 90) if peak_hour else random.uniform(20, 55)
        snapshots.append(CityAnalytics(
            snapshot_hour=hour,
            total_vehicles_cleared=random.randint(8000, 15000) if peak_hour else random.randint(3000, 8000),
            avg_intersection_delay_s=round(random.uniform(25, 65) if peak_hour else random.uniform(10, 35), 1),
            peak_density=round(density + 10, 1),
            avg_density=round(density, 1),
            signal_efficiency_pct=round(random.uniform(78, 95), 1),
            green_wave_count=random.randint(5, 20),
            emergency_overrides=random.randint(0, 3),
            co2_saved_kg=round(random.uniform(80, 200), 1),
            fuel_saved_liters=round(random.uniform(30, 90), 1),
            worst_intersections=json.dumps([
                {"name": "SP Ring Road Jct 2", "delay": round(random.uniform(110, 160), 1)},
                {"name": "Sardar Patel Bridge", "delay": round(random.uniform(90, 140), 1)},
            ]),
            best_intersections=json.dumps([
                {"name": "Science City Elevated", "delay": round(random.uniform(8, 20), 1)},
                {"name": "Metro Trade Plaza", "delay": round(random.uniform(12, 25), 1)},
            ]),
        ))
    db.add_all(snapshots)


def _seed_notifications(db: Session):
    from ..models.notification import Notification
    if db.query(Notification).count() > 0:
        return
    notifs = [
        Notification(notification_type="incident", title="🚨 Accident on Ring Road",
                     message="Vehicle collision near Junction 2. +12 min delay. Use Science City Bypass.",
                     severity="danger"),
        Notification(notification_type="weather", title="🌧 Monsoon Alert",
                     message="Heavy rainfall expected. Wet roadways. Increased braking distance.",
                     severity="warning"),
        Notification(notification_type="traffic", title="✅ Traffic Cleared",
                     message="Congestion on Sardar Patel Ring Road has resolved. Normal flow restored.",
                     severity="info"),
        Notification(notification_type="emergency", title="🚑 Emergency Corridor Active",
                     message="Priority green corridor activated on SP Ring Road. Expect brief signal holds.",
                     severity="danger"),
    ]
    db.add_all(notifs)


def _seed_demo_user(db: Session):
    from ..models.user import User, UserImpact
    from ..core.security import get_password_hash
    if db.query(User).filter(User.email == "demo@trafficsense.ai").first():
        return
    demo_user = User(
        email="demo@trafficsense.ai",
        username="demo_admin",
        hashed_password=get_password_hash("Demo@2026"),
        full_name="TrafficSense Demo",
        role="admin",
        is_active=True,
        is_verified=True,
        home_address="Swarrnim University, Gandhinagar",
        home_lat=23.2323, home_lng=72.6366,
        office_address="Science City, Ahmedabad",
        office_lat=23.0772, office_lng=72.5000,
        commute_preference="fastest",
    )
    db.add(demo_user)
    db.flush()
    demo_impact = UserImpact(
        user_id=demo_user.id,
        minutes_saved=185.0, fuel_saved_liters=42.5,
        money_saved_inr=3800.0, co2_reduced_kg=98.2,
        trips_completed=47, streak_days=12,
        xp_points=2840, level="Smart Traveler",
    )
    db.add(demo_impact)
