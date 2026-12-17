import json
import os
from src.config import load_local_env
load_local_env()
import boto3
import time

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from urllib.request import urlopen

REGION = "ap-south-1"
DEVICE = os.getenv("DHOOP_DEVICE_ID", "terrace-01")

API = os.getenv("DHOOP_API_URL", "").rstrip("/")

ENDPOINT = os.getenv("DHOOP_IOT_ENDPOINT", "")

PRESETS = {
    "sunny": [18, 45, 60000, 55, 2],
    "foggy": [9, 88, 4000, 85, 0.8],
    "smoggy": [17, 55, 48000, 220, 1.5]
}

def publish_scenario(scenario, fabric):

    if scenario not in PRESETS:
        raise ValueError("Invalid scenario")

    if fabric not in ["daily", "sweater", "razai"]:
        raise ValueError("Invalid fabric")

    if not API or not ENDPOINT:
        raise ValueError("Configure DHOOP_API_URL and DHOOP_IOT_ENDPOINT")

    t, h, lux, pm, wind = PRESETS[scenario]

    tz = ZoneInfo("Asia/Kolkata")

    now = datetime.now(tz)

    demo_time = (now + timedelta(days=1)).replace(
        hour=9, minute=30, second=0, microsecond=0
    )

    sunset = demo_time.replace(hour=17, minute=25)

    timestamp = demo_time.isoformat()

    reading = {
        "device_id": DEVICE,
        "temperature": t,
        "humidity": h,
        "solar_lux": lux,
        "pm25": pm,
        "wind": wind,
        "source": "simulated",
        "scenario": scenario,
        "timestamp": timestamp,
        "sunset": sunset.isoformat(),
        "published_at": now.isoformat(),
        "simulation_id": str(time.time_ns())
    }

    iot = boto3.client(
        "iot-data",
        region_name=REGION,
        endpoint_url=ENDPOINT
    )

    iot.publish(
        topic=f"dhoop/{DEVICE}/telemetry",
        qos=1,
        payload=json.dumps(reading).encode()
    )

    iot.update_thing_shadow(
        thingName=DEVICE,
        payload=json.dumps({
            "state": {"reported": reading}
        }).encode()
    )

    for attempt in range(12):

        try:
            with urlopen(
                API + "/api/state?fabric=" + fabric,
                timeout=5
            ) as response:

                result = json.loads(response.read())

            if result["reading"].get("simulation_id") == reading["simulation_id"]:

                return {
                    "verified": True,
                    "scenario": scenario,
                    "reading": reading,
                    "result": result
                }

        except Exception:
            pass

        time.sleep(1)

    return {
        "verified": False,
        "reading": reading,
        "error": "Published, but cloud processing not yet verified"
    }

if __name__ == "__main__":
    print(json.dumps(
        publish_scenario("sunny", "daily"),
        indent=2
    ))
