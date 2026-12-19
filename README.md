<div align="center">

# ☀ DhoopMeter

### Smart Winter Laundry & Drying Assistant

**Know when to wash, before you wash.**

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-Backend-000000?logo=flask&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-Connected-FF9900)
![Open-Meteo](https://img.shields.io/badge/Open--Meteo-500%20locations-317F43)
![Dataset](https://img.shields.io/badge/Forecast%20records-84%2C000-357D89)
![License](https://img.shields.io/badge/License-MIT-yellow)

An interpretable, fabric-aware laundry assistant for Indian households, combining virtual terrace telemetry, regional forecasts, voice-enabled AI and actionable drying advice.

</div>

> **Prototype disclosure:** the dashboard uses simulated sensor readings; the seven-day regional planner uses a dated Open-Meteo forecast snapshot. The drying model is not calibrated against physical clothes moisture. AWS integrations were developed and tested earlier, but the latest full Flask application is local, not a newly verified production deployment.

## Table of contents

- [1. Problem statement](#1-problem-statement)
- [2. Proposed solution](#2-proposed-solution)
- [3. Why winter and why Bharat?](#3-why-winter-and-why-bharat)
- [4. What we built](#4-what-we-built)
- [5. Reality vs simulation](#5-reality-vs-simulation)
- [6. System architecture](#6-system-architecture)
- [7. Technical pipeline](#7-technical-pipeline)
- [8. Drying algorithm](#8-drying-algorithm)
- [9. Regional forecast, dataset and map](#9-regional-forecast-dataset-and-map)
- [10. AI companion and voice](#10-ai-companion-and-voice)
- [11. Alerts and laundry tracking](#11-alerts-and-laundry-tracking)
- [12. Technology stack and AWS services](#12-technology-stack-and-aws-services)
- [13. Project structure](#13-project-structure)
- [14. API reference](#14-api-reference)
- [15. Local setup](#15-local-setup)
- [16. AWS deployment and testing](#16-aws-deployment-and-testing)
- [17. Demonstration walkthrough](#17-demonstration-walkthrough)
- [18. Testing and validation](#18-testing-and-validation)
- [19. Security, privacy and cost](#19-security-privacy-and-cost)
- [20. Limitations and future scope](#20-limitations-and-future-scope)
- [21. Project status and acknowledgments](#21-project-status-and-acknowledgments)

---

## 1. Problem statement

Outdoor laundry drying in winter can be unpredictable. Fog, low sunlight, high humidity, short daylight windows and elevated particulate pollution can make clothes remain damp longer than expected. Families may have to move wet clothes indoors, postpone washing or repeat drying.

A conventional weather application reports temperature and rain forecasts, but usually does not translate them into a fabric-specific laundry decision. A heavy razai and a lightweight shirt should not be treated as identical loads.

**Design question:** How can a household make a practical laundry decision using environmental conditions, fabric type and available daylight, without requiring specialist knowledge?

DhoopMeter targets households that rely on outdoor or terrace drying. It is not a medical air-quality advisory, a moisture sensor or a replacement for local judgment.

## 2. Proposed solution

The application translates environmental inputs into three understandable recommendations:

| Decision | Meaning |
|---|---|
| GO | Selected fabric is estimated to fit within the remaining usable daylight under current assumptions. |
| WAIT | A lighter fabric may fit; the selected fabric is estimated to take too long. |
| SKIP | Environmental thresholds or insufficient daylight make the modeled outdoor drying opportunity unsuitable. |

A suitability score summarizes environmental drying potential. A seven-day planner helps users look ahead, a virtual drying session tracks estimated progress, and an AI companion answers laundry questions using context and forecast tools.

```mermaid
flowchart LR
    A["Select fabric"] --> D["Drying decision engine"]
    B["Virtual terrace readings"] --> D
    C["Remaining daylight"] --> D
    D --> E{"Recommendation"}
    E -->|GO| F["Start drying session"]
    E -->|WAIT| G["Suggest lighter fabric"]
    E -->|SKIP| H["Postpone outdoor drying"]
    F --> I["Countdown timer"]
    I --> J["Manually complete session"]
    J --> K["Local analytics"]
```

## 3. Why winter and why Bharat?

The design focuses on everyday winter conditions in northern India, where fog, limited sunshine and particulate pollution are relevant considerations. It supports familiar fabric choices such as sweaters and heavy razais, includes English/Hindi interface elements, and offers voice interaction to reduce the need to interpret technical weather metrics.

The project aligns thematically with a winter-focused cloud innovation challenge by addressing a seasonal household problem through IoT, serverless processing, AI and notification services. This is a design rationale, not a claim of official eligibility, measured adoption or endorsement.

### Intended impact

- Reduce avoidable outdoor drying attempts.
- Help users select a lighter load when daylight is limited.
- Make environmental information easier to interpret.
- Demonstrate actionable alerts and accessible voice guidance.

These are intended benefits; no household impact study or measured savings are claimed.

## 4. What we built

### Dashboard — decide when to wash

- Select daily wear, sweaters or a heavy razai.
- Explore Sunny, Foggy and Smoggy virtual terrace scenarios.
- View temperature, relative humidity, light intensity and PM2.5.
- Understand GO, WAIT and SKIP recommendations, the suitability score and an estimated dry-by time.
- Start a countdown for a suitable load; complete or cancel it manually.
- Listen to dashboard advice through browser speech synthesis.
- Open the sun-shaped AI assistant for text or voice interaction.
- Select a virtual weather scenario and explicitly publish it to the AWS IoT pipeline.

### Planner — choose a suitable window

- Select a region from the dataset or use the map to select coordinates.
- Find the nearest available Indian location.
- View seven dated forecast days, fabric-specific drying windows and hourly sunlight.
- Review upcoming weather warnings derived from the selected region's forecast records.
- Change fabric or location to recalculate the regional result.

### Insights — understand activity and weather

- Track completed laundry sessions, average elapsed time and total tracked time.
- View fabric-wise counts and seven-day completed-session activity.
- Explore selected-region temperature, humidity, light, PM2.5 and hourly suitability aggregates.
- Session history is local to the browser; regional insights use forecast data, not household sensor measurements.

### User experience

The frontend uses a fog-to-sun opening animation, scroll-linked fog clearing and a slim visual meter, responsive styling, an animated assistant icon and Dashboard / Planner / Insights navigation. English and Hindi dashboard labels make the interface easier to understand.

| Audience | Example task |
|---|---|
| Household users | Decide whether to wash daily clothes or a heavy load |
| Users planning ahead | Compare regional forecast windows for the next available days |
| Demonstrators | Publish a synthetic scenario and verify processing through AWS |
| Developers | Run offline tests and inspect the separate cloud and local data paths |

The interface is a web prototype, not a native mobile app.

## 5. Reality vs simulation

DhoopMeter combines real software integrations with deliberately simulated environmental inputs. This distinction is central to the demonstration.

| Capability | What is actually implemented | Boundary |
|---|---|---|
| Terrace readings | Three synthetic presets | No physical sensor or measured moisture |
| Drying decision | Deterministic heuristic | Not scientifically calibrated |
| Suitability score | Environmental index, 0–100 | Not a probability or measured accuracy |
| IoT cloud demonstration | Real publish, thing shadow update, telemetry readback | Virtual readings; operator credentials required |
| Seven-day planner | Bundled Open-Meteo forecast records | Dated snapshot, not continuously refreshed |
| Map and location | Nearest of 500 sampled Indian locations | No guarantee of exact town/terrace weather |
| AI assistant | Strands Agents with Amazon Bedrock and forecast tools | External model access required; answers can be wrong |
| Voice | Browser speech and Amazon Polly assistant audio | Browser support and service access vary |
| Notifications | Manual SNS email demonstration; scheduled-alert handler | Confirmed subscription required; no delivery guarantee |
| Analytics | Local session records and regional forecast aggregates | Not measured household impact |
| Hosting | Latest full app runs via local Flask | Earlier Amplify frontend is not the latest full application |

**Not implemented:** physical moisture sensing, automatic nationwide weather ingestion into DynamoDB, live three-hour dataset refresh, production account authentication, or a fully deployed public version of the current Flask application.

The weather dataset and the IoT scenario messages are independent. The dataset is not published to AWS IoT Core by the current application.

## 6. System architecture

![DhoopMeter architecture](docs/diagrams/architecture.svg)

The architecture separates local simulation, regional forecast analysis, cloud telemetry, conversational AI and email scheduling. Solid data paths below represent implemented source-code paths; cloud integrations require working credentials and resources.

```mermaid
flowchart TB
    U["Household user / local demo"]
    WEB["HTML, CSS, JavaScript · Dashboard / Planner / Insights"]
    U --> WEB
    WEB --> DEMO["Browser synthetic preset + drying heuristic"]
    WEB --> STORE["Browser localStorage · session history"]
    WEB --> FLASK["Flask · local server"]
    FLASK --> REG["Regional planner and analytics"]
    REG --> DATA["Bundled Open-Meteo JSON · 500 locations"]
    WEB --> MAP["Leaflet / OpenStreetMap"]
    FLASK --> IOT["AWS IoT Core · virtual telemetry"]
    IOT --> RULE["IoT topic rule"]
    RULE --> LAM["AWS Lambda · drying engine"]
    LAM --> DB[("DynamoDB · terrace readings")]
    FLASK --> API["Amazon API Gateway"]
    API --> LAM
    FLASK --> AG["Strands Agents"]
    AG --> BED["Amazon Bedrock"]
    AG --> WX["Separate Open-Meteo live forecast tool"]
    FLASK --> POL["Amazon Polly"]
    FLASK --> SNS["Amazon SNS · manual email demo on port 8001"]
    SCHED["EventBridge Scheduler · external setup"] --> AL["Alert Lambda"]
    AL --> WX
    AL --> SNS
    SNS --> MAIL["Confirmed email subscription"]
```

### Runtime boundaries

| Component | Location |
|---|---|
| Visual demo, session tracking | User browser |
| Regional dataset and application API | Local Flask process |
| Telemetry ingestion and cloud state | AWS SAM stack |
| Bedrock and Polly calls | AWS SDK from local backend |
| SNS button | Separate local launcher on port 8001 |
| Scheduled alert | Separate Lambda and EventBridge Scheduler configuration |

The existing AWS SAM template provisions the telemetry stack, not the entire application. The daily alert resources were configured separately during development. No S3 dataset architecture is claimed.

Additional diagrams: [Data flow](docs/diagrams/data-flow.svg) · [Sequence](docs/diagrams/sequence-diagram.svg) · [Deployment boundaries](docs/diagrams/deployment.svg).

## 7. Technical pipeline

### 7.1 Dashboard simulation

The browser can evaluate a Sunny, Foggy or Smoggy scenario without calling AWS. Its fixed illustrative reading time is 09:30 IST on 18 December 2026 with a sunset of 17:25. A demo recommendation is not a live reading or a forecast for today.

### 7.2 Explicit AWS IoT publication

The separate cloud demo constructs a simulated reading for device `terrace-01`, sets a unique `simulation_id`, publishes the payload using the AWS IoT data-plane SDK, and updates the thing shadow. An independent MQTT simulator is available for certificate-authenticated publishing.

```mermaid
sequenceDiagram
    actor User
    participant UI as Dashboard
    participant F as Local Flask
    participant I as AWS IoT Core
    participant R as IoT rule
    participant L as Lambda
    participant D as DynamoDB
    participant A as API Gateway
    User->>UI: Choose scenario and Publish to AWS IoT
    UI->>F: POST /api/cloud-demo
    F->>I: Publish virtual telemetry
    F->>I: Update reported thing shadow
    I->>R: Match telemetry topic
    R->>L: Invoke with reading
    L->>D: Evaluate and store reading
    loop Poll until matching simulation_id
        F->>A: GET /api/state?fabric=...
        A->>L: Read latest device reading
        L->>D: Query latest reading
        D-->>L: Stored reading
        L-->>A: Evaluated state
        A-->>F: Reading + recommendation
    end
    F-->>UI: Verified result or timeout
```

| Field | Purpose |
|---|---|
| `device_id` | Device partition identifier |
| `timestamp` | Reading timestamp / DynamoDB sort key |
| `temperature`, `humidity` | Air conditions |
| `solar_lux`, `wind` | Light and air movement |
| `pm25` | Particulate concentration |
| `sunset` | End of daylight assumption |
| `source` | Marks synthetic readings as simulated |
| `scenario`, `published_at`, `simulation_id` | Cloud-demo metadata |

Telemetry topic: `dhoop/terrace-01/telemetry`. The thing shadow is updated separately; it does not itself trigger the telemetry rule.

The cloud demo verifies the same simulation ID in returned state, rather than treating a successful publish as proof of ingestion. A failed match is reported as unverified. The demo's timestamp is set to the next day's 09:30; repeated publications may replace a record with the same device and timestamp.

### 7.3 Independent regional data flow

Open-Meteo collection scripts produce static JSON/CSV snapshots. Flask groups the packaged JSON by location, calculates a nearby region, evaluates hourly suitability, builds fabric-specific windows, and returns regional insights to the frontend. This avoids an unnecessary live AWS dependency for the regional demo.

## 8. Drying algorithm

The model is a simple interpretable heuristic inspired by environmental evaporation factors, not a calibrated fabric-drying physics model.

### 8.1 Inputs

| Symbol | Meaning | Unit |
|---|---|---|
| T | Air temperature | °C |
| RH | Relative humidity | % |
| L | Light intensity | lux |
| W | Wind speed | m/s |
| P | PM2.5 concentration | µg/m³ |

### 8.2 Vapor pressure deficit

Saturation vapor pressure:

$$e_s(T)=0.6108\exp\left(\frac{17.27T}{T+237.3}\right)$$

Vapor pressure deficit:

$$VPD=e_s(T)\left(1-\frac{RH}{100}\right)$$

VPD is expressed in kPa. Higher VPD indicates greater atmospheric drying potential, all else being equal.

### 8.3 Normalized evaporation index

$$E=0.4\min\left(\frac{L}{80000},1\right)+0.4\min\left(\frac{VPD}{1.5},1\right)+0.2\min\left(\frac{W}{5},1\right)$$

Weights and normalization constants are design assumptions.

### 8.4 Fabric-specific duration

$$t_f=\frac{B_f}{\max(E,0.1)}$$

| Fabric | Base constant B (hours) |
|---|---:|
| Daily wear | 2.0 |
| Sweater | 4.0 |
| Heavy razai | 6.5 |

Available daylight:

$$A=\max(0,\;t_{\mathrm{sunset}}-t_{\mathrm{reading}}-0.75\text{ hours})$$

These constants do not represent experimentally measured drying times.

### 8.5 Decision logic

```mermaid
flowchart TD
    A["Validate reading and fabric"] --> B{"RH > 80%?"}
    B -->|Yes| S["SKIP"]
    B -->|No| C{"PM2.5 >= 200?"}
    C -->|Yes| S
    C -->|No| D{"E < 0.15 or no daylight?"}
    D -->|Yes| S
    D -->|No| F{"Selected duration fits?"}
    F -->|Yes| G["GO"]
    F -->|No| H{"Lighter fabric fits?"}
    H -->|Yes| I["WAIT: recommend lighter fabric"]
    H -->|No| S
```

A separate warning is generated when PM2.5 is at least 100 µg/m³. These are application thresholds, not official health classifications or scientifically established fabric contamination limits.

### 8.6 Laundry suitability score

The dashboard score is rounded from `100 × E`, clamped to 0–100. Excessive humidity, severe smog, low drying potential or no available daylight override it to zero. The score reflects environmental suitability, not a probability of drying success. Fabric feasibility is still decided separately.

### 8.7 Example scenarios

| Parameter | Sunny | Foggy | Smoggy |
|---|---:|---:|---:|
| Temperature (°C) | 18 | 9 | 17 |
| Relative humidity (%) | 45 | 88 | 55 |
| Light (lux) | 60,000 | 4,000 | 48,000 |
| PM2.5 (µg/m³) | 55 | 85 | 220 |
| Wind (m/s) | 2 | 0.8 | 1.5 |
| Daily wear verdict | GO | SKIP | SKIP |
| Suitability score | 68 | 0 | 0 |

For the sunny preset, VPD ≈ 1.135 kPa and E ≈ 0.683. Daily wear duration ≈ 2.93 hours, giving an illustrative dry-by time near 12:25 PM for the fixed 9:30 AM demo. A heavy razai takes ≈ 9.52 hours under the same conditions; the engine can recommend a sweater instead.

## 9. Regional forecast, dataset and map

### 9.1 Dataset provenance

| Property | Included snapshot |
|---|---|
| Geographic coverage | 500 selected Indian locations |
| Forecast records | **84,000** (500 × 168 hourly rows) |
| Forecast valid dates | 15–21 December 2026 |
| Time zone | Asia/Kolkata; source timestamps expressed in local time |
| Main JSON size | 39,178,499 bytes (~39.18 MB) |
| Main CSV size | 13,534,713 bytes (~13.53 MB) |
| PM2.5 missing | 27,000 rows |
| Location source | GeoNames |
| Weather and air-quality source | Open-Meteo |
| Refresh | Manual collection; no scheduled nationwide refresh |

The location collector filters GeoNames to India and samples across regional codes by population. Collection batches query seven forecast days and five air-quality days; missing PM2.5 values are retained as missing. Estimated lux is approximately shortwave radiation ×100; this is not a measured illuminance reading.

| Data artifact | Purpose |
|---|---|
| `india_locations.json` | 500 location identifiers and coordinates |
| `india_weather_500.json` | Primary application forecast dataset |
| `india_weather_500.csv` | Tabular equivalent for analysis |
| `india_weather_5.json` and `.csv` | Five-location sample, 840 records each |
| `patiala_weather.json` and `.csv` | Single-location sample, 168 records each |

Records include city and coordinates, collected and forecast timestamps, temperature, humidity, estimated lux, solar radiation, wind, rain probability, cloud cover, weather code, visibility, PM2.5 and provenance fields.

### 9.2 Location-aware processing

```mermaid
flowchart LR
    G["GeoNames Indian locations"] --> C["Manual collection scripts"]
    O["Open-Meteo forecast / air quality"] --> C
    C --> J[("Local JSON / CSV snapshot")]
    M["Location dropdown / map"] --> H["Nearest region · Haversine"]
    J --> H
    H --> E["Hourly suitability"]
    E --> P["Fabric-specific 7-day planner"]
    E --> W["Next 24-hour warnings"]
    E --> I["Regional weather insights"]
```

Map selection uses latitude and longitude. The Haversine distance algorithm finds the nearest sampled point on Earth; the interface can report the matched region rather than claim exact weather for an unsampled village or terrace.

### 9.3 Hourly planner logic

- Validate the available weather fields; incomplete required inputs can produce UNKNOWN.
- Reject unsuitable hours using humidity, rain probability, low sunlight/drying potential and severe pollution thresholds.
- Use GO (index at least 0.60) or WAIT for otherwise usable hours; accumulate the index over consecutive suitable hours until the fabric's base drying requirement is met.
- Exclude past starting times; select the shortest feasible window within the same calendar day.
- Return GO, WAIT, SKIP, UNKNOWN or PAST at day level. The snapshot planner does not apply the terrace model's explicit sunset buffer.

Unknown pollution is never silently replaced with zero. Regional warnings use future records within 24 hours, including rain probability ≥50%, humidity ≥80% and PM2.5 ≥100 where present. If forecast coverage is incomplete or expired, the dataset cannot supply current predictions.

**Separate live path:** the forecast module also supports on-demand Open-Meteo retrieval for the AI forecast tool and retained forecast API. It accounts for sunrise, sunset and a 45-minute cutoff. It is not a refresh process for the bundled 500-location dataset.

See [dataset documentation](docs/data.md) and [dataset directory](datasets/README.md).

## 10. AI companion and voice

The sun-shaped chatbot is backed by Flask and the Strands Agents SDK. The agent uses Amazon Bedrock through the configured model. The default model identifier is `apac.amazon.nova-lite-v1:0` in `ap-south-1`. Availability depends on the AWS account.

The assistant receives a short user question and optional dashboard context. Its tools include a laundry forecast lookup and simulated drying conditions. Prompts encourage concise practical responses in the user's language. Model-generated advice is not a guarantee of forecast or drying accuracy.

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant F as Flask
    participant S as Strands Agent
    participant M as Amazon Bedrock
    participant O as Open-Meteo live tool
    participant P as Amazon Polly
    U->>B: Type or speak a laundry question
    B->>F: POST /api/chat
    F->>S: Question + optional context
    S->>M: Model inference
    opt Forecast tool needed
        S->>O: Fetch live forecast
        O-->>S: Forecast and drying estimates
        S->>M: Tool result
    end
    M-->>S: Answer
    S-->>F: Reply
    F-->>B: Text
    opt Voice response
        B->>F: POST /api/speak
        F->>P: SynthesizeSpeech (Aditi)
        P-->>F: MP3
        F-->>B: Base64 audio
    end
```

| Interaction | Actual mechanism |
|---|---|
| Typed chat | Text response |
| Spoken question | Browser speech recognition where supported |
| Spoken assistant response | Polly Aditi via local backend, subject to browser audio support |
| Dashboard Listen control | Browser speech synthesis |
| Context | Selected scenario/fabric and available UI context |
| Conversation | Agent instantiated per request; no durable cloud conversation history |

Voice support is not an Amazon Transcribe implementation. The main dashboard is bilingual; broader language response behavior is prompt-driven, not validated translation accuracy.

## 11. Alerts and laundry tracking

### 11.1 Proactive forecast warnings

The regional planner surfaces risk indicators based on forecast records, not an always-running physical weather monitor. It may highlight rain, humidity or particulate pollution. Browser notification permission is requested through a user interaction; permission alone does not guarantee delivery while the application is closed.

### 11.2 Manual Amazon SNS demonstration

Run `sns_server.py` on port 8001 and configure `DHOOP_SNS_TOPIC_ARN`. The demo button sends an explicitly labeled test email to a confirmed subscription. It uses a trusted-local origin check and a 30-second in-process cooldown.

```mermaid
flowchart LR
    B["Manual SNS demo button"] --> F["Local Flask :8001"]
    F --> C{"Loopback / origin / cooldown"}
    C -->|Allowed| S["SNS Publish"]
    C -->|Rejected| R["Error response"]
    S --> M["Confirmed email subscriber"]
    S --> ID["Publish message ID"]
```

A message ID confirms AWS accepted a publish request, not that an email arrived. Show the actual inbox if demonstrating delivery.

### 11.3 Daily alert scheduling

The alert handler evaluates a live regional forecast and can publish a laundry recommendation to `SNS_TOPIC_ARN`. In the earlier AWS development session, an externally configured EventBridge Scheduler used `cron(0 8 * * ? *)` with timezone Asia/Kolkata. The Lambda was manually invoked successfully and returned an SNS message ID. Unattended schedule execution has not been independently verified.

These resources are outside the supplied SAM telemetry template.

### 11.4 Session analytics

```mermaid
flowchart LR
    A["GO recommendation"] --> B["Start session"]
    B --> C["Browser countdown"]
    C --> D{"User action"}
    D -->|Mark dry| E["Record elapsed time and fabric"]
    D -->|Cancel| F["Discard active session"]
    E --> G[("Browser localStorage")]
    G --> H["Summary / weekly graph"]
```

Session analytics are based on manual entries and elapsed time. They do not measure actual fabric moisture. The score and drying timer must not be presented as validated sensor-based drying progress.

## 12. Technology stack and AWS services

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Mapping | Leaflet and OpenStreetMap |
| Backend | Python, Flask |
| Weather data | Open-Meteo, GeoNames, local JSON/CSV |
| Recommendation | VPD-based deterministic heuristic |
| AI orchestration | Strands Agents |
| AWS SDK | Boto3, AWS IoT Device SDK for Python |
| Infrastructure | AWS SAM, CloudFormation |
| Testing | Pytest, Playwright, Chromium |
| CI | GitHub Actions |
| Developer tooling | VS Code, PowerShell, AWS CLI, SAM CLI |

### AWS service inventory

| AWS service | Role in DhoopMeter | Status / scope |
|---|---|---|
| AWS IoT Core | Virtual telemetry and thing shadow | Implemented, tested earlier |
| AWS Lambda | Telemetry ingestion and API engine | Implemented in SAM |
| Amazon DynamoDB | Device reading persistence | Implemented in SAM |
| Amazon API Gateway | HTTP cloud endpoints | Implemented in SAM |
| Amazon Bedrock | Laundry assistant model | Implemented via SDK; requires access |
| Amazon Polly | Speech synthesis | Implemented; earlier synthesis tested |
| Amazon SNS | Email publication | Manual demo and daily alert handler |
| Amazon EventBridge Scheduler | Daily alert invocation | Earlier separate schedule configuration |
| Amazon CloudWatch | Lambda logs and operational inspection | Earlier console/log usage |
| AWS IAM | Scoped execution permissions and SDK access | Required by AWS integrations |
| AWS CloudFormation / SAM | Declarative telemetry infrastructure | Template and staging script included |
| AWS Amplify Hosting | Earlier frontend hosting | Historical deployment, not latest Flask app |

The local browser, weather providers and SDKs are not AWS-hosted merely because they connect to AWS. No unused identity, edge-processing or storage products are included in the active service inventory.

## 13. Project structure

```text
DhoopMeter/
├── .github/                # CI and issue/PR templates
├── docs/
│   ├── diagrams/          # Architecture, data flow, sequence, deployment
│   ├── screenshots/       # Screenshot placeholder / guidance
│   ├── architecture.md
│   ├── api-design.md
│   ├── data.md
│   ├── deployment.md
│   ├── requirements.md
│   ├── repository-migration.md
│   └── testing.md
├── src/
│   ├── core/              # Drying algorithm
│   ├── api/               # Flask, Lambda and SNS routes
│   ├── services/          # AI, alerts, warning logic
│   ├── data/              # Forecasts, collection and regional analytics
│   ├── iot/               # MQTT and cloud demonstration
│   └── config.py          # Local configuration loader
├── infrastructure/
│   └── template.yaml      # SAM telemetry stack
├── web/
│   ├── index.html
│   ├── css/style.css
│   └── js/                # Dashboard, planner, insights, AI, UI
├── datasets/              # Seven original data files and provenance
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── fixtures/
│   └── conftest.py
├── scripts/               # Lambda staging
├── legacy/                # Retained historical/inactive files
├── local_server.py        # Compatibility launcher :8000
├── sns_server.py          # Compatibility launcher :8001
├── mqtt_sim.py            # Certificate-based simulator launcher
├── .env.example
├── .gitignore
├── requirements.txt
├── requirements-dev.txt
├── pytest.ini
├── LICENSE
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
└── SECURITY.md
```

Compatibility launchers retain familiar commands after the reorganization. The ignored local `.env` is included in the private ZIP but should not be committed. See the [file inventory and migration report](docs/repository-migration.md) for the full module mapping; archived files are not active features.

## 14. API reference

### Local Flask API

| Method | Endpoint | Inputs and purpose |
|---|---|---|
| GET | `/` | Dashboard HTML |
| GET | `/api/state` | Fabric; proxy to configured cloud state |
| POST | `/api/chat` | Message, optional context; AI reply |
| POST | `/api/speak` | Text, language; base64 MP3 |
| POST | `/api/cloud-demo` | Scenario, fabric; publish + verification result |
| GET | `/api/forecast` | Fabric, location; live forecast |
| GET | `/api/live-weather` | Fabric, location; retained regional weather route |
| GET | `/api/india/locations` | List snapshot locations |
| GET | `/api/india/planner` | Location ID, fabric; dated forecast plan |
| GET | `/api/india/insights` | Dataset-wide aggregates |
| GET | `/api/india/region` | Latitude, longitude, fabric; nearest region, planner, warnings, insights |
| POST | `/api/sns-test` | Manual test email, port 8001 only |
| POST | `/api/demo-alert` | Retained demo route, foggy/smoggy + digit session ID |

Example read-only requests (PowerShell):

```powershell
Invoke-RestMethod 'http://127.0.0.1:8000/api/india/locations'
Invoke-RestMethod 'http://127.0.0.1:8000/api/india/region?lat=30.3398&lon=76.3869&fabric=daily'
```

Chat accepts messages of 1–500 characters; speech text is limited to 1–2,000 characters. Invalid requests are rejected by applicable routes; the cloud demo reports unverified processing as HTTP 504. The SNS route enforces its local checks and cooldown. Paid cloud actions are restricted to trusted local requests.

### Original cloud API in SAM

| Method | Path | Authorization in included template |
|---|---|---|
| GET | `/api/state` | Public |
| GET | `/api/forecast` | Public |
| GET | `/api/voice` | AWS IAM |

The original cloud API does not host the new Flask regional, assistant or SNS demonstration routes. Refer to [API design](docs/api-design.md) for details.

## 15. Local setup

### Prerequisites

- Python 3.12 recommended; Windows PowerShell commands below.
- For AWS actions: configured AWS CLI/SDK credentials and authorized access to the existing resources.
- AWS SAM CLI only when working on the telemetry deployment.
- Internet access for maps, live forecast tools and cloud service calls. The bundled snapshot and local simulation are available without a cloud connection.

### Start the application

Extract the ZIP, open the DhoopMeter project root, and run:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe local_server.py
```

Open **http://127.0.0.1:8000**. Keep the terminal running.

### Environment configuration

Copy `.env.example` to `.env` if the local file is absent. Configure only values relevant to the integration you are testing.

| Variable | Purpose |
|---|---|
| `AWS_DEFAULT_REGION` | Default SDK region; example ap-south-1 |
| `BEDROCK_MODEL_ID` | Bedrock model identifier |
| `DHOOP_API_URL` | Actual deployed telemetry API base URL |
| `DHOOP_IOT_ENDPOINT` | HTTPS IoT data-plane endpoint |
| `SNS_TOPIC_ARN` | Daily alert / retained demo-alert topic |
| `DHOOP_SNS_TOPIC_ARN` | Manual email demo topic |

Use the AWS credential provider chain; do not add credentials to `.env` or source files.

### Start the SNS demo

```powershell
$env:DHOOP_SNS_TOPIC_ARN = "arn:aws:sns:ap-south-1:YOUR_ACCOUNT:YOUR_TOPIC"
.\.venv\Scripts\python.exe sns_server.py
```

Open **http://127.0.0.1:8001**. Confirm the SNS subscription in the target email inbox before attempting to send the demo notification.

### Optional dataset collection

```powershell
python india_locations.py
python india_weather.py 500
python weather_dataset.py Patiala
```

These scripts use external services and may overwrite matching data files. The original data is included in the ZIP; collection is not required to run the demo. Review applicable data licenses and API terms.

## 16. AWS deployment and testing

The existing SAM deployment code preserves the original resource scope. To prepare an authorized telemetry stack update:

```powershell
aws sts get-caller-identity
python scripts/prepare_lambda.py
sam validate --lint --template-file infrastructure/template.yaml
sam build --template-file infrastructure/template.yaml
sam deploy --guided
```

Use region `ap-south-1` and the intended stack name. Review the changeset and CORS configuration before approval. The staging script copies only the required Lambda modules and package initializers; it does not package private certificates, the dataset, local configuration or the entire Flask server.

### Verify the cloud pipeline

1. Confirm the CloudFormation stack status and the API output.
2. Inspect the IoT topic rule and Lambda target.
3. Check the device shadow or telemetry topic after publishing a simulated reading.
4. Inspect the corresponding DynamoDB item and CloudWatch Lambda logs.
5. Compare the application readback to the published simulation ID.

If using the alternative MQTT client, use an authorized device certificate and private key stored outside Git:

```powershell
python mqtt_sim.py --endpoint YOUR_IOT_DATA_ENDPOINT --cert PATH_TO_CERT --key PATH_TO_PRIVATE_KEY --ca PATH_TO_ROOT_CA --scenario sunny --once
```

For SNS and EventBridge, verify the topic, confirmed subscription, Lambda permissions and schedule timezone separately. Bedrock/Polly are runtime SDK integrations and require permitted regional access.

The earlier Amplify frontend does not automatically expose the latest local Flask routes. A complete production deployment still needs appropriately secured backend hosting, rate limiting and public endpoint configuration. See [deployment guide](docs/deployment.md).

No new AWS resources were deployed or modified for this documentation update.

## 17. Demonstration walkthrough

| Step | On-screen action | What to explain |
|---:|---|---|
| 1 | Open the app and show fog-to-sun introduction | Winter laundry is an everyday decision problem |
| 2 | Choose Sunny and daily wear | Synthetic readings drive an interpretable GO result and score |
| 3 | Select sweater or razai, then Foggy/Smoggy | The recommendation changes with fabric and drying conditions |
| 4 | Start a Sunny GO session and view Insights | Timer and completed-session counts are browser-local |
| 5 | Open Planner, change map location and fabric | Nearest selected region and dated dataset drive the seven-day plan |
| 6 | Ask AI a laundry question / use voice | Strands + Bedrock and optional Polly |
| 7 | Use Publish to AWS IoT | Real cloud processing of synthetic telemetry |
| 8 | Show topic/rule, Lambda, stored record and logs | Evidence of cloud ingestion, not a physical sensor |
| 9 | Open port 8001 and trigger SNS demo | Show confirmed inbox if email arrives; explain daily scheduler separately |

For a short recording, prioritize the household problem, one scenario transition, the planner selection and one verified AWS action. If time permits show the SNS email and AI response.

Describe snapshot dates explicitly; distinguish live tool calls from the static dataset. A successful API response is stronger evidence than a service icon or a console screenshot alone. Include a Punjabi narration with English captions if using the original regional-language concept.

### AWS deployment and integration screenshots

#### AWS IoT Core — registered virtual terrace device

![AWS IoT Core registered terrace device](docs/screenshots/aws-iotcore.png)

#### MQTT test client — telemetry topic subscription

![MQTT test client subscribed to terrace telemetry](docs/screenshots/aws-mqtt-client.png)

#### Amazon DynamoDB — telemetry table

![DynamoDB readings table configuration](docs/screenshots/aws-dynamoDB.png)

#### AWS Lambda — alert function configuration

![Lambda alert function and SAM template](docs/screenshots/aws-lambda.png)

#### Amazon API Gateway — telemetry API routes

![API Gateway state, forecast and voice routes](docs/screenshots/aws-apigateway.png)

#### Amazon SNS — confirmed email subscription

![SNS topic and confirmed email subscription](docs/screenshots/aws-sns.png)

#### Amazon SNS — delivered demonstration email

![Received simulated laundry alert email](docs/screenshots/aws-sns-email.png)

#### Amazon EventBridge Scheduler — daily alert schedule

![EventBridge daily laundry alert schedule](docs/screenshots/aws-eventBridge.png)

#### Amazon CloudWatch — alert Lambda log streams

![CloudWatch alert Lambda log streams](docs/screenshots/aws-cloudwatch.png)

## 18. Testing and validation

### Test design

| Suite | Coverage |
|---|---|
| Unit | Engine validation, fabric decisions, forecast and warning logic, dataset collectors and regional processing |
| Integration | Local Flask routes, dataset integrity, mocked AWS and provider calls, Lambda handling |
| Browser end-to-end | Scenario/fabric selection, location planner, manual laundry history and mocked chatbot text |
| Fixtures | Controlled synthetic test inputs, independent of the original forecast dataset |
| CI | Python 3.12 offline unit/integration suite and staged Lambda compilation |

### Verified results and limits

| Check | Result |
|---|---|
| Unit tests | 45 passed in previous offline packaging session |
| Integration tests | 21 passed in previous offline packaging session |
| Total offline tests | **66 passed** |
| JavaScript syntax | Passed previous Node syntax checks |
| Local launchers | Both ports returned homepage and Patiala region HTTP 200 in prior smoke test |
| Lambda staging | Isolated handler imported with dummy TABLE setting |
| Browser E2E | Four tests authored, not verified as passing |
| New SAM deployment | Not performed |

In the previous packaging environment, the Chromium download was blocked. The subsequent Windows attempt could not collect browser tests because Playwright was not installed. Neither is evidence of a functional browser test failure or of an E2E pass.

### Run the tests from the project root

```powershell
python -m pip install -r requirements-dev.txt
python -m pytest tests/unit tests/integration -v
python -m playwright install chromium
python -m pytest tests/e2e -v
```

If `No module named playwright` appears, run `python -m pip install playwright pytest-playwright` using the same interpreter, then install Chromium.

The E2E suite needs the bundled dataset. It mocks third-party calls and does not certify actual map tiles, microphone, audio output or AWS email delivery. The CI workflow runs the offline suite, not a live AWS integration deployment.

See [testing report](docs/testing.md). This documentation revision does not change or rerun the tests.

## 19. Security, privacy and cost

- Keep AWS access keys, session tokens, device private keys and real environment files out of Git and distributable packages.
- Rotate any private key previously shared outside its intended secure storage.
- Use scoped IAM permissions for IoT publish, topic access, Bedrock inference, Polly synthesis and SNS publishing.
- The local Flask server rejects non-loopback or untrusted forwarded requests for applicable chargeable actions. The SNS button is additionally scoped to port 8001.
- These checks are demo safeguards, not a production authentication or authorization system. The original public state/forecast routes have throttling; CORS is not authentication.
- Keep the Flask development server local. Before a public deployment, add server-side authorization, cost controls, production hosting and monitoring.
- Do not log or store unnecessary user chat, voice, location or subscriber information. Session history is browser-local, while cloud operations may send request data to providers.
- The cost of AWS services depends on usage, account credits, region and applicable pricing. No free-tier or monthly-cost guarantee is made.

The application contains weather and laundry advice, not medical or safety-certified alerts. Users should use local judgment when deciding whether conditions are appropriate.

Security reporting: [SECURITY.md](SECURITY.md).

## 20. Limitations and future scope

### Current limitations

| Limitation | Consequence |
|---|---|
| Synthetic terrace telemetry | No actual sensor verification |
| Heuristic duration constants | Dry-by times and ±1 hour margin are illustrative |
| Dated snapshot | Cannot represent updated weather beyond its valid horizon |
| Nearest sampled region | Does not establish precise rooftop conditions |
| Missing PM2.5 | Some forecast hours/windows cannot be assessed |
| Manual session completion | No measured drying or moisture history |
| Local browser storage | No cross-device session synchronization |
| Local AI/voice/email endpoints | Not a publicly authenticated production service |
| Cloud demo timestamp reuse | Same device/timestamp can overwrite a reading |
| External services | Availability, delivery and model accuracy are not guaranteed |

### Future scope (not implemented)

- Integrate physical terrace sensors and measure actual cloth moisture.
- Collect controlled drying observations across fabrics and seasons, then calibrate and evaluate the heuristic.
- Expand regularly refreshed weather coverage with explicit provider limits and storage/retention policies.
- Introduce secure production hosting, authentication and per-user preferences if needed.
- Improve location precision, language support and accessibility.
- Add reliable opt-in hazard notifications and validate end-to-end delivery.
- Conduct household usability studies and quantify real improvements.
- Complete browser, device and cloud acceptance tests.

These are potential next steps, not features already delivered.

## 21. Project status and acknowledgments

**DhoopMeter — Smart Winter Laundry & Drying Assistant**

A winter-focused AWS-connected prototype inspired by household outdoor drying challenges in India. The project includes a working local dashboard, a regional forecast dataset, AI/voice integrations and a separate cloud telemetry/email demonstration path.

Development and AWS testing began before 17 December 2026; this repository organization and documentation update do not alter that history, establish eligibility or claim a new deployment. The latest full app remains a local prototype.

### Supporting documentation

| Document | Purpose |
|---|---|
| [Requirements](docs/requirements.md) | Scope and functional requirements |
| [Architecture](docs/architecture.md) | Components and runtime boundaries |
| [API design](docs/api-design.md) | Endpoint inventory |
| [Data](docs/data.md) | Dataset provenance and coverage |
| [Deployment](docs/deployment.md) | Running and cloud setup |
| [Testing](docs/testing.md) | Test results, limitations and manual checks |
| [Repository migration](docs/repository-migration.md) | Full file inventory and compatibility |
| [Changelog](CHANGELOG.md) | Actual repository changes |
| [Contributing](CONTRIBUTING.md) | Contributor guidance |
| [Security](SECURITY.md) | Security reporting |
| [License](LICENSE) | Original project code and documentation |

### Credits

- Open-Meteo — forecast and air-quality data.
- GeoNames — geographic location source.
- OpenStreetMap contributors and Leaflet — mapping.
- AWS — IoT, serverless, AI and notification tools.
- Strands Agents, Flask, Pytest and Playwright — implementation and development tooling.
- WeMakeDevs AWS Winter challenge — project context, not an endorsement or award claim.

Original project code/documentation is provided under the included MIT license, subject to contributors' rights. Third-party datasets, maps, SDKs and assets retain their own terms. Review provider terms and attribution before redistributing raw data.

---

<div align="center">

**Made for Bharat · DhoopMeter**

*Know when to wash, before you wash.*

</div>
