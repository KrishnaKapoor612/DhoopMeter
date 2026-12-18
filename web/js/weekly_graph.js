
(function () {

    function renderGraph() {

        const panel = document.getElementById("analyticsPanel");
        if (!panel) return;

        document.getElementById("weeklyGraph")?.remove();

        let records = [];

        try {
            records = JSON.parse(
                localStorage.getItem("dhoop_laundry_history")
            ) || [];
        } catch {}

        records = records.filter(
            r => Boolean(r.demo) === Boolean(window.demoEnabled)
        );

        const days = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);

            const count = records.filter(r =>
                new Date(r.completed).toDateString()
                === date.toDateString()
            ).length;

            days.push({
                label: date.toLocaleDateString(
                    "en-IN", {weekday: "short"}
                ),
                count
            });
        }

        const max = Math.max(1, ...days.map(d => d.count));

        const graph = document.createElement("section");
        graph.id = "weeklyGraph";
        graph.className = "panel";

        graph.innerHTML = `
            <h3>Weekly Laundry Activity</h3>
            <p>Completed sessions - Last 7 days</p>

            <div class="weekly-chart">
                ${days.map(d => `
                    <div class="weekly-column">
                        <strong>${d.count}</strong>
                        <div class="weekly-bar"
                            style="height:${d.count/max*140}px">
                        </div>
                        <span>${d.label}</span>
                    </div>
                `).join("")}
            </div>

            <small>Based on completed laundry sessions.</small>
        `;

        panel.after(graph);
    }

    const originalRecord = window.recordLaundry;

    window.recordLaundry = function(session) {
        originalRecord?.(session);
        renderGraph();
    };

    document.getElementById("demoToggle")
        ?.addEventListener("click", renderGraph);

    renderGraph();

})();
