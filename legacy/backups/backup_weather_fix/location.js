(function () {

    const cities = [
        "Patiala", "Chandigarh", "Ludhiana",
        "Amritsar", "New Delhi", "Ambala",
        "Jalandhar", "Karnal"
    ];

    window.selectedLocation =
        localStorage.getItem("dhoop_location") || "Patiala";

    if (!cities.includes(window.selectedLocation)) {
        const coords = window.selectedLocation.split(",").map(Number);

        if (coords.length !== 2 ||
            !coords.every(Number.isFinite) ||
            Math.abs(coords[0]) > 90 ||
            Math.abs(coords[1]) > 180) {
            window.selectedLocation = "Patiala";
        }
    }

    const panel = document.createElement("section");
    panel.className = "panel";
    panel.id = "locationPanel";

    panel.innerHTML = `
        <h3>Your laundry location</h3>
        <select id="citySelect" aria-label="Laundry location">
            ${cities.map(city =>
                `<option value="${city}">${city}</option>`
            ).join("")}
        </select>

        <small>Location applies to regional forecasts.</small>
    `;

    const warningPanel = document.createElement("section");
    warningPanel.className = "panel";
    warningPanel.id = "weatherWarnings";

    const anchor = document.getElementById("forecastPanel");

    anchor.before(panel);
    anchor.before(warningPanel);

    const selector = document.getElementById("citySelect");

    if (!cities.includes(window.selectedLocation)) {
        selector.add(new Option(
            "Custom location (" + window.selectedLocation + ")",
            window.selectedLocation
        ));
    }

    selector.value = window.selectedLocation;

    selector.onchange = () => {
        window.selectedLocation = selector.value;

        localStorage.setItem(
            "dhoop_location",
            selector.value
        );

        loadForecast();
        load();
    };

    window.renderWeatherWarnings = function(result) {

        warningPanel.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent = "Upcoming Weather Warnings";
        warningPanel.appendChild(heading);

        const summary = document.createElement("small");

        summary.textContent = result
            ? result.location + " - Next 6 hours"
            : "Forecast unavailable";

        warningPanel.appendChild(summary);

        if (!result) return;

        const warnings = result.warnings || [];

        if (!warnings.length) {
            const msg = document.createElement("p");

            msg.textContent =
                "No warning thresholds detected in available forecast data.";

            warningPanel.appendChild(msg);
            return;
        }

        for (const warning of warnings) {

            const card = document.createElement("div");
            card.className = "weather-alert " + warning.severity;

            card.textContent = warning.message;

            warningPanel.appendChild(card);
        }
    };

    function updateMode() {
        panel.hidden = false;
        warningPanel.hidden = false;
    }

    document.getElementById("demoToggle")
        ?.addEventListener("click", updateMode);

    updateMode();
    loadForecast();

})();
