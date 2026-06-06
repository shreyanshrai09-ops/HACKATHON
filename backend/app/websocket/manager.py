"""
Module 17 — WebSocket Connection Manager.
Supports 7 named channels with room-based broadcasting.
"""
import asyncio
import json
from typing import Dict, List, Set
from fastapi import WebSocket


class ConnectionManager:
    """
    Manages WebSocket connections across 7 named channels:
    traffic | signals | incidents | emergency | weather | notifications | analytics
    """

    def __init__(self):
        # channel_name → set of active WebSocket connections
        self._rooms: Dict[str, Set[WebSocket]] = {
            "traffic": set(),
            "signals": set(),
            "incidents": set(),
            "emergency": set(),
            "weather": set(),
            "notifications": set(),
            "analytics": set(),
        }

    async def connect(self, websocket: WebSocket, channel: str):
        await websocket.accept()
        if channel not in self._rooms:
            self._rooms[channel] = set()
        self._rooms[channel].add(websocket)
        print(f"[WS] Client connected to /{channel}. "
              f"Total in channel: {len(self._rooms[channel])}")

    def disconnect(self, websocket: WebSocket, channel: str):
        self._rooms.get(channel, set()).discard(websocket)
        print(f"[WS] Client disconnected from /{channel}.")

    async def broadcast(self, channel: str, data: dict):
        """Send JSON payload to all subscribers of a channel."""
        if channel not in self._rooms:
            return
        dead = set()
        payload = json.dumps(data)
        for ws in list(self._rooms[channel]):
            try:
                await ws.send_text(payload)
            except Exception:
                dead.add(ws)
        # Clean up broken connections
        self._rooms[channel] -= dead

    async def send_to(self, websocket: WebSocket, data: dict):
        """Send JSON payload to a single connection."""
        try:
            await websocket.send_text(json.dumps(data))
        except Exception:
            pass

    def count(self, channel: str) -> int:
        return len(self._rooms.get(channel, set()))

    def total_connections(self) -> int:
        return sum(len(v) for v in self._rooms.values())


manager = ConnectionManager()
