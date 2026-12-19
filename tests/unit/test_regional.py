from datetime import datetime
import pytest
from src.data import india_analytics as a, regional_weather as r
from src.data.forecast import resolve_location, drying_index
from src.services.weather_warnings import detect_warnings

class Frozen(datetime):
    @classmethod
    def now(cls,tz=None):
        return cls(2035,1,1,8,tzinfo=tz)

@pytest.fixture(autouse=True)
def freeze(monkeypatch):
    monkeypatch.setattr(a,"datetime",Frozen)
    monkeypatch.setattr(r,"datetime",Frozen)

@pytest.mark.parametrize("key,value,status",[("humidity",81,"SKIP"),
    ("rain_probability",30,"SKIP"),("estimated_lux",0,"SKIP"),
    ("pm25",200,"SKIP"),("pm25",None,"UNKNOWN"),("temperature_c",None,"UNKNOWN"),
    ("estimated_lux",20000,"WAIT")])
def test_hour_thresholds(sample_rows,key,value,status):
    row=sample_rows[0].copy(); row[key]=value
    assert a.evaluate_hour(row)["status"]==status

def test_hour_go(sample_rows):
    assert a.evaluate_hour(sample_rows[0])["status"]=="GO"

def test_planner(regional_dataset):
    d=a.get_planner("fixture-a","daily")
    assert d["days"][0]["verdict"]=="GO"
    assert d["days"][0]["best_window"]["duration_hours"]==pytest.approx(2.93,abs=.02)
    assert a.get_planner("fixture-b")["days"][0]["verdict"]=="UNKNOWN"

def test_unknown_region(regional_dataset):
    with pytest.raises(ValueError): a.get_planner("missing")

def test_nearest(regional_dataset):
    assert r.nearest_location(30,76)["id"]=="fixture-a"
    assert r.nearest_location(31,77)["distance_km"]==0

@pytest.mark.parametrize("lat,lon",[(91,0),(0,181),(float("nan"),0)])
def test_bad_coordinates(lat,lon):
    with pytest.raises(ValueError): r.nearest_location(lat,lon)

def test_aggregate(regional_dataset):
    d=a.get_insights()
    assert d["record_count"]==16 and d["locations"]==2
    assert d["status_counts"]=={"GO":8,"UNKNOWN":8}

def test_dashboard(regional_dataset):
    d=r.location_dashboard(31,77)
    assert d["nearest"]["id"]=="fixture-b"
    assert d["insights"]["avg_pm25"] is None
    assert any("incomplete" in x["title"] for x in d["warnings"])

def test_expired_snapshot(sample_rows,monkeypatch):
    class Later(Frozen):
        @classmethod
        def now(cls,tz=None): return cls(2036,1,1,tzinfo=tz)
    monkeypatch.setattr(r,"datetime",Later)
    assert "expired" in r.weather_warnings(sample_rows)[0]["title"]

def test_coordinate_parsing():
    assert resolve_location("Patiala")==pytest.approx((30.3398,76.3869))
    assert resolve_location("30,76")==pytest.approx((30,76))
    with pytest.raises(ValueError): resolve_location("bad")

def test_radiation_conversion():
    assert drying_index(18,45,600,2)==pytest.approx(.683,abs=.001)

def test_six_hour_warning(monkeypatch):
    from src.services import weather_warnings as w
    monkeypatch.setattr(w,"datetime",Frozen)
    result=detect_warnings({"hourly":[{"time":"2035-01-01T09:00","rain_probability":55,"humidity":88,"pm25":220}]})
    assert {x["type"] for x in result}=={"rain","humidity","severe_smog"}
