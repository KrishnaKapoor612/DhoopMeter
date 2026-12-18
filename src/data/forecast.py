import json
import math
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from urllib.request import urlopen
from urllib.parse import urlencode

from src.core.engine import BASE

TZ = ZoneInfo("Asia/Kolkata")

LOCATIONS = {
    "Patiala": (30.3398, 76.3869),
    "Chandigarh": (30.7333, 76.7794),
    "Ludhiana": (30.9010, 75.8573),
    "Amritsar": (31.6340, 74.8723),
    "New Delhi": (28.6139, 77.2090),
    "Ambala": (30.3782, 76.7767),
    "Jalandhar": (31.3260, 75.5762),
    "Karnal": (29.6857, 76.9905)
}

LAT, LON = LOCATIONS["Patiala"]


def fetch(url, params):
    with urlopen(url + "?" + urlencode(params), timeout=10) as r:
        return json.load(r)

def get_weather(lat=LAT, lon=LON):
    return fetch("https://api.open-meteo.com/v1/forecast", {
        "latitude": lat,
        "longitude": lon,
        "hourly": (
            "temperature_2m,relative_humidity_2m,"
            "wind_speed_10m,shortwave_radiation,"
            "precipitation_probability"
        ),
        "daily": "sunrise,sunset",
        "timezone": "Asia/Kolkata",
        "wind_speed_unit": "ms",
        "forecast_days": 7
    })

def get_air_quality(lat=LAT, lon=LON):
    return fetch(
        "https://air-quality-api.open-meteo.com/v1/air-quality",
        {
            "latitude": lat,
            "longitude": lon,
            "hourly": "pm2_5",
            "timezone": "Asia/Kolkata"
        }
    )

def parse_time(value):
    return datetime.fromisoformat(value).replace(tzinfo=TZ)

def drying_index(t, h, radiation, wind):
    # Approximate conversion from W/m2 to lux
    lux = max(0, radiation * 100)

    vpd = 0.6108 * math.exp(
        17.27 * t / (t + 237.3)
    ) * (1 - h / 100)

    return (
        0.4 * min(lux / 80000, 1)
        + 0.4 * min(vpd / 1.5, 1)
        + 0.2 * min(wind / 5, 1)
    )

def build_forecast(weather, air, fabric="daily", location="Patiala"):
    if fabric not in BASE:
        raise ValueError("Invalid fabric")

    now = datetime.now(TZ)
    h = weather["hourly"]
    daily = weather["daily"]

    pollution = dict(zip(
        air["hourly"]["time"],
        air["hourly"]["pm2_5"]
    ))

    hours = []

    for i, ts in enumerate(h["time"]):
        t = h["temperature_2m"][i]
        rh = h["relative_humidity_2m"][i]
        wind = h["wind_speed_10m"][i]
        sun = (
            h["shortwave_radiation"][i + 1]
            if i + 1 < len(h["time"])
            else None
        )
        rain = h["precipitation_probability"][i]
        pm = pollution.get(ts)

        complete = None not in (t, rh, wind, sun, rain)
        score = drying_index(t, rh, sun, wind) if complete else 0

        suitable = (
            complete
            and rh <= 80
            and rain < 30
            and pm is not None
            and pm < 200
            and score >= 0.15
        )

        hours.append({
            "time": ts,
            "temperature": t,
            "humidity": rh,
            "wind": wind,
            "solar_radiation": sun,
            "rain_probability": rain,
            "pm25": pm,
            "eidx": round(score, 3),
            "suitable": suitable
        })

    planner = []

    for i, day in enumerate(daily["time"]):
        sunrise = parse_time(daily["sunrise"][i])
        cutoff = parse_time(daily["sunset"][i]) - timedelta(minutes=45)

        rows = [
            r for r in hours
            if r["time"].startswith(day)
        ]

        windows = []

        for j, start in enumerate(rows):
            start_time = parse_time(start["time"])

            if start_time < max(now, sunrise):
                continue

            progress = 0.0

            for r in rows[j:]:
                dt = parse_time(r["time"])

                if dt >= cutoff or not r["suitable"]:
                    break

                usable = min(
                    1.0,
                    (cutoff - dt).total_seconds() / 3600
                )

                rate = r["eidx"]

                if progress + rate * usable >= BASE[fabric]:
                    finish = dt + timedelta(
                        hours=(BASE[fabric] - progress) / rate
                    )

                    windows.append({
                        "start": start_time.isoformat(),
                        "dry_by": finish.isoformat(),
                        "duration_hours": round(
                            (finish - start_time).total_seconds()
                            / 3600, 2
                        )
                    })
                    break

                progress += rate * usable

        future_rows = [
            r for r in rows
            if max(now, sunrise) <= parse_time(r["time"]) < cutoff
        ]

        missing_pm = any(
            r["pm25"] is None for r in future_rows
        )

        best = min(
            windows,
            key=lambda w: w["duration_hours"]
        ) if windows else None

        planner.append({
            "date": day,
            "verdict": (
                "GO" if best else
                "UNKNOWN" if missing_pm else "SKIP"
            ),
            "best_window": best,
            "available_windows": len(windows),
            "pm25_data_missing": missing_pm
        })

    return {
        "location": location,
        "source": "Open-Meteo forecast",
        "fabric": fabric,
        "generated_at": now.isoformat(),
        "planner": planner,
        "hourly": [
            r for r in hours
            if parse_time(r["time"]) >= now
        ],
        "experimental": True
    }


def forecast(fabric="daily", location="Patiala"):
    lat, lon = resolve_location(location)

    return build_forecast(
        get_weather(lat, lon),
        get_air_quality(lat, lon),
        fabric,
        location
    )


def resolve_location(location):
    if location in LOCATIONS:
        return LOCATIONS[location]

    try:
        lat, lon = map(float, location.split(","))

        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            raise ValueError()

        return lat, lon

    except (ValueError, TypeError):
        raise ValueError("Invalid location")
