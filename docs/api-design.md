# API inventory
| Method | Path | Request / output |
|---|---|---|
| GET | / | index.html |
| GET | /api/state | Proxy configured cloud endpoint; 502 on failure |
| POST | /api/chat | message 1–500 chars, optional context → reply |
| POST | /api/speak | text 1–2000 chars, lang hi/en → base64 audio |
| POST | /api/cloud-demo | scenario, fabric → verified, reading, result; 504 if unverified |
| GET | /api/forecast | fabric, location → live planner/hourly/warnings |
| POST | /api/demo-alert | foggy/smoggy, digit session_id → sent/already_sent/cooldown |
| GET | /api/live-weather | fabric/location → regional evaluation, not primary dashboard |
| GET | /api/india/locations | snapshot location list |
| GET | /api/india/planner | location_id, fabric → location, collected_at, days/hourly |
| GET | /api/india/insights | all-city snapshot aggregates |
| GET | /api/india/region | lat, lon, fabric → nearest, planner, warnings, insights, source |
| POST | /api/sns-test | wrapper server port 8001 only → success/message_id; local origin check |

GET /js/* and /css/* serve relocated assets; /web/* Flask static route. Chargeable POSTs restricted to direct loopback; not production auth. Standalone planner defaults unknown fabric constant to daily; region rejects invalid fabric. Coordinates outside India can resolve to nearest Indian point.

## Original SAM cloud HTTP API
GET /api/state, GET /api/forecast (Patiala), GET /api/voice (IAM authorization per template). New local Flask routes not included. Based on provided source, not a new AWS inspection.
