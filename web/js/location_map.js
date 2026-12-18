(function () {

    const panel = document.getElementById("locationPanel");
    if (!panel || typeof L === "undefined") return;

    const cities = {
        "Patiala": [30.3398, 76.3869],
        "Chandigarh": [30.7333, 76.7794],
        "Ludhiana": [30.9010, 75.8573],
        "Amritsar": [31.6340, 74.8723],
        "New Delhi": [28.6139, 77.2090],
        "Ambala": [30.3782, 76.7767],
        "Jalandhar": [31.3260, 75.5762],
        "Karnal": [29.6857, 76.9905]
    };

    const selector = panel.querySelector("select");

    if (!selector) return;

    const container = document.createElement("div");
    container.id = "laundryMap";

    panel.appendChild(container);

    const instruction = document.createElement("p");

    instruction.textContent =
        "Zoom in and tap any location, town or village.";

    instruction.style.fontSize = "12px";

    container.before(instruction);

    const map = L.map(container, {
        scrollWheelZoom: true
    }).setView([30.3398, 76.3869], 10);

    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 19
        }
    ).addTo(map);

    const marker = L.marker(
        [30.3398, 76.3869]
    ).addTo(map);

    function selectPoint(lat, lon) {

        lat = Number(lat.toFixed(4));
        lon = Number(lon.toFixed(4));

        const value = `${lat},${lon}`;
        const label = `Custom location (${value})`;

        let option = Array.from(selector.options)
            .find(o => o.value === value);

        if (!option) {
            option = new Option(label, value);
            selector.add(option);
        }

        selector.value = value;

        marker.setLatLng([lat, lon]);

        marker.bindPopup(
            "Selected forecast location<br>" + value
        ).openPopup();

        selector.dispatchEvent(
            new Event("change", {bubbles: true})
        );
    }

    map.on("click", event => {

        selectPoint(
            event.latlng.lat,
            event.latlng.lng
        );
    });

    selector.addEventListener("change", () => {

        const city = selector.value;

        if (cities[city]) {
            marker.setLatLng(cities[city]);
            map.setView(cities[city], 10);
            marker.bindPopup(city).openPopup();
        }

    });

    const saved = window.selectedLocation;

    if (saved && cities[saved]) {
        map.setView(cities[saved], 10);
        marker.setLatLng(cities[saved]);
    } else if (saved && saved.includes(",")) {
        const coords = saved.split(",").map(Number);

        if (coords.length === 2 &&
            coords.every(Number.isFinite)) {
            map.setView(coords, 12);
            selectPoint(...coords);
        }
    }

    setTimeout(() => map.invalidateSize(), 500);

})();
