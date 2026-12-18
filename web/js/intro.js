(function () {

    function createIntro() {

        if (document.getElementById("dhoopIntro")) return;

        const overlay = document.createElement("div");

        overlay.id = "dhoopIntro";

        overlay.innerHTML = `
            <div class="intro-sky"></div>

            <div class="intro-sun">
                <div class="intro-sun-core"></div>
            </div>

            <div class="intro-fog fog-one"></div>
            <div class="intro-fog fog-two"></div>
            <div class="intro-fog fog-three"></div>
            <div class="intro-fog fog-four"></div>

            <div class="intro-content">

                <div class="intro-brand">
                    DHOOPMETER
                </div>

                <h1>
                    Every winter needs<br>
                    a little sunshine.
                </h1>

                <p>From fog to clarity.</p>

                <div class="intro-loading">
                    <span></span>
                </div>

                <small>
                    YOUR WINTER LAUNDRY COMPANION
                </small>

            </div>

            <button id="skipIntro" type="button">
                Skip intro &#8594;
            </button>
        `;

        document.body.appendChild(overlay);

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        let closed = false;
        let timeout;

        function dismissIntro() {

            if (closed) return;
            closed = true;

            clearTimeout(timeout);

            overlay.classList.add("intro-exit");

            document.body.style.overflow =
                previousOverflow;

            sessionStorage.setItem(
                "dhoop_intro_seen", "true"
            );

            setTimeout(() => overlay.remove(), 450);
        }

        document.getElementById("skipIntro")
            .onclick = dismissIntro;

        requestAnimationFrame(() => {
            overlay.classList.add("intro-active");
        });

        timeout = setTimeout(dismissIntro, 5200);
    }

    function initializeIntro() {

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (true) {

            createIntro();
        }

        const replay = document.createElement("button");

        replay.id = "replayIntro";
        replay.type = "button";
        replay.innerHTML = "&#8635; Replay intro";

        replay.onclick = createIntro;

        document.body.appendChild(replay);
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded", initializeIntro
        );
    } else {
        initializeIntro();
    }

})();
