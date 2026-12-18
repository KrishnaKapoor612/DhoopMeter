import json
import math
from pathlib import Path
from collections import defaultdict
from functools import lru_cache
from datetime import datetime
from zoneinfo import ZoneInfo

BASE = Path(__file__).resolve().parents[2]

DATASET = BASE / "datasets/india_weather_500.json"

FABRICS = {
    "daily": 2.0,
    "sweater": 4.0,
    "razai": 6.5
}


@lru_cache(maxsize=1)
def load_dataset():

    records = json.loads(
        DATASET.read_text(encoding="utf-8")
    )

    grouped = defaultdict(list)

    for row in records:
        grouped[str(row["location_id"])].append(row)

    for rows in grouped.values():
        rows.sort(key=lambda r: r["forecast_time"])

    return dict(grouped)


def get_locations():

    result = []

    for location_id, rows in load_dataset().items():

        r = rows[0]

        result.append({
            "id": location_id,
            "name": r["city"],
            "latitude": r["latitude"],
            "longitude": r["longitude"]
        })

    return sorted(result, key=lambda r: r["name"])


def evaluate_hour(r):

    temp = r.get("temperature_c")
    humidity = r.get("humidity")
    lux = r.get("estimated_lux")
    wind = r.get("wind_ms")
    pm25 = r.get("pm25")
    rain = r.get("rain_probability")

    if any(v is None for v in
           [temp, humidity, lux, wind, rain]):

        return {
            "score": None,
            "eidx": None,
            "status": "UNKNOWN"
        }

    es = 0.6108 * math.exp(
        17.27 * temp / (temp + 237.3)
    )

    vpd = max(0, es * (1 - humidity / 100))

    eidx = (
        0.4 * min(max(lux, 0) / 80000, 1)
        + 0.4 * min(vpd / 1.5, 1)
        + 0.2 * min(max(wind, 0) / 5, 1)
    )

    if (
        humidity > 80
        or rain >= 30
        or lux <= 0
        or eidx < 0.15
        or (pm25 is not None and pm25 >= 200)
    ):
        status = "SKIP"
        score = 0

    elif pm25 is None:

        status = "UNKNOWN"
        score = None

    else:

        status = "GO" if eidx >= 0.60 else "WAIT"
        score = round(eidx * 100)

    return {
        "score": score,
        "eidx": round(eidx, 4),
        "status": status
    }


def get_planner(location_id, fabric="daily"):

    rows = load_dataset().get(str(location_id))

    if not rows:
        raise ValueError("Unknown location")

    base_hours = FABRICS.get(fabric, 2.0)

    days = defaultdict(list)

    for r in rows:

        hour = dict(r)
        hour.update(evaluate_hour(r))

        days[r["forecast_time"][:10]].append(hour)

    result = []

    now = datetime.now(
        ZoneInfo("Asia/Kolkata")
    ).replace(tzinfo=None)

    for date, hours in sorted(days.items()):

        candidates = []

        for i, start in enumerate(hours):

            start_time = datetime.fromisoformat(
                start["forecast_time"]
            )

            if start_time < now:
                continue

            progress = 0.0

            for h in hours[i:]:

                if h["status"] in ("SKIP", "UNKNOWN"):
                    break

                rate = h["eidx"]

                if rate is None or rate <= 0:
                    break

                previous = progress
                progress += rate

                if progress >= base_hours:

                    fraction = (
                        base_hours - previous
                    ) / rate

                    duration = (
                        datetime.fromisoformat(
                            h["forecast_time"]
                        ) - start_time
                    ).total_seconds() / 3600 + fraction

                    candidates.append({
                        "start": start["forecast_time"],
                        "duration_hours": round(duration, 2),
                        "score": start["score"]
                    })

                    break

        best = min(
            candidates,
            key=lambda c: c["duration_hours"],
            default=None
        )

        future = [
            h for h in hours
            if datetime.fromisoformat(
                h["forecast_time"]
            ) >= now
        ]

        if best:
            verdict = "GO"
        elif not future:
            verdict = "PAST"
        elif any(h["status"] == "UNKNOWN" for h in future):
            verdict = "UNKNOWN"
        elif any(h["status"] in ("GO", "WAIT") for h in future):
            verdict = "WAIT"
        else:
            verdict = "SKIP"

        result.append({
            "date": date,
            "verdict": verdict,
            "best_window": best,
            "hourly": hours
        })

    return {
        "location": rows[0]["city"],
        "fabric": fabric,
        "source": "Open-Meteo",
        "collected_at": rows[0]["collected_at"],
        "days": result
    }


def get_insights():

    cities = []
    record_count = 0
    status_counts = defaultdict(int)

    for location_id, rows in load_dataset().items():

        record_count += len(rows)

        temperatures = [
            r["temperature_c"] for r in rows
            if r.get("temperature_c") is not None
        ]

        sunlight = [
            r["estimated_lux"] for r in rows
            if r.get("estimated_lux") is not None
        ]

        humidity = [
            r["humidity"] for r in rows
            if r.get("humidity") is not None
        ]

        scores = []

        for r in rows:

            result = evaluate_hour(r)
            status_counts[result["status"]] += 1

            if result["score"] is not None:
                scores.append(result["score"])

        cities.append({
            "city": rows[0]["city"],
            "location_id": location_id,

            "avg_temp": round(
                sum(temperatures) / len(temperatures), 1
            ) if temperatures else None,

            "avg_humidity": round(
                sum(humidity) / len(humidity), 1
            ) if humidity else None,

            "peak_lux": max(sunlight)
                if sunlight else None,

            "avg_score": round(
                sum(scores) / len(scores), 1
            ) if scores else None
        })

    cities.sort(
        key=lambda c: (
            c["avg_score"]
            if c["avg_score"] is not None else -1
        ),
        reverse=True
    )

    return {
        "locations": len(cities),
        "record_count": record_count,
        "status_counts": dict(status_counts),
        "top_cities": cities[:10],
        "all_cities": cities,
        "source": "Open-Meteo forecast snapshot"
    }


if __name__ == "__main__":

    locations = get_locations()

    print("Locations loaded:", len(locations))

    insights = get_insights()

    print("Total records:", insights["record_count"])
    print("Status distribution:", insights["status_counts"])

    print("Top 5 locations:")
    print(json.dumps(
        insights["top_cities"][:5],
        indent=2
    ))

