# Implemented architecture
![Architecture](diagrams/architecture.svg)

## Three independent data paths
1. Dashboard: JavaScript demoEvaluate uses fixed 18 December 2026 09:30 / 17:25 IST sunset and three synthetic presets. Python engine shares formula; normal dashboard does not call MQTT for each scenario.
2. Regional planning: Flask reads local forecast JSON, groups by location, chooses nearest region using Haversine, generates planner, 24-hour warnings and regional summaries. Past days are PAST. Per-hour classification requires temperature, RH, lux, wind and rain; hard SKIP conditions precede missing-PM UNKNOWN. GO if index ≥0.60, otherwise WAIT if feasible. Planner accumulates GO/WAIT hourly index until fabric constant, without explicit sunrise/sunset buffer. Output is start and duration, not dry_by.
3. Cloud demo: boto3 IoT data-plane publish, shadow update, poll existing state URL for matching simulation_id. Separate certificate MQTT CLI. Lambda evaluates and writes DynamoDB; API reads latest by timestamp. Fixed demo timestamps can replace records.

Live forecast module uses eight configured cities or coordinates and directly calls Open-Meteo. Aligns radiation to next hourly sample, approximates lux, considers sunrise/sunset minus 45 minutes, humidity, rain, PM and index. AI forecast tool calls this path, not local snapshot.

## Alerts
Port 8001 trusted-local button publishes synthetic adverse-weather SNS alert with 30-second cooldown. Retained fog/smog route has session/scenario dedupe and cooldown; panel hidden. Separate alert handler fetches daily forecast and publishes SNS. EventBridge schedule created externally in earlier development, not recreated by SAM.

## AI and voice
Strands Agent uses Bedrock Nova Lite, live forecast/demo tools and browser context; strips thinking tags. Prompt safeguard is not security boundary. Polly Aditi returns base64 MP3; dashboard speech and assistant recognition use browser APIs. No persistent model conversation history.

## Data model
DynamoDB device_id partition key, timestamp sort key, reading and verdict. Regional schema in [data.md](data.md). Sessions browser-local with fabric/start/elapsed/completion; not DynamoDB user records.

![Data flow](diagrams/data-flow.svg)
![IoT sequence](diagrams/sequence-diagram.svg)
![Runtime and deployment](diagrams/deployment.svg)
