(function () {
    const panel = document.createElement("section");
    panel.className = "panel";
    panel.id = "laundryPanel";

    panel.innerHTML = `
        <h3>My Laundry</h3>
        <p>Track your active drying session</p>
        <div id="laundryContent"></div>
    `;

    const anchor = document.getElementById("forecastPanel");

    if (anchor) {
        anchor.before(panel);
    } else {
        document.body.appendChild(panel);
    }

    function storageKey() {
        return window.demoEnabled
            ? "dhoop_laundry_demo"
            : "dhoop_laundry_live";
    }

    function getSession() {
        try {
            return JSON.parse(
                localStorage.getItem(storageKey())
            );
        } catch {
            return null;
        }
    }

    function saveSession(session) {
        localStorage.setItem(
            storageKey(),
            JSON.stringify(session)
        );
    }

    function startLaundry() {
        if (!data || data.verdict !== "GO") {
            alert("Select a suitable fabric and drying window first.");
            return;
        }

        const hours = Number(data.dry_hours[fabric]);

        if (!Number.isFinite(hours) || hours <= 0) {
            alert("Drying estimate unavailable.");
            return;
        }

        if (!window.demoEnabled &&
            data.reading.source === "simulated") {
            alert("These are simulated readings. Use Demo Mode for tracking tests.");
            return;
        }

        saveSession({
            fabric: fabric,
            start: Date.now(),
            duration: hours * 3600000,
            demo: Boolean(window.demoEnabled)
        });

        renderLaundry();
    }

    
    function formatClock(ms) {
        const seconds = Math.max(0, Math.ceil(ms / 1000));

        const h = Math.floor(seconds / 3600);
        const m = Math.floor(seconds % 3600 / 60);
        const sec = seconds % 60;

        return [h, m, sec]
            .map(v => String(v).padStart(2, "0"))
            .join(":");
    }

    function renderLaundry() {
    
        const session = getSession();
        const content = document.getElementById("laundryContent");

        if (!session) {
            content.innerHTML = `
                <p>No active laundry session.</p>
                <button id="startLaundry">
                    Start Drying
                </button>
                <small>
                    Select suitable fabric before starting.
                </small>
            `;

            document.getElementById("startLaundry")
                .onclick = startLaundry;

            return;
        }

        const elapsed = Math.max(0, Date.now() - session.start);

        const progress = Math.min(
            100,
            Math.floor(elapsed / session.duration * 100)
        );

        const remaining = Math.max(
            0,
            Math.ceil((session.duration - elapsed) / 60000)
        );

        const labels = {
            daily: "Daily wear",
            sweater: "Sweaters",
            razai: "Heavy razai"
        };

        content.innerHTML = `
            <p>${session.demo ? "DEMO SESSION" : "ACTIVE SESSION"}</p>

            <strong>${labels[session.fabric] || "Laundry"}</strong>

            <div class="laundry-circle"
                 style="--progress:${progress}%">
                <div class="laundry-inner">
                    
    <small>TIME REMAINING</small>
    <strong class="running-clock">
        ${formatClock(session.duration - elapsed)}
    </strong>
    <small>HOURS : MIN : SEC</small>
    
                    <small>${progress}% estimated dry</small>
                </div>
            </div>

            
    <div class="laundry-time-grid">
        <div>
            <small>Elapsed time</small>
            <strong>${formatClock(elapsed)}</strong>
        </div>
        <div>
            <small>Total duration</small>
            <strong>${formatClock(session.duration)}</strong>
        </div>
    </div>
    

            <p>${progress === 100
                ? "Check whether your clothes are dry."
                : "Your clothes are drying."}</p>

            <div id="laundryWarning"></div>

            <button id="finishLaundry">
                Mark as Dry
            </button>

            <button id="cancelLaundry">
                Cancel
            </button>

            <small>Time-based estimate, not measured moisture.</small>
        `;

        if (data && data.smog_warning) {
            document.getElementById("laundryWarning")
                .textContent = "Smog advisory: check outdoor conditions.";
        }

        document.getElementById("finishLaundry").onclick = () => {
            window.recordLaundry?.(session);
            localStorage.removeItem(storageKey());
            renderLaundry();
        };

        document.getElementById("cancelLaundry").onclick = () => {
            if (confirm("Cancel active laundry session?")) {
                localStorage.removeItem(storageKey());
                renderLaundry();
            }
        };
    }

    document.getElementById("demoToggle")
        ?.addEventListener("click", renderLaundry);

    renderLaundry();
    setInterval(renderLaundry, 1000);
})();
