"""Tests use synthetic fixtures and mocked external services."""
import json
from pathlib import Path
import pytest
from src.core.engine import preset
from src.data import india_analytics

FIXTURES = Path(__file__).parent / "fixtures"

@pytest.fixture
def sunny():
    return preset("sunny")

@pytest.fixture
def sample_rows():
    return json.loads((FIXTURES / "regional_sample.json").read_text())

@pytest.fixture
def regional_dataset(monkeypatch, sample_rows):
    groups = {}
    for row in sample_rows:
        groups.setdefault(str(row["location_id"]), []).append(row)
    monkeypatch.setattr(india_analytics, "load_dataset", lambda: groups)
    # regional_weather imports load_dataset by name
    from src.data import regional_weather
    monkeypatch.setattr(regional_weather, "load_dataset", lambda: groups)
    return groups

@pytest.fixture
def client(monkeypatch):
    from src.api.local_server import app
    monkeypatch.setitem(app.config, "TESTING", True)
    return app.test_client()
