(function () {

    const panel = document.createElement("section");
    panel.id = "laundryScore";
    panel.className = "panel";

    document.getElementById("hero").after(panel);

    function renderScore() {

        if (!data || !data.reading) return;

        const r = data.reading;
        const eidx = Number(data.eidx);

        if (!Number.isFinite(eidx)) return;

        let score = Math.round(
            Math.max(0, Math.min(1, eidx)) * 100
        );

        let title = "Good drying conditions";
        let reason = "Suitable sunlight, humidity and wind.";
        let color = "#527d50";

        if (r.pm25 >= 200) {
            score = 0;
            title = "Severe smog";
            reason = "Particle pollution may soil your clothes.";
        }

        else if (r.humidity > 80) {
            score = 0;
            title = "Excessive humidity";
            reason = "High moisture in the air limits drying.";
        }

        else if (eidx < 0.15) {
            score = 0;
            title = "Low drying potential";
            reason = "Current conditions are unsuitable for drying.";
        }

        else if (data.available_hours <= 0) {
            score = 0;
            title = "Insufficient daylight";
            reason = "Not enough daylight remains.";
        }

        else if (score < 40) {
            title = "Poor drying conditions";
            reason = "Clothes may take longer to dry.";
        }

        else if (score < 60) {
            title = "Moderate conditions";
            reason = "Prefer lighter fabrics.";
        }

        if (score < 40) {
            color = "#b85f50";
        } else if (score < 60) {
            color = "#b58a36";
        }

        const length = 2 * Math.PI * 46;

        panel.innerHTML = `
            <div class="score-layout">

                <div class="score-gauge">

                    <svg viewBox="0 0 120 120">

                        <circle cx="60" cy="60" r="46"
                            fill="none"
                            stroke="#e0e6d9"
                            stroke-width="9"/>

                        <circle cx="60" cy="60" r="46"
                            fill="none"
                            stroke="${color}"
                            stroke-width="9"
                            stroke-linecap="round"
                            stroke-dasharray="${score/100*length} ${length}"
                            transform="rotate(-90 60 60)"/>

                        <text x="60" y="59"
                            text-anchor="middle"
                            font-size="32"
                            font-weight="700"
                            fill="${color}">
                            ${score}
                        </text>

                        <text x="60" y="77"
                            text-anchor="middle"
                            font-size="11"
                            fill="#647464">
                            OUT OF 100
                        </text>

                    </svg>

                </div>

                <div class="score-description">

                    <h3>Laundry Suitability Score</h3>

                    <strong style="color:${color}">
                        ${title}
                    </strong>

                    <p>${reason}</p>

                    <small>
                        Based on environmental sensor readings.
                    </small>

                </div>

            </div>

            <details class="score-details">
                <summary>How is this score calculated?</summary>
                <p>
                    The score combines sunlight, humidity,
                    temperature and wind using our evaporation
                    index. Severe pollution and excessive humidity
                    override the score.
                </p>
                <small>
                    Experimental suitability index, not a
                    probability of successful drying.
                    Fabric size and available daylight also
                    affect the final recommendation.
                </small>
            </details>
        `;
    }

    window.renderLaundryScore = renderScore;

    renderScore();

})();
