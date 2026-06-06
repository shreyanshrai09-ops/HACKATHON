import { SIGNAL_STATES, MODE_LANES } from './constants';
import { computeGreenTime, estimateVehiclesCleared } from './densityUtils';

// Realistic Indian traffic patterns: morning peak, midday lull, evening peak
const TIME_PATTERNS = [
  // [hour, densities for N/S/E/W]
  { hour: 8,  densities: { N: 82, S: 45, E: 70, W: 30 } }, // morning N heavy
  { hour: 9,  densities: { N: 75, S: 50, E: 65, W: 40 } },
  { hour: 12, densities: { N: 40, S: 55, E: 60, W: 45 } }, // midday balanced
  { hour: 17, densities: { N: 35, S: 85, E: 50, W: 78 } }, // evening W/S heavy
  { hour: 18, densities: { N: 28, S: 90, E: 42, W: 82 } },
  { hour: 22, densities: { N: 10, S: 15, E: 8,  W: 12 } }, // late night quiet
];

const mockCycles = { 'four-way': 0, 'three-way-n': 0, 'three-way-s': 0, 'three-way-e': 0 };
const mockSessionCleared = { 'four-way': 0, 'three-way-n': 0, 'three-way-s': 0, 'three-way-e': 0 };
const mockPhases = { 'four-way': 0, 'three-way-n': 0, 'three-way-s': 0, 'three-way-e': 0 };

/**
 * Generate a realistic mock traffic state update.
 * Simulates the TrafficSense algorithm output.
 */
export function generateMockState(mode = 'four-way') {
  mockPhases[mode] = (mockPhases[mode] + 3) % 360;
  const basePattern = TIME_PATTERNS[Math.floor(mockPhases[mode] / 60) % TIME_PATTERNS.length];
  const nextPattern = TIME_PATTERNS[(Math.floor(mockPhases[mode] / 60) + 1) % TIME_PATTERNS.length];
  const t = (mockPhases[mode] % 60) / 60;

  // Interpolate + add noise
  const densities = {};
  const activeLanes = MODE_LANES[mode] || ['N', 'S', 'E', 'W'];
  activeLanes.forEach(lane => {
    const base = basePattern.densities[lane] * (1 - t) + nextPattern.densities[lane] * t;
    const noise = (Math.random() - 0.5) * 12;
    densities[lane] = Math.round(Math.max(0, Math.min(100, base + noise)));
  });

  // Determine active lane (highest density wins — simplified priority queue)
  const activeLane = activeLanes.reduce((a, b) => densities[a] > densities[b] ? a : b);
  const greenTime = computeGreenTime(densities[activeLane]);

  // Build lane data
  const lanes = {};
  activeLanes.forEach(lane => {
    const isActive = lane === activeLane;
    const cleared = isActive
      ? estimateVehiclesCleared(densities[lane], greenTime)
      : 0;
    mockSessionCleared[mode] += cleared * 0.02; // accumulate slowly

    lanes[lane] = {
      density: densities[lane],
      signal: isActive ? SIGNAL_STATES.GREEN : SIGNAL_STATES.RED,
      vehicle_count: Math.round(densities[lane] * 0.18),
      green_time: computeGreenTime(densities[lane]),
      vehicles_cleared: Math.round(cleared),
      wait_time: isActive ? 0 : Math.round(20 + densities[lane] * 0.4),
    };
  });

  mockCycles[mode]++;

  // Occasional emergency override (1% chance)
  const emergency = Math.random() < 0.01;

  return {
    timestamp: Date.now(),
    lanes,
    current_cycle: mockCycles[mode],
    session_vehicles_cleared: Math.round(mockSessionCleared[mode]),
    emergency_override: emergency,
    active_lane: activeLane,
  };
}

