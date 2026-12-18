(function () {

    let audioContext;
    let soundEnabled = false;

    const panel = document.getElementById("smartAlertPanel");
    if (!panel) return;

    const controls = document.createElement("div");
    controls.className = "notification-controls";

    controls.innerHTML = `
        <button id="enableSound" type="button">
            Enable alert sound
        </button>
        <button id="enableNotifications" type="button">
            Enable notifications
        </button>
        <button id="testAlarm" type="button">
            Test alarm
        </button>
    `;

    panel.appendChild(controls);

    async function unlockAudio() {
        const AudioAPI =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioAPI) return false;

        audioContext = audioContext || new AudioAPI();

        await audioContext.resume();

        soundEnabled = audioContext.state === "running";
        return soundEnabled;
    }

    window.playLaundryAlarm = function () {

        if (!soundEnabled || !audioContext) return;

        for (let i = 0; i < 4; i++) {

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            const start = audioContext.currentTime + i * 0.5;

            oscillator.type = "sine";
            oscillator.frequency.value = i % 2 ? 650 : 880;

            gain.gain.setValueAtTime(0.15, start);
            gain.gain.exponentialRampToValueAtTime(
                0.001, start + 0.3
            );

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start(start);
            oscillator.stop(start + 0.35);
        }
    };

    window.showLaundryNotification = function(title, message) {

        if ("Notification" in window &&
            Notification.permission === "granted") {

            try {
                new Notification(title, {
                    body: message,
                    tag: "dhoopmeter-weather-alert"
                });
            } catch (error) {
                console.warn(error);
            }
        }
    };

    document.getElementById("enableSound").onclick =
        async function () {

            if (await unlockAudio()) {
                this.textContent = "Sound enabled";
                playLaundryAlarm();
            }
        };

    document.getElementById("enableNotifications").onclick =
        async function () {

            if (!("Notification" in window)) {
                this.textContent = "Not supported";
                return;
            }

            const permission =
                await Notification.requestPermission();

            this.textContent = permission === "granted"
                ? "Notifications enabled"
                : "Permission not granted";
        };

    document.getElementById("testAlarm").onclick =
        async function () {

            await unlockAudio();
            playLaundryAlarm();

            showLaundryNotification(
                "DhoopMeter - Test Alert",
                "Your laundry warning system is working."
            );
        };

})();
