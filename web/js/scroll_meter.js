(function () {

    function initializeExperience() {

        document.getElementById("dhoopScrollMeter")?.remove();

        const rail = document.createElement("aside");

        rail.id = "dhoopScrollMeter";

        rail.innerHTML = `
            <div class="dm-meter-brand">DHOOP</div>

            <div id="meterPercent">0%</div>

            <div class="dm-meter-body">

                <div class="dm-meter-tube">
                    <div id="mercuryFill"></div>
                </div>

                <div class="dm-meter-labels">
                    <span>100</span>
                    <span>75</span>
                    <span>50</span>
                    <span>25</span>
                    <span>0</span>
                </div>

            </div>

            <div class="dm-meter-bulb"></div>

            <div class="dm-meter-caption">
                CLARITY
            </div>
        `;

        rail.setAttribute("role", "progressbar");
        rail.setAttribute("aria-label", "Page scroll progress");
        rail.setAttribute("aria-valuemin", "0");
        rail.setAttribute("aria-valuemax", "100");

        document.body.appendChild(rail);

        document.body.classList.add("dm-scroll-experience");

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        let sections = [];

        function findSections() {

            sections = Array.from(
                document.querySelectorAll(".panel, #hero")
            ).filter(el => {

                return !el.closest(
                    "#aiPanel, #dhoopIntro, #dhoopScrollMeter"
                );

            });

            sections.forEach(el => {

                el.classList.add("dm-fog-section");

            });
        }

        function update() {

            const root = document.documentElement;

            const total = root.scrollHeight -
                          window.innerHeight;

            const progress = total > 0
                ? Math.min(100, Math.max(
                    0, window.scrollY / total * 100
                ))
                : 0;

            document.getElementById("mercuryFill")
                .style.height = progress + "%";

            document.getElementById("meterPercent")
                .textContent = Math.round(progress) + "%";

            rail.setAttribute(
                "aria-valuenow", Math.round(progress)
            );
rail.style.setProperty("--dm-mobile-progress", progress + "%");

            sections.forEach(el => {

                const rect = el.getBoundingClientRect();

                const clarity = reducedMotion ? 1 :
                    Math.max(0, Math.min(1,
                        (window.innerHeight - rect.top - 40)
                        / (window.innerHeight * 0.45)
                    ));

                el.style.setProperty(
                    "--dm-fog-opacity",
                    (1 - clarity) * 0.98
                );

                el.style.setProperty(
                    "--dm-fog-shift",
                    (-clarity * 35) + "%"
                );

                el.classList.toggle(
                    "dm-clear-section",
                    clarity > 0.85
                );

            });
        }

        let scheduled = false;

        function requestUpdate() {

            if (scheduled) return;

            scheduled = true;

            requestAnimationFrame(() => {
                scheduled = false;
                update();
            });
        }

        findSections();

        window.addEventListener(
            "scroll", requestUpdate, {passive:true}
        );

        window.addEventListener("resize", requestUpdate);

        const observer = new ResizeObserver(requestUpdate);

        observer.observe(document.body);

        document.addEventListener("focusin", event => {

            const section = event.target.closest(
                ".dm-fog-section"
            );

            if (section) {
                section.style.setProperty(
                    "--dm-fog-opacity", "0"
                );
            }

        });

        update();

        setTimeout(() => {
            findSections();
            update();
        }, 1000);
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded", initializeExperience
        );

    } else {

        initializeExperience();

    }

})();



/* ALTERNATING FOG ENGINE V10 */

(function () {

    function updateFog() {

        const sections = Array.from(
            document.querySelectorAll(".dm-fog-section")
        );

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        sections.forEach((section, index) => {

            let fog = section.querySelector(".dm-alternate-fog");

            if (!fog) {

                fog = document.createElement("div");
                fog.className = "dm-alternate-fog";
                fog.setAttribute("aria-hidden", "true");

                fog.innerHTML = `
                    <div class="dm-fog-texture"></div>
                `;

                section.appendChild(fog);
            }

            const rect = section.getBoundingClientRect();

            const clarity = reducedMotion ? 1 :
                Math.max(0, Math.min(1,
                    (window.innerHeight - rect.top)
                    / (window.innerHeight * 0.72)
                ));

            const direction = index % 2 === 0 ? -1 : 1;

            fog.style.transform =
                "translateX(" +
                (direction * clarity * 125) + "%)";

            fog.style.opacity =
                clarity >= 1 ? "0" : String(1 - clarity * 0.7);

        });
    }

    let pending = false;

    function refresh() {
        if (pending) return;
        pending = true;

        requestAnimationFrame(() => {
            pending = false;
            updateFog();
        });
    }

    window.addEventListener("scroll", refresh, {passive:true});
    window.addEventListener("resize", refresh);

    window.addEventListener("load", () => {
        refresh();
        setTimeout(refresh, 1000);
    });

    refresh();

})();
