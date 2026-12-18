(function () {

    let requestId = 0;
    let currentData = null;
    let locations = [];

    function el(tag, text) {

        const node = document.createElement(tag);

        if (text !== undefined) {
            node.textContent = text;
        }

        return node;
    }

    
async function getJSON(url) {

    const target = new URL(
        url, window.location.origin
    );

    console.log("[DhoopMeter]", target.href);

    const response = await fetch(target.href, {
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error(
            "HTTP " + response.status +
            " at " + target.href
        );
    }

    return response.json();
}



    function resolveCoordinates(location) {

        const parts = String(location || "")
            .split(",")
            .map(v => v.trim());

        if (
            parts.length === 2 &&
            parts.every(v => v !== "" &&
                Number.isFinite(Number(v)))
        ) {

            return {
                latitude: Number(parts[0]),
                longitude: Number(parts[1])
            };
        }

        const city = locations.find(c =>
            c.name.toLowerCase() ===
            String(location).toLowerCase()
        );

        if (city) return city;

        const fallback = {
            Patiala: [30.3398, 76.3869],
            Ludhiana: [30.9010, 75.8573],
            Chandigarh: [30.7333, 76.7794],
            Amritsar: [31.6340, 74.8723],
            "New Delhi": [28.6139, 77.2090],
            Ambala: [30.3782, 76.7767],
            Jalandhar: [31.3260, 75.5762],
            Karnal: [29.6857, 76.9905]
        };

        const coords = fallback[location];

        if (!coords) {
            throw new Error(
                "Select a location on the map"
            );
        }

        return {
            latitude: coords[0],
            longitude: coords[1]
        };
    }

    function bar(label, value, maximum, suffix) {

        const row = el("div");
        row.className = "india-bar-row";

        row.append(el("div",
            label + " - " +
            (value === null ? "Unavailable" :
                value + suffix)
        ));

        const track = el("div");
        track.className = "india-bar-track";

        const fill = el("div");
        fill.className = "india-bar-fill";

        fill.style.width = (
            value === null ? 0 :
            Math.min(100, Math.max(0,
                value / maximum * 100))
        ) + "%";

        track.append(fill);
        row.append(track);

        return row;
    }

    function renderHourly() {

        const chart = document.getElementById(
            "indiaHourlyChart"
        );

        const selectedDay = document.getElementById(
            "indiaForecastDay"
        ).value;

        chart.replaceChildren();

        if (!currentData) return;

        const day = currentData.planner.days.find(
            d => d.date === selectedDay
        );

        if (!day) return;

        const bars = el("div");
        bars.className = "india-hourly-bars";

        day.hourly.forEach(hour => {

            const item = el("div");
            item.className = "india-hour-item";

            const column = el("div");

            column.className =
                "india-hour-column " +
                hour.status.toLowerCase();

            column.style.height = (
                hour.estimated_lux === null ? 0 :
                Math.min(125, Math.max(2,
                    hour.estimated_lux /
                    100000 * 125))
            ) + "px";

            column.title =
                hour.forecast_time + " | " +
                (hour.estimated_lux === null
                    ? "Unavailable"
                    : hour.estimated_lux + " lux") +
                " | " + hour.status;

            item.append(
                column,
                el("small",
                    hour.forecast_time.slice(11,13))
            );

            bars.append(item);
        });

        chart.append(bars);
    }

    function renderRegion(data) {

        currentData = data;

        const locationText =
            data.nearest.name +
            " | " +
            data.nearest.distance_km +
            " km from selected point";

        document.getElementById(
            "indiaForecastStatus"
        ).textContent = locationText +
            " | Snapshot: " +
            new Date(data.planner.collected_at)
                .toLocaleString();

        const results = document.getElementById(
            "indiaForecastResults"
        );

        const daySelect = document.getElementById(
            "indiaForecastDay"
        );

        results.replaceChildren();
        daySelect.replaceChildren();

        data.planner.days.forEach(day => {

            const row = el("div");
            row.className = "india-forecast-row";

            const copy = el("div");

            copy.append(el("strong", day.date));

            if (day.best_window) {

                copy.append(el("p",
                    "Start: " +
                    day.best_window.start.slice(11,16) +
                    " | Estimated duration: " +
                    day.best_window.duration_hours +
                    " hours"
                ));

            } else {

                copy.append(el("p",
                    "No confirmed suitable window"
                ));
            }

            const badge = el("span", day.verdict);

            badge.className =
                "india-verdict " +
                day.verdict.toLowerCase();

            row.append(copy, badge);
            results.append(row);

            const option = el("option", day.date);
            option.value = day.date;
            daySelect.append(option);
        });

        renderHourly();

        const warnings = document.getElementById(
            "indiaWarningsContent"
        );

        warnings.replaceChildren();

        if (!data.warnings.length) {

            warnings.append(el("p",
                "No configured warning thresholds exceeded"
            ));

        } else {

            data.warnings.forEach(w => {

                const row = el("div");
                row.className = "region-warning";

                row.append(el("strong", w.title));

                if (w.peak !== null) {

                    row.append(el("p",
                        w.time.replace("T", " ") +
                        " | Peak: " +
                        w.peak + " " + w.unit
                    ));
                }

                warnings.append(row);
            });
        }

        const metrics = data.insights;

        document.getElementById(
            "indiaStats"
        ).textContent =
            data.nearest.name + " | " +
            metrics.record_count +
            " hourly forecast records";

        const summary = document.getElementById(
            "indiaRegionalMetrics"
        );

        summary.replaceChildren();

        [
            ["Avg. temperature", metrics.avg_temp, " C"],
            ["Avg. humidity", metrics.avg_humidity, "%"],
            ["Avg. PM2.5", metrics.avg_pm25, " ug/m3"]
        ].forEach(([name, value, unit]) => {

            const card = el("div");
            card.className = "region-metric";

            card.append(
                el("small", name),
                el("h3", value === null
                    ? "Unavailable"
                    : value + unit)
            );

            summary.append(card);
        });

        const status = document.getElementById(
            "indiaStatusChart"
        );

        status.replaceChildren();

        Object.entries(metrics.status_counts)
            .forEach(([name, count]) => {

                status.append(bar(
                    name, count,
                    metrics.record_count, " hours"
                ));
            });

        const sun = document.getElementById(
            "indiaSunChart"
        );

        sun.replaceChildren();

        const maxLux = Math.max(
            1,
            ...metrics.daily.map(d =>
                d.peak_lux || 0)
        );

        metrics.daily.forEach(day => {

            sun.append(bar(
                day.date,
                day.peak_lux,
                maxLux,
                " lux"
            ));
        });

        const suitable = document.getElementById(
            "indiaSuitableChart"
        );

        suitable.replaceChildren();

        metrics.daily.forEach(day => {

            suitable.append(bar(
                day.date,
                day.go_hours,
                24,
                " hours"
            ));
        });
    }

    async function refreshRegion() {

        const id = ++requestId;

        const status = document.getElementById(
            "indiaForecastStatus"
        );

        status.textContent = "Updating selected region...";

        try {

            const selected = window.selectedLocation ||
                localStorage.getItem("dhoop_location") ||
                "Patiala";

            const coords = resolveCoordinates(selected);

            const fabric = document.getElementById(
                "indiaFabric"
            ).value;

            const query = new URLSearchParams({
                lat: coords.latitude,
                lon: coords.longitude,
                fabric: fabric
            });

            const data = await getJSON(
                "/api/india/region?" + query
            );

            if (id !== requestId) return;

            renderRegion(data);

        } catch (error) {

            if (id !== requestId) return;

            status.textContent = error.message;

            document.getElementById(
                "indiaStats"
            ).textContent = error.message;

            [
                "indiaForecastResults",
                "indiaHourlyChart",
                "indiaWarningsContent",
                "indiaRegionalMetrics",
                "indiaStatusChart",
                "indiaSunChart",
                "indiaSuitableChart"
            ].forEach(key => {

                document.getElementById(key)
                    ?.replaceChildren();
            });
        }
    }

    async function initialize() {

        const forecast = document.getElementById(
            "forecastPanel"
        );

        if (!forecast) return;

        if (document.getElementById("indiaPlannerPanel"))
            return;

        const planner = el("section");

        planner.id = "indiaPlannerPanel";
        planner.className = "panel india-panel";

        planner.innerHTML = `
            <h2>Intelligent Laundry Planner</h2>

            <div id="indiaForecastStatus"></div>

            <label>Fabric</label>

            <select id="indiaFabric">
                <option value="daily">Daily wear</option>
                <option value="sweater">Sweater</option>
                <option value="razai">Razai</option>
            </select>

            <h3>Upcoming weather warnings</h3>
            <div id="indiaWarningsContent"></div>

            <h3>Seven-day laundry plan</h3>
            <div id="indiaForecastResults"></div>

            <h3>Hourly sunlight forecast</h3>
            <select id="indiaForecastDay"></select>
            <div id="indiaHourlyChart"></div>

            <small>Regional estimates - Open-Meteo</small>
        `;

        forecast.before(planner);

        const insights = el("section");

        insights.id = "indiaInsightsPanel";
        insights.className = "panel india-panel";

        insights.innerHTML = `
            <h2>India Weather Insights</h2>

            <div id="indiaStats">Loading dataset...</div>

            <div id="indiaRegionalMetrics"></div>

            <h3>Weather suitability distribution</h3>
            <div id="indiaStatusChart"></div>

            <h3>Daily peak sunlight</h3>
            <div id="indiaSunChart"></div>

            <h3>Suitable hours by day</h3>
            <div id="indiaSuitableChart"></div>

            <small>Forecast-based regional analytics</small>
        `;

        planner.after(insights);

        document.getElementById(
            "indiaFabric"
        ).addEventListener("change", refreshRegion);

        document.getElementById(
            "indiaForecastDay"
        ).addEventListener("change", renderHourly);

        try {

            locations = await getJSON(
                "/api/india/locations"
            );

            await refreshRegion();

        } catch (error) {

            document.getElementById(
                "indiaStats"
            ).textContent = error.message;

            document.getElementById(
                "indiaForecastStatus"
            ).textContent = error.message;
        }

        let lastLocation = "";

        setInterval(() => {

            const current = window.selectedLocation ||
                localStorage.getItem("dhoop_location") ||
                "Patiala";

            if (current !== lastLocation) {

                lastLocation = current;
                refreshRegion();
            }

        }, 500);
    }

    function start() {

        if (document.getElementById("forecastPanel")) {

            initialize();

        } else {

            setTimeout(start, 300);
        }
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded", start
        );

    } else {

        start();
    }

})();
