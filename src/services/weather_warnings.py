from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Asia/Kolkata")

def detect_warnings(result):
    now = datetime.now(TZ)
    cutoff = now + timedelta(hours=6)
    warnings = {}

    for row in result["hourly"]:

        dt = datetime.fromisoformat(row["time"])

        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=TZ)

        if not now <= dt <= cutoff:
            continue

        rain = row.get("rain_probability")
        humidity = row.get("humidity")
        pm25 = row.get("pm25")

        time = dt.strftime("%I:%M %p")

        def add_warning(kind, level, message):
            if kind not in warnings:
                warnings[kind] = {
                    "type": kind,
                    "severity": level,
                    "time": time,
                    "message": message
                }

        if rain is not None and rain >= 50:
            add_warning(
                "rain", "high",
                f"Rain risk of {rain}% around {time}. "
                "Check outdoor laundry."
            )

        if humidity is not None and humidity > 80:
            add_warning(
                "humidity", "medium",
                f"Humidity may reach {humidity}% around "
                f"{time}. Drying could slow down."
            )

        if pm25 is not None and pm25 >= 200:
            add_warning(
                "severe_smog", "high",
                f"High particle pollution expected around "
                f"{time}. Consider bringing clothes inside."
            )

        elif pm25 is not None and pm25 >= 100:
            add_warning(
                "smog", "medium",
                f"Elevated particle pollution expected "
                f"around {time}."
            )

        if pm25 is None:
            add_warning(
                "missing_data", "info",
                "Air quality forecast is incomplete."
            )

    return list(warnings.values())
