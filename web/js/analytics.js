(function () {
    const key = "dhoop_laundry_history";

    function history() {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch {
            return [];
        }
    }

    window.recordLaundry = function(session) {
        const records = history();

        records.push({
            fabric: session.fabric,
            started: session.start,
            completed: Date.now(),
            estimatedHours: session.duration / 3600000,
            actualHours: (Date.now() - session.start) / 3600000,
            demo: session.demo
        });

        localStorage.setItem(key, JSON.stringify(records));
        renderAnalytics();
    };

    const panel = document.createElement("section");
    panel.className = "panel";
    panel.id = "analyticsPanel";

    document.getElementById("laundryPanel").after(panel);

    function renderAnalytics() {

        const demo = Boolean(window.demoEnabled);

        const records = history().filter(
            r => Boolean(r.demo) === demo
        );

        const total = records.reduce(
            (sum, r) => sum + r.actualHours, 0
        );

        const avg = records.length
            ? total / records.length : 0;

        const counts = {
            daily: 0,
            sweater: 0,
            razai: 0
        };

        records.forEach(r => {
            if (r.fabric in counts) counts[r.fabric]++;
        });

        const max = Math.max(1, ...Object.values(counts));

        panel.innerHTML = `
            <h3>Laundry Insights</h3>
            <p>${demo ? "Demo analytics" : "Your laundry history"}</p>

            <div class="analytics-grid">
                <div>
                    <small>Completed sessions</small>
                    <strong>${records.length}</strong>
                </div>
                <div>
                    <small>Average elapsed time</small>
                    <strong>${avg.toFixed(1)} h</strong>
                </div>
                <div>
                    <small>Total tracked time</small>
                    <strong>${total.toFixed(1)} h</strong>
                </div>
                <div>
                    <small>Daily wear sessions</small>
                    <strong>${counts.daily}</strong>
                </div>
            </div>

            <h4>Fabric-wise activity</h4>

            ${Object.entries(counts).map(([name, count]) => `
                <div class="analytics-row">
                    <span>${name}</span>
                    <div class="analytics-track">
                        <div style="width:${count/max*100}%"></div>
                    </div>
                    <strong>${count}</strong>
                </div>
            `).join("")}

            <small>Based on manually completed laundry sessions.</small>
        `;
    }

    document.getElementById("demoToggle")
        ?.addEventListener("click", renderAnalytics);

    renderAnalytics();
})();
