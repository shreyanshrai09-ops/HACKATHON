# TrafficSense Frontend

React + Vite dashboard for the TrafficSense Adaptive Traffic Signal Controller.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Panels

| Panel | Description |
|-------|-------------|
| **Intersection Simulator** | 4-way CSS intersection with live traffic lights, density bars, vehicle dots |
| **Live Dashboard** | Recharts bar chart (density/lane) + area chart (wait time vs 85s baseline) |
| **Comparison Panel** | Fixed Timer (60s rotating) vs TrafficSense side-by-side with live % improvement |

## Configuration

Edit `src/utils/constants.js`:

```js
export const MOCK_MODE = true;   // false = connect to Python backend
```

When `MOCK_MODE = true`, the app generates realistic Indian traffic patterns with no backend needed — perfect for demos.

## Backend Integration

When `MOCK_MODE = false`, the app connects to:
- `ws://localhost:8000/ws/live` — WebSocket (500ms push)
- `http://localhost:8000/api/state` — REST fallback

Configure the backend URL in `vite.config.js`.

## File Structure

```
src/
├── components/
│   ├── Header/
│   ├── IntersectionSimulator/   # Panel 1
│   ├── LiveDashboard/           # Panel 2
│   └── ComparisonPanel/         # Panel 3
├── context/TrafficContext.jsx   # Global state
├── hooks/
│   ├── useWebSocket.js          # WS + mock fallback
│   └── useFixedTimerSim.js      # 60s rotating baseline
├── utils/
│   ├── constants.js             # Algorithm params
│   ├── densityUtils.js          # green_time formula
│   ├── signalUtils.js           # Signal color/label helpers
│   └── mockData.js              # Mock traffic generator
└── styles/
    ├── global.css               # Design tokens + dark theme
    └── animations.css           # All keyframe animations
```

## Algorithm Constants (match backend)

| Constant | Value | Meaning |
|----------|-------|---------|
| BASE_TIME | 15s | Min green time regardless of density |
| WEIGHT_FACTOR | 0.45 | green_time = 15 + (density × 0.45) |
| STARVATION_BOOST | +40 | Priority boost after 3 missed cycles |
| FIXED_TIMER | 60s | Baseline comparison duration |

Built for **HackAarambh 2026** · Swarrnim Institute of Technology, Gujarat
