"""
Module 17 — WebSocket endpoint handlers + background data generators.
7 channels, each pushing real-time data every 1 second.
"""
import asyncio
import random
from datetime import datetime
from fastapi import WebSocket, WebSocketDisconnect
from .manager import manager
from ..services.traffic_service import TrafficService
from ..services.weather_service import WeatherService
from ..utils.signal_algorithm import generate_mock_frame


# ── Background data generation loops ──────────────────────────────────────────

async def _push_traffic():
    """Push live traffic frame to /ws/traffic every 1s."""
    cycle = 0
    while True:
        await asyncio.sleep(1)
        if manager.count("traffic") == 0:
            continue
        try:
            frame = TrafficService.get_live_frame()
            await manager.broadcast("traffic", {
                "type": "traffic_frame",
                "payload": frame,
                "timestamp": datetime.utcnow().isoformat(),
            })
        except Exception as e:
            print(f"[WS:traffic] push error: {e}")


async def _push_signals():
    """Push signal state update to /ws/signals every 1s."""
    while True:
        await asyncio.sleep(1)
        if manager.count("signals") == 0:
            continue
        try:
            frame = generate_mock_frame(
                emergency_override=TrafficService._emergency_mode
            )
            await manager.broadcast("signals", {
                "type": "signal_update",
                "payload": frame,
                "timestamp": datetime.utcnow().isoformat(),
            })
        except Exception as e:
            print(f"[WS:signals] push error: {e}")


async def _push_weather():
    """Push weather update to /ws/weather every 30s."""
    while True:
        await asyncio.sleep(30)
        if manager.count("weather") == 0:
            continue
        try:
            weather = WeatherService.get_current()
            await manager.broadcast("weather", {
                "type": "weather_update",
                "payload": weather,
                "timestamp": datetime.utcnow().isoformat(),
            })
        except Exception as e:
            print(f"[WS:weather] push error: {e}")


async def _push_analytics():
    """Push analytics KPI snapshot to /ws/analytics every 5s."""
    while True:
        await asyncio.sleep(5)
        if manager.count("analytics") == 0:
            continue
        try:
            await manager.broadcast("analytics", {
                "type": "kpi_update",
                "payload": {
                    "total_vehicles_cleared": random.randint(10000, 15000),
                    "signal_efficiency_pct": round(random.uniform(88, 96), 1),
                    "avg_delay_s": round(random.uniform(28, 45), 1),
                    "active_intersections": 6,
                    "timestamp": datetime.utcnow().isoformat(),
                },
            })
        except Exception as e:
            print(f"[WS:analytics] push error: {e}")


async def _push_notifications():
    """Push real-time notification broadcasts to /ws/notifications every 20s."""
    alerts = [
        ("incident", "🚨 Active Incident", "Accident on Ring Road — +12 min delay", "danger"),
        ("weather", "🌧 Weather Alert", "Rain advisory — Wet roads, reduced visibility", "warning"),
        ("traffic", "📊 Traffic Update", "Congestion clearing at Science City Bypass", "info"),
        ("emergency", "🚑 Emergency Corridor", "Priority corridor active on SP Ring Road", "danger"),
    ]
    idx = 0
    while True:
        await asyncio.sleep(20)
        if manager.count("notifications") == 0:
            continue
        try:
            a = alerts[idx % len(alerts)]
            idx += 1
            await manager.broadcast("notifications", {
                "type": "notification",
                "payload": {
                    "notification_type": a[0],
                    "title": a[1],
                    "message": a[2],
                    "severity": a[3],
                    "timestamp": datetime.utcnow().isoformat(),
                },
            })
        except Exception as e:
            print(f"[WS:notifications] push error: {e}")


async def _push_incidents():
    """Push incident updates to /ws/incidents every 10s."""
    while True:
        await asyncio.sleep(10)
        if manager.count("incidents") == 0:
            continue
        try:
            await manager.broadcast("incidents", {
                "type": "incident_update",
                "payload": {
                    "active_count": 4,
                    "critical_count": 2,
                    "timestamp": datetime.utcnow().isoformat(),
                },
            })
        except Exception as e:
            print(f"[WS:incidents] push error: {e}")


async def _push_emergency():
    """Push emergency corridor status to /ws/emergency every 2s."""
    while True:
        await asyncio.sleep(2)
        if manager.count("emergency") == 0:
            continue
        try:
            await manager.broadcast("emergency", {
                "type": "emergency_status",
                "payload": {
                    "active": TrafficService._emergency_mode,
                    "corridor": TrafficService._emergency_corridor,
                    "timestamp": datetime.utcnow().isoformat(),
                },
            })
        except Exception as e:
            print(f"[WS:emergency] push error: {e}")



# ── WebSocket Endpoint Handlers ────────────────────────────────────────────────


async def ws_traffic(websocket: WebSocket):
    await manager.connect(websocket, "traffic")
    await manager.send_to(websocket, {
        "type": "connected",
        "channel": "traffic",
        "message": "Connected to live traffic stream. Frames push every 1s.",
    })
    try:
        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=30)
            except asyncio.TimeoutError:
                pass  # Keep alive — data is pushed by background task
    except WebSocketDisconnect:
        manager.disconnect(websocket, "traffic")


async def ws_signals(websocket: WebSocket):
    await manager.connect(websocket, "signals")
    await manager.send_to(websocket, {"type": "connected", "channel": "signals"})
    try:
        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=30)
            except asyncio.TimeoutError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket, "signals")


async def ws_incidents(websocket: WebSocket):
    await manager.connect(websocket, "incidents")
    await manager.send_to(websocket, {"type": "connected", "channel": "incidents"})
    try:
        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=30)
            except asyncio.TimeoutError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket, "incidents")


async def ws_emergency(websocket: WebSocket):
    await manager.connect(websocket, "emergency")
    await manager.send_to(websocket, {"type": "connected", "channel": "emergency"})
    try:
        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=30)
            except asyncio.TimeoutError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket, "emergency")


async def ws_weather(websocket: WebSocket):
    await manager.connect(websocket, "weather")
    # Send immediately on connect
    weather = WeatherService.get_current()
    await manager.send_to(websocket, {"type": "weather_update", "payload": weather})
    try:
        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=60)
            except asyncio.TimeoutError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket, "weather")


async def ws_notifications(websocket: WebSocket):
    await manager.connect(websocket, "notifications")
    await manager.send_to(websocket, {"type": "connected", "channel": "notifications"})
    try:
        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=60)
            except asyncio.TimeoutError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket, "notifications")


async def ws_analytics(websocket: WebSocket):
    await manager.connect(websocket, "analytics")
    await manager.send_to(websocket, {"type": "connected", "channel": "analytics"})
    try:
        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=30)
            except asyncio.TimeoutError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket, "analytics")
