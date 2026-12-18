(function () {

    const panel = document.createElement("section");

    panel.id = "smartAlertPanel";
    panel.className = "panel";

    panel.innerHTML = `
        <div class="alert-header">
            <div>
                <h3>Smart Laundry Protection</h3>
                <small>Proactive weather monitoring</small>
            </div>

            <button id="alertToggle" type="button">
                OFF
            </button>
        </div>

        <div id="alertMessage"></div>

        <small id="alertDelivery"></small>
    `;

    document.getElementById("laundryPanel").before(panel);

    const toggle = document.getElementById("alertToggle");
    const message = document.getElementById("alertMessage");
    const delivery = document.getElementById("alertDelivery");

    let enabled = false;
    let busy = false;
    let lastView = "";

    const attempted = new Map();

    toggle.onclick = () => {
        enabled = !enabled;

        toggle.textContent = enabled ? "ON" : "OFF";
        toggle.classList.toggle("enabled", enabled);

        refreshAlert();
    };

    async function refreshAlert() {

        if (!data || !data.reading) return;

        let session = null;

        try {
            session = JSON.parse(
                localStorage.getItem("dhoop_laundry_demo")
            );
        } catch {}

        const r = data.reading;

        let hazard = "";
        let warning = "";

        if (r.pm25 >= 200) {
            hazard = "smoggy";
            warning = "Severe smog detected. Consider bringing clothes inside.";
        }

        else if (r.humidity > 80) {
            hazard = "foggy";
            warning = "High humidity detected. Move laundry to a ventilated covered area.";
        }

        const view = JSON.stringify([
            enabled, hazard, Boolean(session)
        ]);

        if (view !== lastView) {

            lastView = view;

            message.replaceChildren();
            delivery.textContent = "";

            if (!enabled) {
                message.textContent = "Enable protection to receive simulated weather alerts.";
            }

            else if (!session) {
                message.textContent = "Protection enabled. Start a laundry session.";
            }

            else if (!hazard) {
                message.textContent = "Conditions favorable. Continue monitoring your laundry.";
                message.className = "protection-good";
            }

            else {
                message.className = "protection-danger";

                const title = document.createElement("strong");

                title.textContent = hazard === "smoggy"
                    ? "Severe Smog Alert"
                    : "High Humidity Alert";

                const text = document.createElement("p");
                text.textContent = warning;

                const listen = document.createElement("button");

                listen.textContent = "Listen to warning";

                listen.onclick = async () => {
                    try {
                        await speakAI(warning);
                    } catch {
                        delivery.textContent = "Voice unavailable.";
                    }
                };

                message.append(title, text, listen);
            }

            if (!enabled || !session) {
                message.className = "";
            }
        }

        if (!enabled || !session || !hazard || busy) return;

        const key = session.start + "_" + hazard;
        const storage = "dhoop_alert_" + key;

        if (localStorage.getItem(storage)) {
            delivery.textContent = "Demo email notification sent.";
            return;
        }

        if (Date.now() - (attempted.get(key) || 0) < 30000) {
            return;
        }

        attempted.set(key, Date.now());
        busy = true;

        delivery.textContent = "Sending demo notification...";

        try {

            const response = await fetch("/api/demo-alert", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    scenario: hazard,
                    session_id: String(session.start)
                })
            });

            const result = await response.json();

            if (result.status === "sent" ||
                result.status === "already_sent") {

                localStorage.setItem(storage, "sent");

                delivery.textContent =
                    "Demo email notification sent.";

            } else if (result.status === "cooldown") {

                delivery.textContent =
                    "Notification cooldown active.";

            } else {

                throw Error("Notification failed");
            }

        } catch {

            delivery.textContent =
                "Notification unavailable. Check AWS connectivity.";

        } finally {

            busy = false;
        }
    }

    refreshAlert();
    setInterval(refreshAlert, 2000);

})();
