from datetime import datetime

from src.data.forecast import fetch, resolve_location, TZ
from src.core.engine import evaluate


def live_weather(fabric="daily", location="Patiala"):

    lat, lon = resolve_location(location)

    weather = fetch(
        "https://api.open-meteo.com/v1/forecast",
        {
            "latitude": lat,
            "longitude": lon,
            "current": (
                "temperature_2m,relative_humidity_2m,"
                "wind_speed_10m,precipitation,"
                "shortwave_radiation"
            ),
            "daily": "sunrise,sunset",
            "timezone": "Asia/Kolkata",
            "wind_speed_unit": "ms",
            "forecast_days": 1
        }
    )

    air = fetch(
        "https://air-quality-api.open-meteo.com/v1/air-quality",
        {
            "latitude": lat,
            "longitude": lon,
            "current": "pm2_5",
            "timezone": "Asia/Kolkata"
        }
    )

    current = weather["current"]
    pm25 = air["current"].get("pm2_5")

    reading = {
        "temperature": current["temperature_2m"],
        "humidity": current["relative_humidity_2m"],
        "solar_lux": round(
            current["shortwave_radiation"] * 100
        ),
        "wind": current["wind_speed_10m"],
        "pm25": pm25,
        "precipitation": current["precipitation"],
        "timestamp": datetime.fromisoformat(
            current["time"]
        ).replace(tzinfo=TZ).isoformat(),
        "sunset": datetime.fromisoformat(
            weather["daily"]["sunset"][0]
        ).replace(tzinfo=TZ).isoformat(),
        "source": "regional_weather",
        "location": location
    }

    if any(value is None for value in reading.values()):
        raise ValueError("Regional weather data incomplete")

    result = evaluate(reading, fabric)

    if reading["precipitation"] > 0:
        result["verdict"] = "SKIP"
        result["reason"] = "Regional precipitation detected."
        result["recommended"] = None
        result["dry_by"] = None

    result["location"] = location
    result["experimental"] = True

    return result
