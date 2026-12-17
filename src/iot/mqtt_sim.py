import argparse,time,json
from awscrt import mqtt
from awsiot import mqtt_connection_builder
from src.core.engine import preset
def main():
    p=argparse.ArgumentParser()
    for k in ["endpoint","cert","key","ca"]: p.add_argument("--"+k,required=True)
    p.add_argument("--scenario",choices=["sunny","foggy","smoggy"],default="sunny");p.add_argument("--once",action="store_true");a=p.parse_args()
    c=mqtt_connection_builder.mtls_from_path(endpoint=a.endpoint,cert_filepath=a.cert,pri_key_filepath=a.key,ca_filepath=a.ca,client_id="terrace-01",clean_session=True,keep_alive_secs=30)
    c.connect().result()
    try:
     while True:
      r=preset(a.scenario)
      for topic,payload in [("dhoop/terrace-01/telemetry",r),("$aws/things/terrace-01/shadow/update",{"state":{"reported":r}})]:
       c.publish(topic=topic,payload=json.dumps(payload),qos=mqtt.QoS.AT_LEAST_ONCE)[0].result()
      print("Published",a.scenario,flush=True)
      if a.once: break
      time.sleep(60)
    finally: c.disconnect().result()


if __name__ == "__main__":
    main()
