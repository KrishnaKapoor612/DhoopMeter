import json
import csv
from pathlib import Path
from datetime import datetime, timezone
from urllib.request import urlopen
from urllib.parse import urlencode

WEATHER_API = "https://api.open-meteo.com/v1/forecast"
AIR_API = "https://air-quality-api.open-meteo.com/v1/air-quality"

LOCATIONS = {
    "Patiala": (30.3398, 76.3869),
    "Ludhiana": (30.9010, 75.8573),
    "Chandigarh": (30.7333, 76.7794),
    "Amritsar": (31.6340, 74.8723),
    "New Delhi": (28.6139, 77.2090),
    "Ambala": (30.3782, 76.7767),
    "Jalandhar": (31.3260, 75.5762),
    "Karnal": (29.6857, 76.9905)
}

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

def fetch_json(url, params):

    full_url = url + "?" + urlencode(params)

    with urlopen(full_url, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


def collect_weather(location="Patiala"):

    if location not in LOCATIONS:
        raise ValueError("Unsupported location")

    lat, lon = LOCATIONS[location]

    weather = fetch_json(
        WEATHER_API,
        {
            "latitude": lat,
            "longitude": lon,
            "hourly": ",".join(FIELDS),
            "forecast_days": 7,
            "timezone": "Asia/Kolkata",
            "wind_speed_unit": "ms"
        }
    )

    air_error = None

    try:
        air = fetch_json(
            AIR_API,
            {
                "latitude": lat,
                "longitude": lon,
                "hourly": "pm2_5",
                "forecast_days": 7,
                "timezone": "Asia/Kolkata"
            }
        )

        air_hourly = air.get("hourly", {})

        pollution = dict(zip(
            air_hourly.get("time", []),
            air_hourly.get("pm2_5", [])
        ))

    except Exception as exc:

        pollution = {}
        air_error = str(exc)

    hourly = weather["hourly"]

    records = []

    collected_at = datetime.now(
        timezone.utc
    ).isoformat()

    for i, timestamp in enumerate(hourly["time"]):

        radiation = hourly["shortwave_radiation"][i]

        estimated_lux = (
            round(max(0, radiation) * 100, 2)
            if radiation is not None
            else None
        )

        records.append({
            "location": location,
            "latitude": lat,
            "longitude": lon,
            "forecast_time": timestamp,
            "timezone": "Asia/Kolkata",
            "collected_at": collected_at,
            "temperature_c": hourly["temperature_2m"][i],
            "humidity": hourly["relative_humidity_2m"][i],
            "solar_radiation_wm2": radiation,
            "estimated_lux": estimated_lux,
            "wind_ms": hourly["wind_speed_10m"][i],
            "cloud_cover": hourly["cloud_cover"][i],
            "rain_probability": hourly["precipitation_probability"][i],
            "weather_code": hourly["weather_code"][i],
            "visibility_m": hourly["visibility"][i],
            "pm25": pollution.get(timestamp),
            "source": "open_meteo",
            "data_type": "regional_forecast"
        })

    return {
        "location": location,
        "source": "Open-Meteo",
        "collected_at": collected_at,
        "record_count": len(records),
        "air_quality_error": air_error,
        "records": records
    }


def save_dataset(dataset):

    folder = (Path(__file__).resolve().parents[2] / "datasets")
    folder.mkdir(exist_ok=True)

    location = dataset["location"].lower()
    location = location.replace(" ", "_")

    json_path = folder / f"{location}_weather.json"
    csv_path = folder / f"{location}_weather.csv"

    json_path.write_text(
        json.dumps(dataset, indent=2),
        encoding="utf-8"
    )

    records = dataset["records"]

    if records:

        with csv_path.open(
            "w",
            newline="",
            encoding="utf-8"
        ) as file:

            writer = csv.DictWriter(
                file,
                fieldnames=list(records[0].keys())
            )

            writer.writeheader()
            writer.writerows(records)

    return json_path, csv_path


if __name__ == "__main__":

    import sys

    location = (
        " ".join(sys.argv[1:])
        if len(sys.argv) > 1
        else "Patiala"
    )

    dataset = collect_weather(location)

    paths = save_dataset(dataset)

    print("Location:", dataset["location"])
    print("Source:", dataset["source"])
    print("Total records:", dataset["record_count"])
    print("Air quality error:", dataset["air_quality_error"])
    print("Files:", paths)

    print("Sample record:")
    print(json.dumps(dataset["records"][0], indent=2))

