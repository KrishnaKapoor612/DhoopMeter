(function () {

    const panel = document.createElement("section");

    panel.id = "weatherSourcePanel";
    panel.className = "panel";

    panel.innerHTML = `
        <h3>Weather Data Source</h3>
        <div class="source-buttons">
            <button id="liveWeatherMode">Live Weather</button>
            <button id="virtualWeatherMode">Simulation</button>
        </div>
        <p id="sourceDescription"></p>
    `;

    document.getElementById("hero").before(panel);

    const originalRender = render;

    render = function () {

        originalRender();

        if (!data || !data.reading) return;

        const regional =
            data.reading.source === "regional_weather";

        $("readinglabel").textContent = regional
            ? "Regional weather readings"
            : "Virtual terrace readings";

        if (regional) {

            $("mode").textContent =
                "REGIONAL WEATHER - " + data.location;

            $("simtext").textContent =
                "Regional model estimates from Open-Meteo";

            if (data.reading.precipitation > 0) {

                $("warning").hidden = false;

                $("warning").textContent =
                    "Regional precipitation detected. Avoid outdoor drying.";
            }
        }
    };

    function switchMode(demo) {

        window.demoEnabled = demo;

        document.getElementById("liveWeatherMode")
            .classList.toggle("selected-source", !demo);

        document.getElementById("virtualWeatherMode")
            .classList.toggle("selected-source", demo);

        document.getElementById("sourceDescription")
            .textContent = demo
            ? "Virtual sensor for AWS demonstrations."
            : "Regional weather estimates for your selected location.";

        document.getElementById("simulationPanel")
            .classList.toggle("live-weather-hidden", !demo);

        load();
    }

    document.getElementById("liveWeatherMode").onclick =
        () => switchMode(false);

    document.getElementById("virtualWeatherMode").onclick =
        () => switchMode(true);

    switchMode(false);

})();
