let voiceInputMode = false;
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const chatSend = document.getElementById("chatSend");

let currentAudio;

async function speakAI(text) {
    const response = await fetch("/api/speak", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
            text: text.slice(0, 2000),
            lang: hi ? "hi" : "en"
        })
    });

    if (!response.ok) throw Error("Voice unavailable");

    const result = await response.json();

    if (currentAudio) currentAudio.pause();

    currentAudio = new Audio(
        "data:audio/mpeg;base64," + result.audio
    );

    await currentAudio.play();
}

function addMessage(text, role) {
    const el = document.createElement("div");
    el.className = "ai-message " + role + "-message";

    const content = document.createElement("div");
    content.textContent = text;
    el.appendChild(content);

    if (role === "bot") {
        const button = document.createElement("button");
        button.textContent = "▶ Listen";
        button.className = "ai-listen";

        button.onclick = async () => {
            button.disabled = true;
            try {
                await speakAI(text);
            } catch(e) {
                button.textContent = "Retry voice";
            } finally {
                button.disabled = false;
            }
        };

        el.appendChild(button);
    }

    chatMessages.appendChild(el);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatForm.onsubmit = async (e) => {
    e.preventDefault();

    const message = chatInput.value.trim();
    if (!message) return;

    addMessage(message, "user");

    chatInput.value = "";
    chatSend.disabled = true;
    chatSend.textContent = "...";

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify({
    message,
    context: {
        fabric: fabric,
        language: hi ? "hi" : "en",
        demo: Boolean(window.demoEnabled),
        scenario: window.demoEnabled ? scenario : null,
        location: window.selectedLocation || "Patiala",
        verdict: data?.verdict,
        reason: data?.reason,
        readings: data?.reading,
        estimatedHours: data?.dry_hours?.[fabric],
        activeLaundry: JSON.parse(
            localStorage.getItem(
                window.demoEnabled
                ? "dhoop_laundry_demo"
                : "dhoop_laundry_live"
            ) || "null"
        )
    }
})
        });

        if (!response.ok) throw Error();

        const result = await response.json();

        addMessage(result.reply, "bot");

    } catch(e) {
        addMessage(
            "AI assistant unavailable. Please try again.",
            "error"
        );
    } finally {
        chatSend.disabled = false;
        chatSend.textContent = "Send";
    }
};

const launcher = document.getElementById("chatLauncher");
const popup = document.getElementById("aiPanel");
const closeChat = document.getElementById("chatClose");
const microphone = document.getElementById("micBtn");

function toggleChat(open) {
    popup.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));

    if (open) {
        chatInput.focus();
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

launcher.onclick = () => toggleChat(popup.hidden);
closeChat.onclick = () => toggleChat(false);

document.addEventListener("keydown", event => {
    if (event.key === "Escape") toggleChat(false);
});

const RecognitionAPI =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (RecognitionAPI) {

    const recognition = new RecognitionAPI();

    recognition.continuous = false;
    recognition.interimResults = false;

    let recording = false;

    microphone.onclick = () => {

        if (recording) {
            recognition.stop();
            return;
        }

        recognition.lang = hi ? "hi-IN" : "en-IN";

        try {
            recognition.start();
        } catch (error) {
            microphone.title = "Please try again";
        }
    };

    recognition.onstart = () => {
        recording = true;
        microphone.classList.add("recording");
        chatInput.placeholder = "Listening...";
    };

    recognition.onresult = event => {
        chatInput.value =
            event.results[0][0].transcript.slice(0,500);

        chatInput.focus();
    };

    recognition.onend = () => {
        recording = false;
        microphone.classList.remove("recording");
        chatInput.placeholder = "Ask about your laundry...";
    };

    recognition.onerror = event => {
        microphone.title = "Mic error: " + event.error;
        addMessage("Voice input unavailable: " + event.error, "error");
    };

} else {
    microphone.disabled = true;
    microphone.title = "Voice input requires a supported browser";
}


(function () {

    const micIcon = `
        <svg width="21" height="21"
             viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.8"
             stroke-linecap="round"
             stroke-linejoin="round">
            <rect x="9" y="2" width="6"
                  height="12" rx="3"/>
            <path d="M5 10v2a7 7 0 0 0 14 0v-2"/>
            <path d="M12 19v3M9 22h6"/>
        </svg>`;

    const sendIcon = `
        <svg width="21" height="21"
             viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2"
             stroke-linecap="round"
             stroke-linejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7"/>
        </svg>`;

    const expandIcon = `
        <svg width="18" height="18"
             viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.8">
            <path d="M8 3H3v5M16 3h5v5
                     M3 16v5h5M21 16v5h-5"/>
        </svg>`;

    const mic = document.getElementById("micBtn");
    const send = document.getElementById("chatSend");
    const expand = document.getElementById("chatExpand");
    const panel = document.getElementById("aiPanel");

    mic.innerHTML = micIcon;
    send.innerHTML = sendIcon;
    expand.innerHTML = expandIcon;

    expand.onclick = () => {
        const expanded = panel.classList.toggle("expanded");

        expand.title = expanded
            ? "Minimize chat" : "Expand chat";

        expand.setAttribute(
            "aria-label", expand.title
        );
    };

    const observer = new MutationObserver(() => {
        if (!send.disabled && send.textContent === "Send") {
            send.innerHTML = sendIcon;
        }
    });

    observer.observe(send, {
        childList: true,
        subtree: true
    });

    document.getElementById("chatInput")
        .addEventListener("keydown", event => {

        if (event.key === "Enter" &&
            !event.shiftKey &&
            !event.isComposing) {

            event.preventDefault();

            if (!send.disabled) {
                document.getElementById("chatForm")
                    .requestSubmit();
            }
        }
    });

})();


(function () {
    function updateChatIcon() {
        const launcher = document.getElementById("chatLauncher");

        if (!launcher) return;

        launcher.innerHTML = `
        <svg viewBox="0 0 100 100" width="46" height="46"
             xmlns="http://www.w3.org/2000/svg">

            <g stroke="#f6ce77" stroke-width="4"
               stroke-linecap="round">

                <path d="M50 6V17 M50 83V94"/>
                <path d="M6 50H17 M83 50H94"/>
                <path d="M19 19L27 27 M73 73L81 81"/>
                <path d="M19 81L27 73 M73 27L81 19"/>
            </g>

            <path d="M50 23 A27 27 0 0 0 29 67
                     L25 82 L44 76
                     A27 27 0 1 0 50 23Z"
                  fill="#f6ce77"/>

            <g fill="#315a3d">
                <circle cx="37" cy="49" r="4"/>
                <circle cx="50" cy="49" r="4"/>
                <circle cx="63" cy="49" r="4"/>
            </g>

        </svg>`;

        launcher.title = "Ask Dhoop AI";
        launcher.setAttribute("aria-label", "Open Dhoop AI");
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded", updateChatIcon
        );
    } else {
        updateChatIcon();
    }
})();



// Detect voice input
document.getElementById("micBtn")
    ?.addEventListener("click", () => {
        voiceInputMode = true;
    });

// Detect manual typing
chatInput.addEventListener("input", event => {
    if (event.isTrusted) {
        voiceInputMode = false;
    }
});

// Automatically speak voice-based responses
const originalAddMessage = addMessage;

addMessage = function (...args) {

    const result = originalAddMessage.apply(this, args);

    const isUser = args.some(arg =>
        arg === "user"
    );

    const isAssistant = args.some(arg =>
        ["bot", "assistant", "ai"].includes(arg)
    );

    if (!isUser && isAssistant && voiceInputMode) {

        voiceInputMode = false;

        const message = args.find(arg =>
            typeof arg === "string" &&
            !["bot", "assistant", "ai", "user"].includes(arg)
        );

        if (message) {
            Promise.resolve(speakAI(message))
                .catch(console.error);
        }
    }

    return result;
};

(function () {

    function initTypewriter() {

        const launcher = document.getElementById("chatLauncher");

        if (!launcher) return;
        if (document.getElementById("dhoopTypewriter")) return;

        const bubble = document.createElement("button");

        bubble.id = "dhoopTypewriter";
        bubble.type = "button";
        bubble.setAttribute("aria-label", "Ask me anything");

        bubble.innerHTML = `
            <span id="dhoopTypedText"></span>
            <span class="dhoopTypingCursor">|</span>
        `;

        document.body.appendChild(bubble);

        bubble.onclick = () => launcher.click();

        const text = document.getElementById("dhoopTypedText");

        const phrase = "Ask me anything about your laundry";

        let index = 0;

        function type() {

            text.textContent = phrase.slice(0, index);

            if (index < phrase.length) {

                index++;
                setTimeout(type, 95);

            } else {

                setTimeout(() => {
                    index = 0;
                    type();
                }, 3500);

            }
        }

        function updatePosition() {

            const rect = launcher.getBoundingClientRect();

            bubble.style.right =
                (window.innerWidth - rect.left + 16) + "px";

            bubble.style.bottom =
                (window.innerHeight - rect.bottom + 12) + "px";

            const panel = document.getElementById("aiPanel");

            bubble.hidden = panel
                ? panel.getClientRects().length > 0
                : false;
        }

        setInterval(updatePosition, 200);

        updatePosition();

        if (window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches) {
            text.textContent = phrase;
        } else {
            type();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded", initTypewriter
        );
    } else {
        initTypewriter();
    }

})();


(function () {

    function initTypewriter() {

        const launcher = document.getElementById("chatLauncher");

        if (!launcher) return;
        if (document.getElementById("dhoopTypewriter")) return;

        const bubble = document.createElement("button");

        bubble.id = "dhoopTypewriter";
        bubble.type = "button";
        bubble.setAttribute("aria-label", "Ask me anything");

        bubble.innerHTML = `
            <span id="dhoopTypedText"></span>
            <span class="dhoopTypingCursor">|</span>
        `;

        document.body.appendChild(bubble);

        bubble.onclick = () => launcher.click();

        const text = document.getElementById("dhoopTypedText");

        const phrase = "Ask me anything about your laundry";

        let index = 0;

        function type() {

            text.textContent = phrase.slice(0, index);

            if (index < phrase.length) {

                index++;
                setTimeout(type, 95);

            } else {

                setTimeout(() => {
                    index = 0;
                    type();
                }, 3500);

            }
        }

        function updatePosition() {

            const rect = launcher.getBoundingClientRect();

            bubble.style.right =
                (window.innerWidth - rect.left + 16) + "px";

            bubble.style.bottom =
                (window.innerHeight - rect.bottom + 12) + "px";

            const panel = document.getElementById("aiPanel");

            bubble.hidden = panel
                ? panel.getClientRects().length > 0
                : false;
        }

        setInterval(updatePosition, 200);

        updatePosition();

        if (window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches) {
            text.textContent = phrase;
        } else {
            type();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded", initTypewriter
        );
    } else {
        initTypewriter();
    }

})();

