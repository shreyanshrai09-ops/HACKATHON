// ── Algorithm Constants (match backend config) ───────────────
export const BASE_TIME = 15;          // seconds min green
export const WEIGHT_FACTOR = 0.45;    // green_time = BASE + density × WEIGHT
export const LANE_CAPACITY = 100;     // max density score
export const WS_UPDATE_MS = 500;      // backend push interval
export const HISTORY_WINDOW = 60;     // data points in charts
export const STARVATION_CYCLES = 3;   // cycles before priority boost
export const STARVATION_BOOST = 40;   // density points added

// ── Vehicle Weight Factors ───────────────────────────────────
export const VEHICLE_WEIGHTS = {
  TWO_WHEELER: 1.0,   // < 2000px²
  CAR_AUTO:    1.8,   // 2000–8000px²
  TRUCK_BUS:   3.0,   // > 8000px²
};

// ── Lane Configuration ────────────────────────────────────────
export const LANES = ['N', 'S', 'E', 'W'];

export const MODES = {
  FOUR_WAY: 'four-way',
  THREE_WAY_N: 'three-way-n',
  THREE_WAY_S: 'three-way-s',
  THREE_WAY_E: 'three-way-e',
};

export const MODE_LANES = {
  [MODES.FOUR_WAY]: ['N', 'S', 'E', 'W'],
  [MODES.THREE_WAY_N]: ['N', 'E', 'W'],
  [MODES.THREE_WAY_S]: ['S', 'E', 'W'],
  [MODES.THREE_WAY_E]: ['N', 'S', 'E'],
};

export const LANE_CONFIG = {
  N: { label: 'North', shortLabel: 'N', color: '#52734D', position: 'top'    },
  S: { label: 'South', shortLabel: 'S', color: '#E63946', position: 'bottom' },
  E: { label: 'East',  shortLabel: 'E', color: '#FF9F1C', position: 'right'  },
  W: { label: 'West',  shortLabel: 'W', color: '#91C788', position: 'left'   },
};


// ── Signal States ─────────────────────────────────────────────
export const SIGNAL_STATES = {
  GREEN:  'green',
  YELLOW: 'yellow',
  RED:    'red',
};

// ── Mock Mode ─────────────────────────────────────────────────
// Set to true to run without a Python backend
export const MOCK_MODE = true;
export const MOCK_UPDATE_MS = 1000;   // how often mock data cycles

// ── Fixed Timer Baseline ──────────────────────────────────────
export const FIXED_TIMER_DURATION = 60; // seconds per lane (rotating)

// ── Density Thresholds ────────────────────────────────────────
export const DENSITY_LOW  = 30;
export const DENSITY_HIGH = 70;

// ── Performance Baselines (from project docs) ─────────────────
export const BASELINE_VEHICLES_PER_CYCLE = 22;
export const BASELINE_WAIT_TIME_SEC = 85;
