import csv,json
from pathlib import Path
import pytest
ROOT=Path(__file__).resolve().parents[2]/"datasets"
def test_bundled_snapshot():
    p=ROOT/"india_weather_500.json"
    if not p.exists():pytest.skip("Full snapshot not included in Git checkout; provided in ZIP")
    rows=json.loads(p.read_text(encoding="utf-8"))
    assert len(rows)==84000
    assert len({r["location_id"] for r in rows})==500
    assert len({(r["location_id"],r["forecast_time"]) for r in rows})==len(rows)
    assert sum(r["pm25"] is None for r in rows)==27000
    assert len(list(csv.DictReader((ROOT/"india_weather_500.csv").open(encoding="utf-8"))))==len(rows)
