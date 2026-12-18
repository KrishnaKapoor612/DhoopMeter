(function () {

    const simulation = document.getElementById("simulationPanel");

    if (!simulation) return;

    const panel = document.createElement("div");

    panel.id = "cloudControls";

    panel.innerHTML = `
        <div class="cloud-heading">
            <strong>AWS IoT Cloud Demo</strong>
            <small>Virtual terrace sensor</small>
        </div>

        <button id="cloudPublish">
            Publish to AWS IoT
        </button>

        <p id="cloudStatus">
            Select a weather scenario and publish.
        </p>

        <div id="cloudTrace"></div>
    `;

    simulation.appendChild(panel);

    const publish = document.getElementById("cloudPublish");
    const status = document.getElementById("cloudStatus");
    const trace = document.getElementById("cloudTrace");

    let busy = false;

    publish.onclick = async () => {

        if (busy) return;

        busy = true;
        publish.disabled = true;

        const selectedScenario = scenario;
        const selectedFabric = fabric;

        status.textContent = "Publishing virtual sensor readings...";
        trace.replaceChildren();

        try {

            const response = await fetch("/api/cloud-demo", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    scenario: selectedScenario,
                    fabric: selectedFabric
                })
            });

            const result = await response.json();

            if (!response.ok || !result.verified) {
                throw Error(
                    result.error || "Cloud verification failed"
                );
            }

            if (window.demoEnabled &&
                scenario === selectedScenario &&
                fabric === selectedFabric) {

                ++seq;
                data = result.result;
                render();

                document.getElementById("mode")
                    .textContent = "AWS IOT CLOUD DEMO";
            }

            status.textContent = "Cloud telemetry verified successfully.";

            const stages = [
                "AWS IoT Core publish successful",
                "Device Shadow updated",
                "Cloud backend returned matching telemetry",
                "Cloud prediction: " + result.result.verdict,
                "Simulation ID: " + result.reading.simulation_id
            ];

            for (const stage of stages) {
                const line = document.createElement("div");
                line.className = "cloud-success";
                line.textContent = stage;
                trace.appendChild(line);
            }

        } catch (error) {

            status.textContent = error.message;

        } finally {

            busy = false;
            publish.disabled = false;

        }
    };

})();
