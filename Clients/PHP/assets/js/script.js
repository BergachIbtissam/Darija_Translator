
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS
    const sourceText = document.getElementById("sourceText");
    const sourceLanguage = document.getElementById("sourceLanguage");

    const username = document.getElementById("username");
    const password = document.getElementById("password");

    const loginBtn = document.getElementById("loginBtn");
    const translateBtn = document.getElementById("translateBtn");
    const micBtn = document.getElementById("micBtn");
    const speakBtn = document.getElementById("speakBtn");

    const authStatus = document.getElementById("authStatus");
    const result = document.getElementById("result");
    const translationError = document.getElementById("translationError");
    const voiceStatus = document.getElementById("voiceStatus");

    let authenticated = false;
    let recognition = null;
    let isRecording = false;
    let autoTranslateAfterVoice = false;
    let recognizedText = "";

    // AUTHENTICATION

    loginBtn.addEventListener("click", async () => {

        const user = username.value.trim();
        const pass = password.value;

        if (!user || !pass) {
            authStatus.textContent = "Please enter username and password.";
            authStatus.style.color = "red";
            authenticated = false;
            return;
        }

        loginBtn.disabled = true;
        loginBtn.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Authenticating...';

        try {

            const formData = new FormData();

            formData.append("action", "authenticate");
            formData.append("username", user);
            formData.append("password", pass);

            const response = await fetch("index.php", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || "Authentication failed.");
            }

            authenticated = true;

            authStatus.textContent = data.message;
            authStatus.style.color = "green";

        } catch (error) {

            authenticated = false;
            authStatus.textContent = error.message;
            authStatus.style.color = "red";

        } finally {

            loginBtn.disabled = false;
            loginBtn.innerHTML =
                '<i class="fa-solid fa-right-to-bracket"></i> Authenticate';

        }

    });

    // INVALIDATE AUTHENTICATION WHEN CREDENTIALS CHANGE

    username.addEventListener("input", () => {
        authenticated = false;
        authStatus.textContent = "Please authenticate again.";
        authStatus.style.color = "orange";
    });

    password.addEventListener("input", () => {
        authenticated = false;
        authStatus.textContent = "Please authenticate again.";
        authStatus.style.color = "orange";
    });

    // TEXT-TO-SPEECH: READ DARIJA TRANSLATION

    function speakTranslation() {

        const text = result.textContent.trim();

        if (!text || text === "Your translation will appear here") {
            return;
        }

        if (!("speechSynthesis" in window)) {
            voiceStatus.textContent =
                "Speech synthesis is not supported by this browser.";
            return;
        }

        // Stop previous audio
        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(text);

        speech.lang = "ar-MA";
        speech.rate = 0.9;
        speech.pitch = 1;

        speech.onstart = () => {
            voiceStatus.textContent = "🔊 Playing Darija translation...";
        };

        speech.onend = () => {
            voiceStatus.textContent = "Audio finished.";
        };

        speech.onerror = () => {
            voiceStatus.textContent = "Unable to play the audio.";
        };

        window.speechSynthesis.speak(speech);
    }

    // TRANSLATION

    async function translateText(playAudio = false) {

        translationError.textContent = "";

        if (!authenticated) {
            translationError.textContent = "Please authenticate first.";
            return;
        }

        const text = sourceText.value.trim();

        if (!text) {
            translationError.textContent =
                "Please enter a text to translate.";
            return;
        }

        translateBtn.disabled = true;

        translateBtn.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Translating...';

        try {

            const formData = new FormData();

            formData.append("action", "translate");
            formData.append("text", text);
            formData.append("sourceLanguage", sourceLanguage.value);
            formData.append("username", username.value.trim());
            formData.append("password", password.value);

            const response = await fetch("index.php", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {

                if (response.status === 401 || response.status === 403) {
                    authenticated = false;
                }

                throw new Error(data.error || "Translation failed.");
            }

            result.textContent = data.translation;
            result.dir = "rtl";

            // Automatically read translation after voice input
            if (playAudio) {
                speakTranslation();
            }

        } catch (error) {

            translationError.textContent = error.message;

        } finally {

            translateBtn.disabled = false;

            translateBtn.innerHTML =
                '<i class="fa-solid fa-language"></i> Translate to Darija';

        }

    }

    // MANUAL TRANSLATION

    translateBtn.addEventListener("click", () => {
        translateText(false);
    });

    // SPEECH-TO-TEXT: MICROPHONE



// SPEECH-TO-TEXT: MICROPHONE

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {

        recognition = new SpeechRecognition();

        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            isRecording = true;
            recognizedText = "";

            micBtn.innerHTML = '<i class="fa-solid fa-stop"></i>';
            voiceStatus.textContent = "🎤 Listening... Speak now.";

            console.log("1. Recognition started");
        };

        recognition.onaudiostart = () => {
            console.log("2. Audio capture started");
        };

        recognition.onsoundstart = () => {
            console.log("3. Sound detected by browser");
        };

        recognition.onspeechstart = () => {
            console.log("4. Speech detected!");
            voiceStatus.textContent = "I can hear you...";
        };

        recognition.onspeechend = () => {
            console.log("5. Speech ended");
        };

        recognition.onsoundend = () => {
            console.log("6. Sound ended");
        };

        recognition.onresult = (event) => {
            let transcript = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }

            recognizedText = transcript.trim();
            sourceText.value = recognizedText;

            console.log("7. Recognized text:", recognizedText);

            voiceStatus.textContent = "Recognized: " + recognizedText;
        };

        recognition.onerror = (event) => {
            console.error("========== SPEECH ERROR ==========");
            console.error("Error code:", event.error);
            console.error("Error message:", event.message);
            console.error("Event:", event);
            console.error("==================================");

            const errors = {
                "no-speech": "No speech detected. The recognition service received no speech.",
                "not-allowed": "Microphone permission denied.",
                "audio-capture": "No microphone found or microphone unavailable.",
                "network": "Network error. Check your Internet connection.",
                "service-not-allowed": "Speech recognition service unavailable.",
                "language-not-supported": "Selected language is not supported.",
                "aborted": "Recording cancelled."
            };

            voiceStatus.textContent =
                errors[event.error] || "Unknown error: " + event.error;

            autoTranslateAfterVoice = false;
        };

        recognition.onend = () => {
            isRecording = false;

            micBtn.innerHTML = '<i class="fa-solid fa-microphone"></i>';

            console.log("8. Recognition ended");
            console.log("Final recognized text:", recognizedText);

            if (autoTranslateAfterVoice && recognizedText.trim()) {
                autoTranslateAfterVoice = false;
                translateText(true);
            } else if (!recognizedText.trim()) {
                voiceStatus.textContent =
                    "No speech detected. Please try again.";
            }
        };

        micBtn.addEventListener("click", () => {

            if (isRecording) {
                recognition.stop();
                voiceStatus.textContent = "Stopping recording...";
            } else {
                recognizedText = "";
                sourceText.value = "";
                autoTranslateAfterVoice = true;

                recognition.lang =
                    sourceLanguage.value === "French" ? "fr-FR" : "en-US";

                console.log("Selected recognition language:", recognition.lang);
                console.log("Starting speech recognition...");

                try {
                    recognition.start();
                } catch (error) {
                    autoTranslateAfterVoice = false;

                    console.error("START ERROR:", error.name);
                    console.error("START MESSAGE:", error.message);

                    voiceStatus.textContent =
                        error.name + ": " + error.message;
                }
            }
        });

    } else {
        micBtn.disabled = true;
        voiceStatus.textContent =
            "Speech recognition is not supported by this browser.";
        console.error("SpeechRecognition API is not supported.");
    }


    // CLEAR

    document.getElementById("clearBtn").addEventListener("click", () => {

        sourceText.value = "";
        result.textContent = "Your translation will appear here";
        result.dir = "ltr";

        translationError.textContent = "";
        voiceStatus.textContent = "";

        recognizedText = "";

        if (isRecording && recognition) {
            autoTranslateAfterVoice = false;
            recognition.abort();
        }

        window.speechSynthesis.cancel();

    });

    // COPY

    document.getElementById("copyBtn").addEventListener("click", async () => {

        const text = result.textContent.trim();

        if (!text || text === "Your translation will appear here") return;

        try {
            await navigator.clipboard.writeText(text);
        } catch (error) {
            console.error("Copy error:", error);
        }

    });

    // SHARE

    document.getElementById("shareBtn").addEventListener("click", async () => {

        const text = result.textContent.trim();

        if (!text || text === "Your translation will appear here") return;

        if (navigator.share) {

            try {
                await navigator.share({ text });
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error(error);
                }
            }

        } else {

            await navigator.clipboard.writeText(text);

        }

    });

    // SPEAK / STOP AUDIO

    speakBtn.addEventListener("click", () => {

        if (window.speechSynthesis.speaking) {

            window.speechSynthesis.cancel();
            voiceStatus.textContent = "Audio stopped.";

        } else {

            speakTranslation();

        }

    });

});
