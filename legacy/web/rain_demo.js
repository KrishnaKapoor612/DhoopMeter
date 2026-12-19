(function () {

    const panel = document.getElementById("simulationPanel");
    if (!panel) return;

    const button = document.createElement("button");

    button.id = "rainDemo";
    button.textContent = "Simulate Sudden Rain";

    panel.appendChild(button);

    button.onclick = async () => {

        const session = JSON.parse(
            localStorage.getItem("dhoop_laundry_demo") || "null"
        );

        if (!session) {
            alert("Start a laundry session first.");
            return;
        }

        const warning =
            "Simulated sudden rain detected. Bring your clothes inside.";

        document.getElementById("rainEmergency")?.remove();

        const card = document.createElement("section");

        card.id = "rainEmergency";
        card.className = "rain-emergency";

        card.innerHTML = `
            <strong>URGENT: SIMULATED RAIN ALERT</strong>
            <h3>Bring your clothes inside!</h3>
            <p>Sudden rain has been simulated.</p>
            <button id="ackRain">I've brought my clothes inside</button>
            <button id="listenRain">Listen to warning</button>
            <p id="rainDelivery"></p>
        `;

        document.getElementById("hero").before(card);

        window.playLaundryAlarm?.();

        window.showLaundryNotification?.(
            "DhoopMeter - Rain Alert",
            warning
        );

        document.getElementById("ackRain").onclick = () => {
            card.remove();
        };

        document.getElementById("listenRain").onclick =
            async () => {
                try {
                    await speakAI(warning);
                } catch {
                    alert("Voice unavailable");
                }
            };

        try {

            const res = await fetch("/api/demo-alert", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    scenario: "rain",
                    session_id: String(session.start)
                })
            });

            const result = await res.json();

            document.getElementById("rainDelivery").textContent =
                result.status === "sent" ||
                result.status === "already_sent"
                ? "SNS notification published."
                : "Email notification unavailable or on cooldown.";

        } catch {
            const status = document.getElementById("rainDelivery");
            if (status) status.textContent = "Email unavailable.";
        }
    };

})();
