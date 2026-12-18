import json
import csv
import time
from pathlib import Path
from datetime import datetime, timezone
from urllib.request import urlopen
from urllib.parse import urlencode

WEATHER_API = "https://api.open-meteo.com/v1/forecast"

AIR_API = (
    "https://air-quality-api.open-meteo.com"
    "/v1/air-quality"
)

BATCH_SIZE = 20

FIELDS = [
    "temperature_2m",
    "relative_humidity_2m",
    "shortwave_radiation",
    "wind_speed_10m",
    "cloud_cover",
    "precipitation_probability",
    "weather_code",
    "visibility"
]

def fetch(url, params):

    for attempt in range(3):

        try:

            with urlopen(
                url + "?" + urlencode(params),
                timeout=90
            ) as response:

                result = json.loads(response.read())

                return result if isinstance(
                    result, list
                ) else [result]

        except Exception as exc:

            if getattr(exc, "code", None) == 429:
                raise RuntimeError(
                    "API rate limit reached. Collection stopped."
                ) from exc

            if attempt == 2:
                raise

            time.sleep(5 * (attempt + 1))


def value(hourly, key, index):

    values = hourly.get(key, [])

    return values[index] if index < len(values) else None


def collect_india(limit=500):

    locations = json.loads(
        (Path(__file__).resolve().parents[2] / "datasets/india_locations.json")
        .read_text(encoding="utf-8")
    )[:limit]

    records = []

    collected_at = datetime.now(
        timezone.utc
    ).isoformat()

    total = len(locations)

    for offset in range(0, total, BATCH_SIZE):

        batch = locations[offset:offset+BATCH_SIZE]

        print(
            f"Collecting {offset+1}-"
            f"{offset+len(batch)} / {total}",
            flush=True
        )

        common = {
            "latitude": ",".join(
                str(c["latitude"]) for c in batch
            ),
            "longitude": ",".join(
                str(c["longitude"]) for c in batch
            ),
            "timezone": "Asia/Kolkata",
            "forecast_days": 7
        }

        weather = fetch(
            WEATHER_API,
            {
                **common,
                "hourly": ",".join(FIELDS),
                "wind_speed_unit": "ms"
            }
        )

        assert len(weather) == len(batch)

        air_common = dict(common)
        air_common["forecast_days"] = 5

        air = fetch(
            AIR_API,
            {
                **air_common,
                "hourly": "pm2_5"
            }
        )

        assert len(air) == len(batch)

        for city, w, a in zip(batch, weather, air):

            hourly = w["hourly"]
            aq = a.get("hourly", {})

            pollution = dict(zip(
                aq.get("time", []),
                aq.get("pm2_5", [])
            ))

            for i, timestamp in enumerate(
                hourly["time"]
            ):

                solar = value(
                    hourly,
                    "shortwave_radiation",
                    i
                )

                records.append({

                    "location_id": city["id"],
                    "city": city["name"],
                    "country": "India",

                    "latitude": city["latitude"],
                    "longitude": city["longitude"],

                    "forecast_time": timestamp,
                    "collected_at": collected_at,

                    "temperature_c": value(
                        hourly, "temperature_2m", i
                    ),

                    "humidity": value(
                        hourly, "relative_humidity_2m", i
                    ),

                    "solar_radiation_wm2": solar,

                    "estimated_lux": (
                        round(max(0, solar) * 100, 2)
                        if solar is not None
                        else None
                    ),

                    "wind_ms": value(
                        hourly, "wind_speed_10m", i
                    ),

                    "cloud_cover": value(
                        hourly, "cloud_cover", i
                    ),

                    "rain_probability": value(
                        hourly,
                        "precipitation_probability", i
                    ),

                    "weather_code": value(
                        hourly, "weather_code", i
                    ),

                    "visibility_m": value(
                        hourly, "visibility", i
                    ),

                    "pm25": pollution.get(timestamp),

                    "source": "Open-Meteo",

                    "data_type": "regional_forecast"
                })

        time.sleep(10)

    return records


if __name__ == "__main__":

    import sys

    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 500

    assert 1 <= limit <= 500

    records = collect_india(limit)

    folder = (Path(__file__).resolve().parents[2] / "datasets")
    folder.mkdir(exist_ok=True)

    json_path = folder / f"india_weather_{limit}.json"
    csv_path = folder / f"india_weather_{limit}.csv"

    json_path.write_text(
        json.dumps(records),
        encoding="utf-8"
    )

    with csv_path.open(
        "w", newline="", encoding="utf-8"
    ) as file:

        writer = csv.DictWriter(
            file,
            fieldnames=list(records[0].keys())
        )

        writer.writeheader()
        writer.writerows(records)

    print("\nCOLLECTION COMPLETE")

    print("Locations:", len(set(
        r["location_id"] for r in records
    )))

    print("Weather records:", len(records))
    print("JSON:", json_path)
    print("CSV:", csv_path)

    print(
        "JSON size:",
        round(json_path.stat().st_size / 1000000, 2),
        "MB"
    )

