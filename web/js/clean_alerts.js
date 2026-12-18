(function () {

    function cleanUI() {

        document.querySelectorAll("button").forEach(b => {

            const label = b.textContent
                .trim().toLowerCase();

            if (
                label.includes("skip intro") ||
                label === "skip" ||
                /^(enable sound|sound enabled|test alarm|enable notifications?|notifications? enabled)$/.test(label)
            ) {
                b.classList.add("dm-hidden-control");
            }

        });

        document.querySelectorAll(
            "h1,h2,h3,h4,strong"
        ).forEach(h => {

            if (
                h.textContent.trim().toLowerCase()
                === "smart laundry protection"
            ) {

                const panel = h.closest(".panel, section");

                if (panel) {
                    panel.style.setProperty(
                        "display", "none", "important"
                    );
                }
            }
        });

        document.getElementById(
            "dhoopPermission"
        )?.remove();
    }

    let permissionReady = false;

    async function requestPermission() {

        if (!permissionReady) return;

        if (!("Notification" in window)) return;

        if (Notification.permission !== "default")
            return;

        if (sessionStorage.getItem("dhoop_permission_asked"))
            return;

        sessionStorage.setItem(
            "dhoop_permission_asked", "1"
        );

        try {

            await Notification.requestPermission();

        } catch (error) {

            console.warn(
                "Notification permission:", error
            );
        }
    }

    function start() {

        cleanUI();

        const observer = new MutationObserver(cleanUI);

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        const waitForIntro = setInterval(() => {

            const intro = document.getElementById(
                "dhoopIntro"
            );

            if (intro && intro.getClientRects().length)
                return;

            clearInterval(waitForIntro);

            permissionReady = true;

            document.addEventListener(
                "click",
                requestPermission,
                {once: true}
            );

        }, 500);

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded", start
        );

    } else {

        start();
    }

})();
