import importlib,json,io
from unittest.mock import Mock
from src.core.engine import preset
from src.services import alerts
from src.iot import cloud_demo

def test_ingestion_and_read(monkeypatch):
    monkeypatch.setenv("TABLE","test-table")
    b=importlib.import_module("src.api.backend")
    db=Mock()
    reading=preset("sunny")
    db.query.return_value={"Items":[{"reading":reading}]}
    monkeypatch.setattr(b,"table",lambda:db)
    assert b.handler(reading,None)["verdict"]=="GO"
    assert db.put_item.call_args.kwargs["Item"]["device_id"]=="terrace-01"
    event={"requestContext":{},"rawPath":"/api/state","queryStringParameters":{"fabric":"razai"}}
    assert json.loads(b.handler(event,None)["body"])["verdict"]=="WAIT"

def test_scheduled_alert_handler(monkeypatch):
    monkeypatch.setenv("SNS_TOPIC_ARN","arn:aws:sns:ap-south-1:000000000000:test")
    monkeypatch.setattr(alerts,"forecast",lambda *_:{"planner":[{"verdict":"SKIP"}]})
    fake=Mock();fake.publish.return_value={"MessageId":"id"}
    monkeypatch.setattr(alerts.boto3,"client",lambda *a,**k:fake)
    assert alerts.handler({},None)=={"message_id":"id"}
    assert "No suitable" in fake.publish.call_args.kwargs["Message"]

def test_cloud_publish_and_verify(monkeypatch):
    monkeypatch.setattr(cloud_demo,"API","https://example.test")
    monkeypatch.setattr(cloud_demo,"ENDPOINT","https://example.test")
    mock=Mock()
    monkeypatch.setattr(cloud_demo.boto3,"client",lambda *a,**k:mock)
    def read(*a,**k):
        payload=json.loads(mock.publish.call_args.kwargs["payload"])
        return io.BytesIO(json.dumps({"reading":payload}).encode())
    monkeypatch.setattr(cloud_demo,"urlopen",read)
    result=cloud_demo.publish_scenario("sunny","daily")
    assert result["verified"] is True
    assert mock.publish.call_args.kwargs["topic"]=="dhoop/terrace-01/telemetry"
    mock.update_thing_shadow.assert_called_once()

def test_manual_sns(monkeypatch):
    from src.api import sns_server as s
    monkeypatch.setenv("DHOOP_SNS_TOPIC_ARN","arn:aws:sns:ap-south-1:000000000000:test")
    monkeypatch.setattr(s,"last_publish",float("-inf"))
    mock=Mock();mock.publish.return_value={"MessageId":"mock-sns"}
    monkeypatch.setattr(s.boto3,"client",lambda *a,**k:mock)
    from flask import Flask
    app=Flask(__name__)
    app.register_blueprint(s.sns_routes)
    c=app.test_client()
    assert c.post("/api/sns-test").status_code==403
    url="http://127.0.0.1:8001"
    headers={"Origin":url}
    assert c.post("/api/sns-test",base_url=url,headers=headers).json["success"]
    assert c.post("/api/sns-test",base_url=url,headers=headers).status_code==429
    mock.publish.assert_called_once()
