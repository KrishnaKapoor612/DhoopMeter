import os,json,base64
from decimal import Decimal
from datetime import datetime,timedelta
import boto3
from src.core.engine import evaluate
from src.data.forecast import forecast
from urllib.error import URLError
TABLE=os.environ["TABLE"]
DEVICE=os.environ.get("DEVICE","terrace-01")
def table(): return boto3.resource("dynamodb").Table(TABLE)
def latest():
 from boto3.dynamodb.conditions import Key
 rows=table().query(KeyConditionExpression=Key("device_id").eq(DEVICE),ScanIndexForward=False,Limit=1)["Items"]
 if not rows: raise ValueError("No telemetry yet")
 return json.loads(json.dumps(rows[0]["reading"],default=float))
def response(code,obj): return {"statusCode":code,"headers":{"Content-Type":"application/json"},"body":json.dumps(obj,ensure_ascii=False)}
def handler(event,context):
 if "requestContext" not in event:
  r=event
  if r.get("device_id")!=DEVICE: raise ValueError("Unexpected device")
  d=evaluate(r)
  table().put_item(Item={"device_id":DEVICE,"timestamp":r["timestamp"],"reading":json.loads(json.dumps(r),parse_float=Decimal),"verdict":d["verdict"]})
  return d
 try:
  q=event.get("queryStringParameters") or {}

  if event.get("rawPath")=="/api/forecast":
   try:
    return response(200,forecast(q.get("fabric","daily")))
   except (URLError,TimeoutError):
    return response(503,{"error":"Weather service unavailable"})

  r=latest(); d=evaluate(r,q.get("fabric","daily"))
  if event.get("rawPath")=="/api/voice":
   hi=q.get("lang")=="hi"; names={"daily":"रोज़ के कपड़े" if hi else "daily wear","sweater":"स्वेटर" if hi else "sweaters","razai":"रज़ाई" if hi else "razai"}
   text=("अभी कपड़े न धोएँ।" if hi else "Skip washing for now.") if d["verdict"]=="SKIP" else (("आज "+names[d["recommended"]]+" धो सकते हैं।") if hi else ("Wash only " if d["verdict"]=="WAIT" else "Wash ")+names[d["recommended"]]+" today.")
   if d["dry_by"]:
    clock=datetime.fromisoformat(d["dry_by"]).strftime("%I:%M %p")
    text+=(" सूखने का अनुमानित समय " if hi else " Estimated dry by ")+clock
   audio=boto3.client("polly").synthesize_speech(Text=text,OutputFormat="mp3",VoiceId="Aditi",LanguageCode="hi-IN" if hi else "en-IN",Engine="standard")["AudioStream"].read()
   return response(200,{"audio":base64.b64encode(audio).decode()})
  return response(200,d)
 except (ValueError,KeyError,TypeError): return response(400,{"error":"Invalid request or no telemetry"})
