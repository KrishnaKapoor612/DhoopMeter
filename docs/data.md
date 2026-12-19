# Dataset and provenance
All seven original dataset files are included unchanged.

| File | Records | Scope |
|---|---:|---|
| india_locations.json | 500 | GeoNames Indian location selection |
| india_weather_500.json | 84,000 | 500 × 168 forecast hours, consumed by app |
| india_weather_500.csv | 84,000 | Tabular collection |
| india_weather_5.json / .csv | 840 each | Initial five-location sample |
| patiala_weather.json / .csv | 168 each | Single-city collection |

Full valid times: 2026-12-15T00:00 through 2026-12-21T23:00 (Asia/Kolkata, local timestamps). JSON 39,178,499 bytes; CSV 13,534,713 bytes. 27,000 full JSON rows lack PM2.5. Collection time is recorded per row. Fields: location_id, city, country, latitude, longitude, forecast_time, collected_at, temperature_c, humidity, solar_radiation_wm2, estimated_lux, wind_ms, cloud_cover, rain_probability, weather_code, visibility_m, pm25, source, data_type.

GeoNames cities15000 is filtered to India and locations selected across region codes by population. The collector identifies GeoNames as CC BY 4.0; keep attribution and review provider terms. Open-Meteo batches of 20 request seven weather days and five air-quality days. Missing PM is not replaced with zero. Radiation ×100 is an approximate lux conversion. These are forecasts, not observations.

App loads local JSON via cached grouped dictionary and nearest city via Haversine. No automatic refresh, S3 dataset storage or DynamoDB forecast ingestion. Raw datasets are ignored by Git by default, included in the ZIP.
```powershell
python india_locations.py
python india_weather.py 500
python weather_dataset.py Patiala
```
These optional commands make network calls and can overwrite matching snapshots; not run by CI. Check provider limits and terms before collecting. Integrity test applies to original snapshot only.
