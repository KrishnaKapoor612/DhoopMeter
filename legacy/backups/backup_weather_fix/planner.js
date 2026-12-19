let forecastSeq = 0;
let forecastData = null;

function forecastTime(ts) {
    return new Date(ts).toLocaleTimeString(
        hi ? "hi-IN" : "en-IN",
        {
            hour: "numeric",
            minute: "2-digit",
            timeZone: "Asia/Kolkata"
        }
    );
}

function renderForecast() {
    if (!forecastData) return;

    const d = forecastData;

    $("plannerTitle").textContent = tr(
        "Your 7-day laundry planner",
        "अगले 7 दिनों की कपड़े धोने की योजना"
    );

    $("hourlyTitle").textContent = tr(
        "Hourly weather report",
        "हर घंटे का मौसम"
    );

    $("forecastSource").textContent =
        tr("Regional forecast", "क्षेत्रीय मौसम अनुमान")
        + " · " + d.location;

    const valid = d.planner.find(
        day => day.best_window
    );

    const best = $("bestWindow");

    if (valid) {
        const w = valid.best_window;

        best.textContent =
            tr("Next suitable start: ", "अगला उचित समय: ")
            + valid.date + " · "
            + forecastTime(w.start)
            + tr(" | Dry by ", " | सूखने का समय ")
            + forecastTime(w.dry_by);
    } else {
        best.textContent = tr(
            "No verified suitable window found.",
            "अभी कोई उपयुक्त समय नहीं मिला।"
        );
    }

    $("weeklyPlanner").replaceChildren();

    for (const day of d.planner) {
        const card = document.createElement("div");

        card.className =
            "forecast-day " + day.verdict;

        const date = document.createElement("strong");

        date.textContent = new Date(
            day.date + "T12:00:00+05:30"
        ).toLocaleDateString(
            hi ? "hi-IN" : "en-IN",
            {
                weekday: "short",
                day: "numeric",
                month: "short",
                timeZone: "Asia/Kolkata"
            }
        );

        const verdict = document.createElement("span");
        verdict.textContent = day.verdict;

        const timing = document.createElement("small");

        timing.textContent = day.best_window
            ? forecastTime(day.best_window.start)
                + " → "
                + forecastTime(day.best_window.dry_by)
            : day.verdict === "UNKNOWN"
                ? tr("Incomplete data", "अधूरा डेटा")
                : tr("Avoid washing", "कपड़े न धोएँ");

        card.append(date, verdict, timing);

        $("weeklyPlanner").append(card);
    }

    $("hourlyWeather").replaceChildren();

    for (const hour of d.hourly.slice(0, 24)) {
        const row = document.createElement("div");

        row.className = "hourly-row";

        row.textContent =
            forecastTime(hour.time + "+05:30")
            + " | " + (hour.temperature ?? "—") + "°C"
            + " | RH " + (hour.humidity ?? "—") + "%"
            + " | PM2.5 " + (hour.pm25 ?? "—")
            + " | Rain " + (hour.rain_probability ?? "—") + "%";

        $("hourlyWeather").append(row);
    }

    $("forecastNote").textContent = tr(
        "Experimental regional forecast. Actual terrace conditions may differ.",
        "यह क्षेत्रीय अनुमान है। आपकी छत का वास्तविक मौसम अलग हो सकता है।"
    );
}

async function loadForecast() {
    const n = ++forecastSeq;

    $("bestWindow").textContent = tr(
        "Loading forecast...",
        "मौसम का अनुमान लोड हो रहा है..."
    );

    try {
        const res = await fetch(
            "/api/forecast?fabric=" + encodeURIComponent(fabric)
            + "&location=" + encodeURIComponent(
                window.selectedLocation || "Patiala"
            )
        );

        if (!res.ok) throw Error("Forecast unavailable");

        const result = await res.json();

        if (n !== forecastSeq) return;

        forecastData = result;
        window.renderWeatherWarnings?.(result);
        renderForecast();

    } catch (e) {
        if (n !== forecastSeq) return;
        forecastData = null;
        window.renderWeatherWarnings?.(null);
        $("weeklyPlanner").replaceChildren();
        $("hourlyWeather").replaceChildren();
        $("bestWindow").textContent = tr(
            "Forecast unavailable. Please try again.",
            "मौसम का अनुमान उपलब्ध नहीं है।"
        );
    }
}

document.querySelectorAll("[data-fabric]").forEach(b => {
    b.addEventListener("click", loadForecast);
});

$("lang").addEventListener("click", renderForecast);

loadForecast();

setInterval(loadForecast, 15 * 60 * 1000);
