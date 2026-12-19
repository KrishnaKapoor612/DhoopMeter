# File inventory and migration
All original Python, JavaScript, CSS, HTML and datasets are preserved, including backups and inactive experiments, except generated __pycache__ files. Legacy files are not served or imported. Old account endpoint/auth identifiers in archive code replaced with placeholders.

| Original Python file | Location | Role |
|---|---|---|
| engine.py | src/core | Drying heuristic |
| local_server.py | src/api | Current Flask app |
| sns_server.py | src/api | SNS demo blueprint and server |
| backend.py | src/api | Original Lambda API/ingestion |
| server.py | src/api | Earlier basic HTTP server |
| assistant.py | src/services | Strands/Bedrock tools |
| alerts.py | src/services | Daily forecast alert handler |
| weather_warnings.py | src/services | Live six-hour warning |
| forecast.py | src/data | Live forecast/daylight planner |
| regional_weather.py | src/data | Nearest region, warnings, summaries |
| india_analytics.py | src/data | Snapshot analytics |
| live_weather.py | src/data | Retained regional current weather API |
| india_locations.py | src/data | GeoNames collector |
| india_weather.py | src/data | Batched collector |
| weather_dataset.py | src/data | Single-city collector |
| cloud_demo.py | src/iot | IoT data-plane publish/verify |
| mqtt_sim.py | src/iot | Certificate MQTT CLI |
| auth.py | legacy | Inactive Cognito |
| template.yaml | infrastructure | Original SAM; handler path adjusted |

## Web inventory
| File | Role |
|---|---|
| app.js, demo.js, score.js | Dashboard, preset, score |
| chat.js | Assistant text/voice, icon animation |
| laundry.js, analytics.js, weekly_graph.js | Timer, history and chart |
| location.js, location_map.js, india_data.js | Selector/map, regional insights and planner |
| tabs.js | Three-tab navigation |
| intro.js, scroll_meter.js | Fog intro and scroll |
| cloud_demo.js, sns_demo.js | Explicit cloud demo controls |
| smart_alert.js, notification.js, clean_alerts.js | Retained alerts and hiding old controls |
| planner.js | Stub, actual planner in india_data.js |
| style.css | Original UI CSS |
| index.html | Current document, asset paths corrected |
| auth.js, weather_mode.js, rain_demo.js | Archived, not loaded |

Original old HTML/JS/CSS and .locationbackup snapshots retained in legacy/backups, including backup_weather_fix directory. CLI wrappers preserve familiar commands. Migration fixes SNS startup, relocates imports and dataset paths, loads .env, restricts paid actions, validates JSON object input and corrects visible mojibake. No added model, services, dataset collection or hardware.

## Git
Stage selected changes and review diffs. Use truthful import and refactor commit messages, not fabricated development history. Ignore .env, certs, full datasets, generated Lambda staging and build caches. Raw datasets included locally; check external terms before publishing.
