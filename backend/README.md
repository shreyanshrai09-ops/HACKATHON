# TrafficSense 2.0 — Backend

Production-ready Smart Mobility backend. 17 modules, 50+ endpoints, 7 WebSocket channels.

## Quick Start

**Requires Python 3.10+**

```bash
cd backend

# Install dependencies
python -m pip install -r requirements.txt

# Start server
python -m uvicorn app.main:app --reload --port 8000
```

**Or use the included script (Windows):**
```
backend\start_backend.bat
```

## URLs

| URL | Description |
|-----|-------------|
| `http://localhost:8000/docs` | Swagger UI (all 50+ endpoints) |
| `http://localhost:8000/redoc` | ReDoc documentation |
| `http://localhost:8000/api/v1/traffic/live` | Live traffic frame |
| `ws://localhost:8000/ws/traffic` | WebSocket traffic stream |
| `ws://localhost:8000/ws/live` | Legacy WebSocket alias |

## Demo Credentials

```
Email:    demo@trafficsense.ai
Password: Demo@2026
Role:     admin
```

## Module Map

| Module | Prefix | Description |
|--------|--------|-------------|
| 1 | `/api/v1/auth` | JWT Authentication |
| 2 | `/api/v1/users` | User Management |
| 3 | `/api/v1/traffic` | Traffic Data Engine |
| 4 | `/api/v1/signals` | Adaptive Signal Control |
| 5 | `/api/v1/maps` | Google Maps Service |
| 6 | `/api/v1/routes` | Route Optimization |
| 7 | `/api/v1/forecast` | AI Traffic Forecasting |
| 8 | `/api/v1/incidents` | Incident Management |
| 9 | `/api/v1/emergency` | Emergency Response |
| 10 | `/api/v1/weather` | Weather Service |
| 11 | `/api/v1/parking` | Parking Service |
| 12 | `/api/v1/pollution` | Pollution Analytics |
| 13 | `/api/v1/analytics` | Smart City Analytics |
| 14 | `/api/v1/user-impact` | Personal Impact Dashboard |
| 15 | `/api/v1/ai` | AI Traffic Assistant |
| 16 | `/api/v1/notifications` | Notification Service |
| 17 | `/ws/*` | WebSocket System (7 channels) |

## WebSocket Channels

```
ws://localhost:8000/ws/traffic        # 1s push — live signal frames
ws://localhost:8000/ws/signals        # 1s push — signal states
ws://localhost:8000/ws/incidents      # 10s push — incident updates
ws://localhost:8000/ws/emergency      # 2s push — emergency corridor status
ws://localhost:8000/ws/weather        # 30s push — weather updates
ws://localhost:8000/ws/notifications  # 20s push — live alerts
ws://localhost:8000/ws/analytics      # 5s push — city KPIs
```

## Database Tables (19)

`users`, `sessions`, `vehicles`, `saved_routes`, `user_impact`,
`traffic_data`, `traffic_forecasts`,
`intersections`, `signals`, `signal_history`,
`incidents`, `emergencies`, `pollution_telemetry`,
`parking_spaces`, `city_analytics`, `audit_logs`,
`notifications`, `notification_preferences`

## TrafficScore™ Formula

```
score = (0.35 × congestion) + (0.25 × wait_time_factor)
      + (0.25 × density) + (0.15 × throughput_inverse)

Classifications: 0-20 Smooth | 21-40 Light | 41-60 Moderate | 61-80 Heavy | 81-100 Critical
```

## Signal Algorithm

```
green_time = 15 + (density × 0.45)          # adaptive green time
boost = +40s if missed_cycles >= 3           # starvation prevention
max_green = 120s, min_green = 15s
```
