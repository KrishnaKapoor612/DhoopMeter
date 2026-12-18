import math
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from src.data.india_analytics import (
    load_dataset,
    get_locations,
    get_planner,
    evaluate_hour
)

def distance_km(lat1, lon1, lat2, lon2):

    p1, p2 = map(math.radians, [lat1, lat2])

    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)

    a = (
        math.sin(dp / 2) ** 2
        + math.cos(p1) * math.cos(p2)
        * math.sin(dl / 2) ** 2
    )

    return 6371 * 2 * math.asin(
        math.sqrt(min(1, max(0, a)))
    )


def nearest_location(lat, lon):

    if not (
        math.isfinite(lat)
        and math.isfinite(lon)
        and -90 <= lat <= 90
        and -180 <= lon <= 180
    ):
        raise ValueError("Invalid coordinates")

    locations = get_locations()

    nearest = min(
        locations,
        key=lambda c: distance_km(
            lat, lon,
            c["latitude"], c["longitude"]
        )
    )

    result = dict(nearest)

    result["distance_km"] = round(
        distance_km(
            lat, lon,
            nearest["latitude"],
            nearest["longitude"]
        ), 2
    )

    return result


def weather_warnings(rows):

    now = datetime.now(
        ZoneInfo("Asia/Kolkata")
    ).replace(tzinfo=None)

    end = now + timedelta(hours=24)

    upcoming = [
        r for r in rows
        if now <= datetime.fromisoformat(
            r["forecast_time"]
        ) <= end
    ]

    warnings = []

    rules = [
        (
            "Rain risk",
            "rain_probability", 50, "%"
        ),
        (
            "High humidity",
            "humidity", 80, "%"
        ),
        (
            "High air pollution",
            "pm25", 100, "ug/m3"
        ),
        (
            "Strong winds",
            "wind_ms", 8, "m/s"
        )
    ]

    for title, field, threshold, unit in rules:

        affected = [
            r for r in upcoming
            if r.get(field) is not None
            and r[field] >= threshold
        ]

        if affected:

            warnings.append({
                "title": title,
                "time": affected[0]["forecast_time"],
                "peak": round(
                    max(r[field] for r in affected), 1
                ),
                "unit": unit
            })

    if not upcoming:

        warnings.append({
            "title": "Forecast snapshot unavailable or expired",
            "time": "",
            "peak": None,
            "unit": ""
        })

    elif any(r.get("pm25") is None for r in upcoming):

        warnings.append({
            "title": "Air quality data incomplete",
            "time": "",
            "peak": None,
            "unit": ""
        })

    return warnings


def regional_insights(rows):

    def average(key):

        values = [
            r[key] for r in rows
            if r.get(key) is not None
        ]

        return round(
            sum(values) / len(values), 1
        ) if values else None

    counts = {
        "GO": 0,
        "WAIT": 0,
        "SKIP": 0,
        "UNKNOWN": 0
    }

    daily = {}

    for r in rows:

        result = evaluate_hour(r)

        counts[result["status"]] += 1

        date = r["forecast_time"][:10]

        if date not in daily:

            daily[date] = {
                "date": date,
                "peak_lux": None,
                "temperature": [],
                "humidity": [],
                "go_hours": 0
            }

        d = daily[date]

        lux = r.get("estimated_lux")

        if lux is not None:
            d["peak_lux"] = max(
                d["peak_lux"] or 0, lux
            )

        if r.get("temperature_c") is not None:
            d["temperature"].append(
                r["temperature_c"]
            )

        if r.get("humidity") is not None:
            d["humidity"].append(r["humidity"])

        if result["status"] == "GO":
            d["go_hours"] += 1

    result = []

    for d in sorted(
        daily.values(),
        key=lambda r: r["date"]
    ):

        t = d.pop("temperature")
        h = d.pop("humidity")

        d["avg_temp"] = round(
            sum(t) / len(t), 1
        ) if t else None

        d["avg_humidity"] = round(
            sum(h) / len(h), 1
        ) if h else None

        result.append(d)

    return {
        "record_count": len(rows),
        "avg_temp": average("temperature_c"),
        "avg_humidity": average("humidity"),
        "avg_lux": average("estimated_lux"),
        "avg_pm25": average("pm25"),
        "status_counts": counts,
        "daily": result
    }


def location_dashboard(lat, lon, fabric="daily"):

    if fabric not in ("daily", "sweater", "razai"):
        raise ValueError("Invalid fabric")

    nearest = nearest_location(lat, lon)

    rows = load_dataset()[str(nearest["id"])]

    return {
        "nearest": nearest,
        "planner": get_planner(
            nearest["id"], fabric
        ),
        "warnings": weather_warnings(rows),
        "insights": regional_insights(rows),
        "source": "Open-Meteo forecast snapshot"
    }

