import os
import boto3
from src.data.forecast import forecast
from datetime import datetime
from zoneinfo import ZoneInfo

REGION = "ap-south-1"

def check_weather():
    result = forecast("daily")
    today = result["planner"][0]

    if today["verdict"] == "GO":
        window = today["best_window"]

        start = datetime.fromisoformat(
            window["start"]
        ).strftime("%I:%M %p")

        end = datetime.fromisoformat(
            window["dry_by"]
        ).strftime("%I:%M %p")

        message = (
            "Namaste! A suitable laundry window "
            f"is forecast from {start}, with "
            f"estimated drying by {end}."
        )

    elif today["verdict"] == "SKIP":
        message = (
            "DhoopMeter: No suitable drying "
            "window found for today."
        )

    else:
        message = (
            "DhoopMeter: Forecast data is incomplete. "
            "Please check again later."
        )

    return message

def send_alert():
    message = check_weather()

    sns = boto3.client("sns", region_name=REGION)

    result = sns.publish(
        TopicArn=os.environ["SNS_TOPIC_ARN"],
        Subject="DhoopMeter - Daily Laundry Forecast",
        Message=message
    )

    return result["MessageId"]

def handler(event, context):
    return {"message_id": send_alert()}

if __name__ == "__main__":
    print(check_weather())
