import json
import io
import zipfile
from pathlib import Path
from collections import defaultdict
from urllib.request import urlopen

URL = "https://download.geonames.org/export/dump/cities15000.zip"

def main():
    print("Downloading GeoNames location database...")

    with urlopen(URL, timeout=120) as response:
        raw = response.read()

    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        text = archive.read("cities15000.txt").decode("utf-8")

    regions = defaultdict(list)

    for line in text.splitlines():

        fields = line.split("\t")

        if len(fields) < 19 or fields[8] != "IN":
            continue

        city = {
            "id": fields[0],
            "name": fields[2],
            "latitude": float(fields[4]),
            "longitude": float(fields[5]),
            "region_code": fields[10],
            "population": int(fields[14] or 0),
            "country": "India"
        }

        regions[city["region_code"]].append(city)

    for cities in regions.values():
        cities.sort(
            key=lambda c: c["population"],
            reverse=True
        )

    selected = []

    # Select locations across available regions first

    while len(selected) < 500:

        added = False

        for region in sorted(regions):

            if regions[region]:

                selected.append(regions[region].pop(0))
                added = True

                if len(selected) == 500:
                    break

        if not added:
            break

    assert len(selected) == 500, "Insufficient locations"

    selected.sort(key=lambda c: c["name"])

    (Path(__file__).resolve().parents[2] / "datasets").mkdir(exist_ok=True)

    (Path(__file__).resolve().parents[2] / "datasets/india_locations.json").write_text(
        json.dumps(selected, indent=2),
        encoding="utf-8"
    )

    print("Total Indian locations:", len(selected))
    print("Administrative regions:",
          len(set(c["region_code"] for c in selected)))

    print("Saved: datasets/india_locations.json")
    print("Location source: GeoNames, CC BY 4.0")



if __name__ == "__main__":
    main()
