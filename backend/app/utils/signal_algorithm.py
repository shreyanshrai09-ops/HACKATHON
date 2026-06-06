"""
TrafficSense Adaptive Signal Control Algorithm.

Core formula:
  green_time = BASE_TIME + (density × WEIGHT_FACTOR)
  green_time = 15 + (density × 0.45)

Starvation Prevention:
  After STARVATION_THRESHOLD missed cycles, a lane receives
  STARVATION_BOOST added to its green_time to ensure fairness.

Priority Queue:
  Lanes are sorted by effective priority score descending.
  Emergency override forces a specific lane to max green (120s).
"""
import random
from typing import Dict, List, Optional

BASE_TIME = 15          # seconds — minimum green time regardless of density
WEIGHT_FACTOR = 0.45    # green_time multiplier per density unit
STARVATION_THRESHOLD = 3  # missed cycles before boost
STARVATION_BOOST = 40   # seconds added when starvation detected
FIXED_TIMER = 60        # baseline fixed-cycle comparison (seconds)
MIN_GREEN = 15
MAX_GREEN = 120


def calculate_green_time(density: float, missed_cycles: int = 0) -> int:
    """
    Compute adaptive green time for a lane.

    Args:
        density: Lane density 0–100.
        missed_cycles: Number of cycles this lane was skipped.

    Returns:
        Green time in seconds.
    """
    base = BASE_TIME + round(density * WEIGHT_FACTOR)
    boost = STARVATION_BOOST if missed_cycles >= STARVATION_THRESHOLD else 0
    return min(max(base + boost, MIN_GREEN), MAX_GREEN)


def compute_priority_score(density: float, missed_cycles: int, vehicle_count: int) -> float:
    """Higher score = higher priority to receive green phase."""
    starvation_bonus = missed_cycles * 15 if missed_cycles >= STARVATION_THRESHOLD else 0
    return density + (vehicle_count * 0.5) + starvation_bonus


def run_signal_cycle(
    lanes: Dict[str, dict],
    emergency_lane: Optional[str] = None,
) -> Dict[str, dict]:
    """
    Run one complete signal cycle.

    Args:
        lanes: Dict of {lane_id: {density, vehicle_count, missed_cycles}}
        emergency_lane: If set, this lane gets max green immediately.

    Returns:
        Updated lanes dict with signal states and green times.
    """
    result = {}
    lane_ids = list(lanes.keys())

    if emergency_lane and emergency_lane in lanes:
        # Emergency: active lane gets full green, rest red
        for lane_id in lane_ids:
            d = lanes[lane_id]
            is_active = (lane_id == emergency_lane)
            result[lane_id] = {
                "density": d.get("density", 0),
                "vehicle_count": d.get("vehicle_count", 0),
                "signal": "green" if is_active else "red",
                "green_time": MAX_GREEN if is_active else 0,
                "wait_time": 0 if is_active else round(15 + d.get("density", 0) * 0.4),
                "vehicles_cleared": round(d.get("density", 0) * MAX_GREEN * 0.02) if is_active else 0,
                "missed_cycles": 0 if is_active else d.get("missed_cycles", 0) + 1,
            }
        return result

    # Sort lanes by priority descending; highest priority gets green first
    sorted_lanes = sorted(
        lane_ids,
        key=lambda lid: compute_priority_score(
            lanes[lid].get("density", 0),
            lanes[lid].get("missed_cycles", 0),
            lanes[lid].get("vehicle_count", 0),
        ),
        reverse=True,
    )
    active_lane = sorted_lanes[0]

    for lane_id in lane_ids:
        d = lanes[lane_id]
        density = d.get("density", 0)
        missed = d.get("missed_cycles", 0)
        vcount = d.get("vehicle_count", 0)
        is_active = (lane_id == active_lane)

        green_t = calculate_green_time(density, missed) if is_active else 0
        wait_t = 0 if is_active else round(15 + density * 0.4)
        cleared = round(density * green_t * 0.02) if is_active else 0

        result[lane_id] = {
            "density": density,
            "vehicle_count": vcount,
            "signal": "green" if is_active else "red",
            "green_time": green_t,
            "wait_time": wait_t,
            "vehicles_cleared": cleared,
            "missed_cycles": 0 if is_active else missed + 1,
        }

    return result


def generate_mock_frame(
    mode: str = "four-way",
    emergency_override: bool = False,
    cycle_count: int = 0,
) -> dict:
    """Generate a realistic simulated traffic frame for demo/mock mode."""
    available_lanes = {
        "four-way": ["N", "S", "E", "W"],
        "three-way-n": ["S", "E", "W"],
        "three-way-s": ["N", "E", "W"],
        "three-way-e": ["N", "S", "W"],
    }.get(mode, ["N", "S", "E", "W"])

    emergency_lane = "N" if emergency_override else None
    lanes_input = {}
    for lane in available_lanes:
        density = 95 if (emergency_override and lane == "N") else random.randint(10, 85)
        lanes_input[lane] = {
            "density": density,
            "vehicle_count": round(density * 0.18),
            "missed_cycles": random.randint(0, 2),
        }

    result = run_signal_cycle(lanes_input, emergency_lane=emergency_lane)
    active = next((l for l, v in result.items() if v["signal"] == "green"), available_lanes[0])
    total_cleared = sum(v["vehicles_cleared"] for v in result.values())

    from datetime import datetime
    return {
        "timestamp": int(datetime.utcnow().timestamp() * 1000),
        "lanes": result,
        "current_cycle": cycle_count or random.randint(10, 100),
        "session_vehicles_cleared": total_cleared,
        "emergency_override": emergency_override,
        "active_lane": active,
    }
