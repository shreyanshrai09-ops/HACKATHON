"""
TrafficScore™ — Composite traffic health metric.
Range: 0–100 (higher = worse traffic).

Formula:
  score = (0.35 × congestion_factor)
        + (0.25 × wait_time_factor)
        + (0.25 × density_factor)
        + (0.15 × throughput_factor_inverse)

Classifications:
  0–20   Smooth
  21–40  Light
  41–60  Moderate
  61–80  Heavy
  81–100 Critical
"""
from typing import Optional, Tuple


CLASSIFICATIONS = [
    (20, "Smooth",   "#22c55e"),
    (40, "Light",    "#84cc16"),
    (60, "Moderate", "#f59e0b"),
    (80, "Heavy",    "#f97316"),
    (100, "Critical", "#ef4444"),
]


def classify(score: float) -> Tuple[str, str]:
    """Return (label, hex_color) for a given score."""
    for threshold, label, color in CLASSIFICATIONS:
        if score <= threshold:
            return label, color
    return "Critical", "#ef4444"


def calculate_traffic_score(
    density: float,
    wait_time_seconds: float,
    throughput: int,
    congestion_pct: Optional[float] = None,
) -> dict:
    """
    Calculate TrafficScore™.

    Args:
        density: Current lane density 0–100.
        wait_time_seconds: Average wait at intersection.
        throughput: Vehicles cleared per cycle.
        congestion_pct: Override congestion calculation (0–100).

    Returns:
        dict with score, label, color, components.
    """
    # Normalise each factor to 0–100
    density_factor = min(density, 100)

    # Wait time: 0s → 0, 120s → 100
    wait_factor = min(wait_time_seconds / 1.2, 100)

    # Throughput: inverted — 0 cleared → 100 bad, 50+ cleared → 0
    tp_factor = max(0, 100 - (throughput * 2))

    # Congestion: use provided or derive from density + wait
    if congestion_pct is not None:
        cong_factor = min(congestion_pct, 100)
    else:
        cong_factor = (density_factor * 0.6 + wait_factor * 0.4)

    score = (
        0.35 * cong_factor
        + 0.25 * wait_factor
        + 0.25 * density_factor
        + 0.15 * tp_factor
    )
    score = round(min(max(score, 0), 100), 1)
    label, color = classify(score)

    return {
        "score": score,
        "label": label,
        "color": color,
        "components": {
            "congestion_factor": round(cong_factor, 1),
            "wait_time_factor": round(wait_factor, 1),
            "density_factor": round(density_factor, 1),
            "throughput_factor": round(tp_factor, 1),
        },
    }


def aggregate_intersection_score(lanes: dict) -> dict:
    """Compute intersection-level score by averaging lane scores."""
    if not lanes:
        return calculate_traffic_score(0, 0, 0)

    avg_density = sum(l.get("density", 0) for l in lanes.values()) / len(lanes)
    avg_wait = sum(l.get("wait_time", 0) for l in lanes.values()) / len(lanes)
    total_tp = sum(l.get("vehicles_cleared", 0) for l in lanes.values())

    return calculate_traffic_score(avg_density, avg_wait, total_tp)
