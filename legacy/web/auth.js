(function () {

    const DOMAIN =
        "https://YOUR_COGNITO_DOMAIN.auth.ap-south-1.amazoncognito.com";

    const CLIENT_ID =
        "YOUR_CLIENT_ID";

    const REDIRECT = window.location.origin + "/";

    const panel = document.createElement("section");

    panel.id = "authPanel";

    panel.innerHTML = `
        <div class="auth-user">
            <div>
                <strong id="authName">Guest User</strong>
                <small id="authStatus">
                    Sign in to personalize your experience.
                </small>
            </div>

            <button id="authButton" type="button">
                Sign In
            </button>
        </div>
    `;

    const anchor =
        document.getElementById("weatherSourcePanel")
        || document.getElementById("hero");

    anchor.before(panel);

    const button = document.getElementById("authButton");
    const status = document.getElementById("authStatus");

    function randomString() {

        const bytes = crypto.getRandomValues(
            new Uint8Array(32)
        );

        return Array.from(bytes, b =>
            b.toString(16).padStart(2, "0")
        ).join("");
    }

    function base64url(bytes) {

        return btoa(
            String.fromCharCode(...bytes)
        )
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
    }

    async function login() {

        const verifier = randomString();
        const state = randomString();

        sessionStorage.setItem(
            "dhoop_pkce", verifier
        );

        sessionStorage.setItem(
            "dhoop_oauth_state", state
        );

        const hash = await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(verifier)
        );

        const params = new URLSearchParams({
            client_id: CLIENT_ID,
            response_type: "code",
            scope: "openid email profile",
            redirect_uri: REDIRECT,
            state: state,
            code_challenge: base64url(
                new Uint8Array(hash)
            ),
            code_challenge_method: "S256"
        });

        window.location.href =
            DOMAIN + "/oauth2/authorize?" + params;
    }

    function logout() {

        sessionStorage.removeItem("dhoop_id_token");

        window.currentUser = null;

        const params = new URLSearchParams({
            client_id: CLIENT_ID,
            logout_uri: REDIRECT
        });

        window.location.href =
            DOMAIN + "/logout?" + params;
    }

    async function handleCallback() {

        const params = new URLSearchParams(
            window.location.search
        );

        const code = params.get("code");

        if (!code) return;

        const state = sessionStorage.getItem(
            "dhoop_oauth_state"
        );

        const verifier = sessionStorage.getItem(
            "dhoop_pkce"
        );

        history.replaceState({}, "", "/");

        sessionStorage.removeItem("dhoop_oauth_state");
        sessionStorage.removeItem("dhoop_pkce");

        if (!state ||
            !verifier ||
            params.get("state") !== state) {
            throw Error("Invalid login session");
        }

        const response = await fetch(
            DOMAIN + "/oauth2/token",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/x-www-form-urlencoded"
                },

                body: new URLSearchParams({
                    grant_type: "authorization_code",
                    client_id: CLIENT_ID,
                    code: code,
                    redirect_uri: REDIRECT,
                    code_verifier: verifier
                })
            }
        );

        if (!response.ok) {
            throw Error("Token exchange failed");
        }

        const tokens = await response.json();

        sessionStorage.setItem(
            "dhoop_id_token",
            tokens.id_token
        );
    }

    async function checkUser() {

        const token = sessionStorage.getItem(
            "dhoop_id_token"
        );

        if (!token) return;

        const response = await fetch("/api/me", {
            headers: {
                Authorization: "Bearer " + token
            }
        });

        if (!response.ok) {

            sessionStorage.removeItem(
                "dhoop_id_token"
            );

            status.textContent =
                "Session expired. Please sign in again.";

            return;
        }

        const user = await response.json();

        window.currentUser = user;

        document.getElementById("authName")
            .textContent = user.email || "Signed in";

        status.textContent = user.email_verified
            ? "Verified account"
            : "Email verification pending";

        button.textContent = "Sign Out";

        button.onclick = logout;
    }

    button.onclick = () => {
        login().catch(() => {
            status.textContent = "Unable to start sign-in.";
        });
    };

    (async function init() {

        try {

            await handleCallback();
            await checkUser();

        } catch (error) {

            status.textContent =
                "Authentication failed. Please sign in again.";

            console.error(error);
        }

    })();

})();
