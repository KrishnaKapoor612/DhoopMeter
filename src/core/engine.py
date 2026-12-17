import math
from datetime import datetime,timedelta
BASE={"daily":2,"sweater":4,"razai":6.5}
PRESETS={"sunny":[18,45,60000,55,2],"foggy":[9,88,4000,85,.8],"smoggy":[17,55,48000,220,1.5]}
def preset(name):
 return dict(zip(["temperature","humidity","solar_lux","pm25","wind"],PRESETS[name]),device_id="terrace-01",timestamp="2026-12-18T09:30:00+05:30",sunset="2026-12-18T17:25:00+05:30",source="simulated")
def evaluate(r,fabric="daily"):
 t,h,l,p,w=[float(r.get(k,.8 if k=="wind" else None)) for k in ("temperature","humidity","solar_lux","pm25","wind")]
 if not all(map(math.isfinite,[t,h,l,p,w])) or not (-50<=t<=65 and 0<=h<=100 and min(l,p,w)>=0): raise ValueError("Invalid sensor reading")
 now=datetime.fromisoformat(r["timestamp"]); sunset=datetime.fromisoformat(r["sunset"])
 if now.tzinfo is None or sunset.tzinfo is None: raise ValueError("Timezone required")
 v=.6108*math.exp(17.27*t/(t+237.3))*(1-h/100)
 e=.4*min(l/80000,1)+.4*min(v/1.5,1)+.2*min(w/5,1)
 hours={k:b/max(e,.1) for k,b in BASE.items()}
 available=(sunset-now).total_seconds()/3600-.75
 chosen=fabric; verdict="SKIP"; reason="No load fits before sunset."
 if h>80: reason="Humidity is too high."
 elif p>=200: reason="Severe smog."
 elif e<.15: reason="Too little drying potential."
 elif available<=0: reason="No usable daylight left."
 elif hours[fabric]<=available: verdict="GO"; reason="Good drying conditions for this load."
 else:
  lighter=[k for k in BASE if BASE[k]<BASE[fabric] and hours[k]<=available]
  if lighter: chosen=lighter[-1]; verdict="WAIT"; reason="Choose a lighter load today."
 finish=now+timedelta(hours=hours[chosen]) if verdict!="SKIP" else None
 return dict(verdict=verdict,reason=reason,fabric=fabric,recommended=chosen if finish else None,eidx=round(e,3),vpd_kpa=round(v,3),dry_hours=hours,dry_by=finish.isoformat() if finish else None,margin_hours=1,smog_warning=p>=100,available_hours=max(0,available),reading=r)
