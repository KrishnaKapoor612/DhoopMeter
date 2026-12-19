import math
import pytest
from src.core.engine import evaluate, preset

@pytest.mark.parametrize("scene,fabric,verdict,recommended",[
    ("sunny","daily","GO","daily"),("sunny","sweater","GO","sweater"),
    ("sunny","razai","WAIT","sweater"),("foggy","daily","SKIP",None),
    ("smoggy","daily","SKIP",None),
])
def test_presets(scene,fabric,verdict,recommended):
    result=evaluate(preset(scene),fabric)
    assert (result["verdict"],result["recommended"])==(verdict,recommended)
    assert (result["dry_by"] is None)==(recommended is None)

def test_sunny_metrics(sunny):
    d=evaluate(sunny)
    assert d["vpd_kpa"]==pytest.approx(1.135,abs=.001)
    assert d["eidx"]==pytest.approx(.683,abs=.001)
    assert d["dry_hours"]["daily"]==pytest.approx(2.929,abs=.002)
    assert d["dry_hours"]["sweater"]==pytest.approx(2*d["dry_hours"]["daily"])

@pytest.mark.parametrize("key,value",[("humidity",-1),("humidity",101),
    ("temperature",66),("solar_lux",-1),("pm25",-1),("wind",-1),("wind",math.nan)])
def test_invalid_reading(sunny,key,value):
    sunny[key]=value
    with pytest.raises(ValueError): evaluate(sunny)

def test_invalid_fabric(sunny):
    with pytest.raises(KeyError): evaluate(sunny,"invalid")

def test_timezone_required(sunny):
    sunny["timestamp"]="2026-12-18T09:30:00"
    with pytest.raises(ValueError): evaluate(sunny)

def test_daylight_cutoff(sunny):
    sunny["sunset"]=sunny["timestamp"]
    assert evaluate(sunny)["verdict"]=="SKIP"

def test_pm_warning(sunny):
    sunny["pm25"]=100
    d=evaluate(sunny)
    assert d["smog_warning"] and d["verdict"]=="GO"

def test_optional_wind(sunny):
    sunny.pop("wind")
    assert evaluate(sunny)["eidx"]<evaluate(preset("sunny"))["eidx"]
