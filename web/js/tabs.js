(function () {

    function initializeTabs() {

        if (document.getElementById("dhoopNavigation")) return;

        const nav = document.createElement("nav");

        nav.id = "dhoopNavigation";

        nav.innerHTML = `
            <button data-tab="dashboard" class="dm-tab active">
                <svg viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" stroke-width="1.7">
                    <rect x="3" y="3" width="7" height="7" rx="2"/>
                    <rect x="14" y="3" width="7" height="7" rx="2"/>
                    <rect x="3" y="14" width="7" height="7" rx="2"/>
                    <rect x="14" y="14" width="7" height="7" rx="2"/>
                </svg>
                Dashboard
            </button>

            <button data-tab="insights" class="dm-tab">
                <svg viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" stroke-width="1.7">
                    <path d="M3 3V21H21"/>
                    <path d="M7 17V12 M12 17V7 M17 17V4"/>
                </svg>
                Insights
            </button>

            <button data-tab="planner" class="dm-tab">
                <svg viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" stroke-width="1.7">
                    <rect x="3" y="5" width="18" height="16" rx="3"/>
                    <path d="M7 3V7 M17 3V7 M3 10H21"/>
                </svg>
                Planner
            </button>
        `;

        const hero = document.getElementById("hero");

        if (hero && hero.parentElement) {
            hero.before(nav);
        } else {
            document.body.prepend(nav);
        }

        let activeTab = "dashboard";

        const originalDisplay = new WeakMap();

        function classify(element) {
            if (element.id === "indiaPlannerPanel")
                return "planner";

            if (element.id === "indiaInsightsPanel")
                return "insights";


            const id = element.id.toLowerCase();

            if (/analytics|weekly|insight|history/.test(id)) {
                return "insights";
            }

            if (/forecast|location|weatherwarnings|planner/.test(id)) {
                return "planner";
            }

            const heading = element.querySelector(
                "h2, h3, h4"
            )?.textContent.toLowerCase() || "";

            if (/analytics|laundry insights|weekly activity|fabric-wise/.test(heading)) {
                return "insights";
            }

            if (/seven.day|7.day|forecast|laundry planner|select location/.test(heading)) {
                return "planner";
            }

            return "dashboard";
        }

        function applyTab() {

            const candidates = Array.from(
                document.querySelectorAll(`
                    .panel,
                    #hero,
                    #laundryScore,
                    #laundryPanel,
                    #simulationPanel,
                    #analyticsPanel,
                    #forecastPanel,
                    #locationPanel,
                    #weatherWarnings
                `)
            );

            const sections = candidates.filter(el => {

                if (el.closest("#aiPanel, #dhoopIntro")) {
                    return false;
                }

                return !candidates.some(parent =>
                    parent !== el && parent.contains(el)
                );
            });

            sections.forEach(element => {

                if (!originalDisplay.has(element)) {
                    originalDisplay.set(
                        element,
                        element.style.display
                    );
                }

                const sectionTab = classify(element);

                if (sectionTab === activeTab) {

                    element.classList.remove("dm-tab-hidden");

                } else {

                    element.classList.add("dm-tab-hidden");

                }
            });

            nav.querySelectorAll(".dm-tab").forEach(btn => {

                const selected = btn.dataset.tab === activeTab;

                btn.classList.toggle("active", selected);

                btn.setAttribute(
                    "aria-pressed", String(selected)
                );
            });

            window.dispatchEvent(new Event("resize"));
        }

        nav.querySelectorAll(".dm-tab").forEach(button => {

            button.addEventListener("click", () => {

                activeTab = button.dataset.tab;

                applyTab();

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

                if (activeTab === "planner") {

                    setTimeout(() => {
                        window.dispatchEvent(
                            new Event("resize")
                        );
                    }, 300);
                }
            });
        });

        applyTab();

        setTimeout(applyTab, 500);
        setTimeout(applyTab, 1500);
        setTimeout(applyTab, 3000);

    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded", initializeTabs
        );
    } else {
        initializeTabs();
    }

})();
