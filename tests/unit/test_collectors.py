import json
from src.data import india_weather, weather_dataset

def test_value_bounds():
    assert india_weather.value({"x":[1]},"x",0)==1
    assert india_weather.value({"x":[1]},"x",1) is None
    assert india_weather.value({},"x",0) is None

def test_single_city_collector(monkeypatch):
    fields={k:[1] for k in weather_dataset.FIELDS}
    fields["shortwave_radiation"]=[600]
    def fetch(url,params):
        if url==weather_dataset.AIR_API:
            return {"hourly":{"time":["2035-01-01T09:00"],"pm2_5":[55]}}
        return {"hourly":{"time":["2035-01-01T09:00"],**fields}}
    monkeypatch.setattr(weather_dataset,"fetch_json",fetch)
    row=weather_dataset.collect_weather()["records"][0]
    assert row["estimated_lux"]==60000 and row["pm25"]==55

def test_collector_air_failure(monkeypatch):
    def fetch(url,params):
        if url==weather_dataset.AIR_API: raise OSError("mock failure")
        return {"hourly":{"time":["2035-01-01T09:00"],**{k:[1] for k in weather_dataset.FIELDS}}}
    monkeypatch.setattr(weather_dataset,"fetch_json",fetch)
    d=weather_dataset.collect_weather()
    assert d["records"][0]["pm25"] is None and d["air_quality_error"]
