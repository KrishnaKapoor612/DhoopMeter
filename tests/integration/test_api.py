import base64,io,json
from pathlib import Path
from html.parser import HTMLParser
from unittest.mock import Mock
import pytest
from src.api import local_server as s
from src.data import forecast, live_weather
from src.iot import cloud_demo

ORIGIN="http://127.0.0.1:8000"
def post(client,path,data):
    return client.post(path,json=data,base_url=ORIGIN,headers={"Origin":ORIGIN})

def test_html_and_assets(client):
    r=client.get("/")
    assert r.status_code==200
    class Assets(HTMLParser):
        def __init__(self):super().__init__();self.paths=[]
        def handle_starttag(self,tag,attrs):
            a=dict(attrs)
            for k in ("src","href"):
                if a.get(k,"").startswith(("/js/","/css/")):self.paths.append(a[k])
    p=Assets();p.feed(r.get_data(as_text=True))
    assert len(p.paths)>=15
    for url in p.paths:assert client.get(url).status_code==200,url

def test_dataset_routes(client,regional_dataset):
    assert len(client.get("/api/india/locations").json)==2
    assert client.get("/api/india/insights").json["record_count"]==16
    assert client.get("/api/india/planner?location_id=fixture-a").status_code==200
    assert client.get("/api/india/region?lat=30&lon=76").json["nearest"]["id"]=="fixture-a"

@pytest.mark.parametrize("path",["/api/india/region?lat=91&lon=76","/api/india/region?lat=x&lon=76","/api/india/region","/api/india/planner?location_id=unknown"])
def test_invalid_requests(client,regional_dataset,path):
    assert client.get(path).status_code==400

def test_chat_mock(client,monkeypatch):
    agent=Mock(return_value="<thinking>hidden</thinking>Wash daily wear.")
    monkeypatch.setattr(s,"create_agent",lambda:agent)
    r=post(client,"/api/chat",{"message":"Laundry advice","context":{"fabric":"daily"}})
    assert r.json=={"reply":"Wash daily wear."}
    assert "Dashboard context" in agent.call_args.args[0]

def test_chat_validation(client):
    for data in ({},{"message":"x"*501},[1]):
        assert post(client,"/api/chat",data).status_code==400

def test_speech(client,monkeypatch):
    polly=Mock();polly.synthesize_speech.return_value={"AudioStream":io.BytesIO(b"fake mp3")}
    monkeypatch.setattr(s.boto3,"client",lambda *a,**k:polly)
    r=post(client,"/api/speak",{"text":"Namaste","lang":"hi"})
    assert base64.b64decode(r.json["audio"])==b"fake mp3"
    assert polly.synthesize_speech.call_args.kwargs["LanguageCode"]=="hi-IN"

def test_speech_invalid(client):
    assert post(client,"/api/speak",{"text":""}).status_code==400

def test_public_chargeable_routes_blocked(client):
    for path in ("/api/chat","/api/speak","/api/cloud-demo","/api/demo-alert"):
        assert client.post(path,json={},base_url="https://example.test").status_code==403

def test_cloud_demo_mock(client,monkeypatch):
    monkeypatch.setattr(cloud_demo,"publish_scenario",lambda *a:{"verified":True})
    assert post(client,"/api/cloud-demo",{"scenario":"sunny"}).status_code==200
    monkeypatch.setattr(cloud_demo,"publish_scenario",lambda *a:{"verified":False})
    assert post(client,"/api/cloud-demo",{}).status_code==504

def test_state_proxy(client,monkeypatch):
    class Response(io.BytesIO):pass
    monkeypatch.setattr(s,"urlopen",lambda *a,**k:Response(b'{"verdict":"GO"}'))
    assert client.get("/api/state?fabric=daily").json["verdict"]=="GO"

def test_forecast_route(client,monkeypatch):
    monkeypatch.setattr(forecast,"forecast",lambda *a:{"hourly":[],"planner":[]})
    assert client.get("/api/forecast").json["warnings"]==[]

def test_live_weather_route(client,monkeypatch):
    monkeypatch.setattr(live_weather,"live_weather",lambda *a:{"verdict":"GO"})
    assert client.get("/api/live-weather").json["verdict"]=="GO"

def test_demo_alert_dedup(client,monkeypatch):
    monkeypatch.setenv("SNS_TOPIC_ARN","arn:aws:sns:ap-south-1:000000000000:test")
    monkeypatch.setattr(s,"sent_alerts",{})
    monkeypatch.setattr(s,"last_alert_time",0)
    mock=Mock();mock.publish.return_value={"MessageId":"mock-id"}
    monkeypatch.setattr(s.boto3,"client",lambda *a,**k:mock)
    body={"scenario":"foggy","session_id":"123"}
    assert post(client,"/api/demo-alert",body).json["status"]=="sent"
    assert post(client,"/api/demo-alert",body).json["status"]=="already_sent"
    assert post(client,"/api/demo-alert",{"scenario":"smoggy","session_id":"456"}).status_code==429
    mock.publish.assert_called_once()
