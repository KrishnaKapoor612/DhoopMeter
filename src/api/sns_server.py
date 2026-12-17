import os
import time
import boto3
from src.config import load_local_env
load_local_env()
from flask import Blueprint, jsonify, request
sns_routes = Blueprint("sns_demo", __name__)

last_publish = float("-inf")

@sns_routes.post("/api/sns-test")
def sns_test():
    global last_publish

    if (
        request.remote_addr != "127.0.0.1"
        or request.host not in ("127.0.0.1:8001", "localhost:8001")
        or request.headers.get("CF-Connecting-IP")
        or request.headers.get("Origin") not in (
            "http://127.0.0.1:8001",
            "http://localhost:8001"
        )
    ):
        return jsonify(success=False, error="Local demo only"), 403

    if time.monotonic() - last_publish < 30:
        return jsonify(success=False, error="Cooldown active"), 429

    try:
        arn = os.environ["DHOOP_SNS_TOPIC_ARN"]
        region = arn.split(":")[3]

        sns = boto3.client("sns", region_name=region)

        result = sns.publish(
            TopicArn=arn,
            Subject="DhoopMeter - Laundry Weather Alert",
            Message=(
                "DhoopMeter DEMO ALERT\n\n"
                "Scenario: Simulated adverse weather\n"
                "Recommendation: Bring your clothes indoors.\n\n"
                "This is a test notification delivered through "
                "Amazon Simple Notification Service (SNS).\n\n"
                "DhoopMeter - Your Smart Winter Laundry Companion."
            )
        )

        last_publish = time.monotonic()

        return jsonify(
            success=True,
            message_id=result["MessageId"]
        )

    except Exception as e:
        return jsonify(success=False, error="SNS publish failed"), 500


if __name__ == "__main__":
    from src.api.local_server import app
    app.register_blueprint(sns_routes)
    app.run(host="127.0.0.1", port=8001, debug=False)
