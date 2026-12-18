(function () {
    function init() {
        if (document.getElementById("snsDemoBtn")) return;

        document.querySelectorAll("button").forEach(b => {
            if (/simulate rain/i.test(b.textContent)) {
                b.remove();
            }
        });

        if (!["localhost", "127.0.0.1"].includes(location.hostname) || location.port !== "8001") return;

        const wrapper = document.createElement("div");
        wrapper.style.cssText =
            "text-align:center;padding:12px";

        wrapper.innerHTML = `
            <button id="snsDemoBtn" style="
                background:#315a3d;
                color:white;
                border:0;
                border-radius:10px;
                padding:9px 18px;
                cursor:pointer;
                font-size:13px;
            ">Simulate SNS Alert</button>
            <div id="snsStatus" style="
                font-size:12px;
                margin-top:6px;
            "></div>
        `;

        const footer = document.querySelector("footer");

        if (footer) footer.before(wrapper);
        else document.body.append(wrapper);

        const btn = document.getElementById("snsDemoBtn");
        const status = document.getElementById("snsStatus");

        btn.onclick = async () => {
            btn.disabled = true;
            status.textContent = "Publishing SNS alert...";

            try {
                const res = await fetch("/api/sns-test", {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({})
                });

                const data = await res.json();

                if (!res.ok || !data.success) {
                    throw Error(data.error || "Publish failed");
                }

                status.style.color = "#315a3d";
                status.textContent =
                    "Alert published successfully via Amazon SNS";

            } catch (e) {
                status.style.color = "red";
                status.textContent = e.message;
            } finally {
                setTimeout(() => btn.disabled = false, 30000);
            }
        };
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
