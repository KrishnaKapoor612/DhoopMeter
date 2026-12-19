from datetime import datetime,timedelta
from src.data import forecast as f
import pytest

class Frozen(datetime):
    @classmethod
    def now(cls,tz=None): return cls(2035,1,1,8,tzinfo=tz)

@pytest.fixture
def model_inputs(monkeypatch):
    monkeypatch.setattr(f,"datetime",Frozen)
    times=[(datetime(2035,1,1,8)+timedelta(hours=i)).isoformat(timespec="minutes") for i in range(10)]
    weather={"hourly":{"time":times,"temperature_2m":[18]*10,
        "relative_humidity_2m":[45]*10,"wind_speed_10m":[2]*10,
        "shortwave_radiation":[600]*10,"precipitation_probability":[0]*10},
        "daily":{"time":["2035-01-01"],"sunrise":["2035-01-01T08:00"],"sunset":["2035-01-01T17:00"]}}
    air={"hourly":{"time":times,"pm2_5":[55]*10}}
    return weather,air

def test_forecast_good_window(model_inputs):
    result=f.build_forecast(*model_inputs)
    assert result["planner"][0]["verdict"]=="GO"
    assert result["planner"][0]["best_window"]["duration_hours"]==pytest.approx(2.93,abs=.02)

def test_forecast_missing_pm(model_inputs):
    weather,air=model_inputs
    air["hourly"]["pm2_5"]=[None]*10
    assert f.build_forecast(weather,air)["planner"][0]["verdict"]=="UNKNOWN"

def test_forecast_high_rain(model_inputs):
    weather,air=model_inputs
    weather["hourly"]["precipitation_probability"]=[80]*10
    assert f.build_forecast(weather,air)["planner"][0]["verdict"]=="SKIP"

def test_invalid_fabric(model_inputs):
    with pytest.raises(ValueError): f.build_forecast(*model_inputs,fabric="invalid")
