
const sourceText = document.getElementById("sourceText");
const result = document.getElementById("result");

const sourceLanguage =
    document.getElementById("sourceLanguage");

const translateBtn =
    document.getElementById("translateBtn");

const micBtn = document.getElementById("micBtn");
const speakBtn = document.getElementById("speakBtn");
const copyBtn = document.getElementById("copyBtn");
const shareBtn = document.getElementById("shareBtn");
const favoriteBtn = document.getElementById("favoriteBtn");
const clearBtn = document.getElementById("clearBtn");

// status = document.getElementById("status");
const voiceStatus = document.getElementById("voiceStatus");

// =================================
// AUTHENTICATION
// =================================

let credentials = null;

const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const authStatus = document.getElementById("authStatus");



loginBtn.addEventListener("click", () => {

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {
        authStatus.textContent =
            "Please enter username and password.";
        return;
    }

    credentials = btoa(username + ":" + password);


});

const API_URL =
    "http://localhost:8080/TranslatorDarija/TranslatorDarija/api/translator/translate";

let selectedFromPage = false;
let lastSelectionId = null;
let lastTranslation = "";


// =================================
// TEXT TRANSLATION
// =================================


async function translateText(options = {}) {

    const text = sourceText.value.trim();

    if (!text) {
        result.textContent = "Please enter some text.";
        return;
    }

    // Check authentication
    if (!credentials) {
        authStatus.textContent = "Please login first.";
        result.textContent = "Authentication required.";
        return;
    }

    translateBtn.disabled = true;
    result.textContent = "Translating...";
    status.textContent = "";

    try {

        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Accept": "text/plain",
                "Authorization": `Basic ${credentials}`
                //"Authorization": `Basic ${btoa(username + ":" + password)}`
            },

            body: JSON.stringify({
                text: text,
                sourceLanguage: sourceLanguage.value,
                targetLanguage: "Moroccan Darija (Arabic script)"
            })
        });

        const translation = await response.text();

        if (!response.ok) {
            throw new Error(
                `HTTP ${response.status}: ${translation}`
            );
        }

        if (!translation.trim()) {
            throw new Error("The translation is empty.");
        }

        lastTranslation = translation;
        result.textContent = translation;

        if (selectedFromPage) {

            const insertion =
                await chrome.runtime.sendMessage({
                    action: "sendTranslationToPage",
                    translation: translation
                });

            if (!insertion || !insertion.success) {
                throw new Error(
                    insertion?.error ||
                    "Unable to replace selected text."
                );
            }

            selectedFromPage = false;
        }

        status.textContent = "Translation completed!";

        if (options.speak) {
            speakTranslation();
        }

    } catch (error) {

        console.error("Translation error:", error);

        result.textContent =
            "Translation error: " + error.message;

        status.textContent = "Translation failed.";

    } finally {

        translateBtn.disabled = false;
    }
}



translateBtn.addEventListener("click", () => {

    translateText();

});


// =================================
// LOAD SELECTED WEBPAGE TEXT
// =================================

async function loadSelectedText() {

    try {

        const data = await chrome.storage.session.get([

            "selectedText",
            "selectionId"

        ]);

        if (
            data.selectedText &&
            data.selectionId !== lastSelectionId
        ) {

            lastSelectionId = data.selectionId;

            sourceText.value = data.selectedText;

            selectedFromPage = true;

            // Automatically translate selected text

            translateText();

        }

    } catch (error) {

        console.error("Loading selection error:", error);

    }

}


// Detect every new selection

chrome.storage.onChanged.addListener((changes, area) => {

    if (
        area === "session" &&
        changes.selectionId
    ) {

        loadSelectedText();

    }

});


// =================================
// 3. SPEECH TO TEXT + VOICE TO VOICE
// =================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;
let finalTranscript = "";
let silenceTimer = null;

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    // Recognition configuration
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    // Recognition starts
    recognition.onstart = () => {

        isListening = true;
        finalTranscript = "";

        micBtn.classList.add("listening");

        voiceStatus.textContent =
            "Listening... Speak now.";

        console.log("Microphone started");
    };

    // Receive speech
    recognition.onresult = (event) => {

        let interimTranscript = "";

        for (let i = event.resultIndex;
             i < event.results.length;
             i++) {

            const transcript =
                event.results[i][0].transcript;

            if (event.results[i].isFinal) {

                finalTranscript += transcript + " ";

            } else {

                interimTranscript += transcript;
            }
        }

        // Display recognized words while speaking
        sourceText.value =
            finalTranscript + interimTranscript;

        if (sourceText.value.trim()) {

            voiceStatus.textContent =
                "Speech detected...";

            // Reset silence timer
            clearTimeout(silenceTimer);

            silenceTimer = setTimeout(() => {

                if (isListening) {
                    recognition.stop();
                }

            }, 1800);
        }
    };

    // Recognition errors
    recognition.onerror = (event) => {

        console.error(
            "Speech recognition error:",
            event.error
        );

        const errors = {

            "not-allowed":
                "Microphone permission denied.",

            "service-not-allowed":
                "Speech recognition service is not allowed.",

            "no-speech":
                "No speech detected. Please speak closer to the microphone.",

            "audio-capture":
                "Microphone not detected.",

            "network":
                "Network error. Check your Internet connection.",

            "aborted":
                "Speech recognition stopped."
        };

        voiceStatus.textContent =
            errors[event.error] ||
            "Speech error: " + event.error;
    };

    // Recognition ends
    recognition.onend = () => {

        isListening = false;

        clearTimeout(silenceTimer);

        micBtn.classList.remove("listening");

        const text = sourceText.value.trim();

        if (text.length > 0) {

            voiceStatus.textContent =
                "Speech recognized! Translating...";

            // Automatically translate and read aloud
            translateText({ speak: true });

        } else {

            voiceStatus.textContent =
                "No speech detected. Please try again.";
        }
    };

} else {

    micBtn.disabled = true;

    voiceStatus.textContent =
        "Speech recognition is not supported.";
}


// Start microphone
micBtn.addEventListener("click", async () => {

    if (!recognition) return;

    if (isListening) {

        recognition.stop();
        return;
    }

    try {

        const permission =
            await navigator.permissions.query({
                name: "microphone"
            });

        if (permission.state !== "granted") {

            chrome.tabs.create({
                url: chrome.runtime.getURL(
                    "permission.html"
                )
            });

            voiceStatus.textContent =
                "Please authorize the microphone.";

            return;
        }

        // Stop previous audio
        window.speechSynthesis.cancel();

        // Choose recognition language
        recognition.lang =
            sourceLanguage.value === "French"
                ? "fr-FR"
                : "en-US";

        voiceStatus.textContent =
            "Starting microphone...";

        recognition.start();

    } catch (error) {

        console.error("Microphone error:", error);

        voiceStatus.textContent =
            "Microphone error: " + error.message;
    }
});



// =================================
// TEXT TO SPEECH
// =================================

function speakTranslation() {

    const text = lastTranslation;

    if (!text) {

        status.textContent = "No translation to read.";

        return;

    }


    // Stop previous reading

    window.speechSynthesis.cancel();


    const utterance =
        new SpeechSynthesisUtterance(text);


    // Moroccan Arabic language

    utterance.lang = "ar-MA";

    utterance.rate = 0.9;

    utterance.pitch = 1;


    // Find an Arabic voice

    const voices = window.speechSynthesis.getVoices();

    const arabicVoice = voices.find(voice =>

        voice.lang.toLowerCase() === "ar-ma"

    ) || voices.find(voice =>

        voice.lang.toLowerCase().startsWith("ar")

    );


    if (arabicVoice) {

        utterance.voice = arabicVoice;

    }


    utterance.onstart = () => {

        status.textContent = "Reading translation...";

    };


    utterance.onend = () => {

        status.textContent = "Reading completed.";

    };


    utterance.onerror = (event) => {

        status.textContent =
            "Speech error: " + event.error;

    };


    window.speechSynthesis.speak(utterance);

}


// Read aloud button

speakBtn.addEventListener("click", () => {

    speakTranslation();

});


// Load available voices

window.speechSynthesis.getVoices();

window.speechSynthesis.addEventListener(
    "voiceschanged",
    () => {
        window.speechSynthesis.getVoices();
    }
);


// =================================
// COPY TRANSLATION
// =================================

copyBtn.addEventListener("click", async () => {

    if (!lastTranslation) {

        status.textContent = "No translation to copy.";

        return;

    }

    try {

        await navigator.clipboard.writeText(lastTranslation);

        status.textContent = "Translation copied!";

    } catch (error) {

        status.textContent = "Unable to copy translation.";

    }

});




// =================================
// CLEAR TEXT
// =================================

clearBtn.addEventListener("click", () => {

    // Stop microphone

    if (recognition && isListening) {

        recognition.stop();

    }


    // Stop audio reading

    window.speechSynthesis.cancel();


    // Clear source

    sourceText.value = "";


    // Clear result

    result.textContent =
        "Your translation will appear here...";


    lastTranslation = "";

    selectedFromPage = false;


    // Reset messages

    status.textContent = "";

    voiceStatus.textContent = "";


    // Reset favorite icon

    favoriteBtn.innerHTML =
        '<i class="fa-regular fa-star"></i>';

});


// =================================
// MANUAL TEXT INPUT
// =================================

sourceText.addEventListener("input", () => {

    selectedFromPage = false;

});


// =================================
// 10. HELP
// =================================

document.getElementById("helpBtn")
    .addEventListener("click", () => {

        alert(

            "Darija Translator\n\n" +

            "1. Select English or French.\n\n" +

            "2. Enter text or click the microphone.\n\n" +

            "3. Translate the text into Moroccan Darija.\n\n" +

            "4. Click the speaker to listen to the translation.\n\n" +

            "5. Use Copy, Share or Favorites.\n\n" +

            "Voice-to-Voice: Speak in English or French. " +

            "The application will automatically translate " +

            "and read the Darija translation."

        );

    });


// =================================
// INITIALIZATION
// =================================

window.speechSynthesis.getVoices();

loadSelectedText();
