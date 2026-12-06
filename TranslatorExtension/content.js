
(() => {

    // Éviter plusieurs initialisations du même script
    if (window.__translatorDarijaInitialized) {
        console.log("Translator Darija already initialized.");
        return;
    }

    window.__translatorDarijaInitialized = true;

    console.log("Translator Darija content.js loaded!");

    let savedRange = null;

    // Sauvegarder la position du texte sélectionné
    function saveSelection() {

        const selection = window.getSelection();

        if (
            selection &&
            !selection.isCollapsed &&
            selection.rangeCount > 0
        ) {
            savedRange = selection.getRangeAt(0).cloneRange();
        }
    }

    // Sauvegarder la sélection
    document.addEventListener("mouseup", saveSelection, true);
    document.addEventListener("keyup", saveSelection, true);
    document.addEventListener("contextmenu", saveSelection, true);

    // Recevoir la traduction
    chrome.runtime.onMessage.addListener(
        (message, sender, sendResponse) => {

            if (message.action !== "insertTranslation") {
                return;
            }

            try {

                if (
                    !savedRange ||
                    !savedRange.startContainer.isConnected ||
                    !savedRange.endContainer.isConnected
                ) {
                    throw new Error(
                        "Selection unavailable. Please select the text again."
                    );
                }

                // Créer le texte traduit
                const translatedText = document.createTextNode(
                    message.translation
                );

                // Remplacer la sélection
                savedRange.deleteContents();
                savedRange.insertNode(translatedText);

                // Nettoyer
                savedRange = null;
                window.getSelection()?.removeAllRanges();

                sendResponse({ success: true });

            } catch (error) {

                console.error("Insertion error:", error);

                sendResponse({
                    success: false,
                    error: error.message
                });
            }

        }
    );

})();
