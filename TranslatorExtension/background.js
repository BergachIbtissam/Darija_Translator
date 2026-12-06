chrome.runtime.onInstalled.addListener(() => {

    chrome.contextMenus.removeAll(() => {

        chrome.contextMenus.create({
            id: "translate-darija",
            title: "Translate to Darija",
            contexts: ["selection"]
        });

    });

});


// Clic sur Translate to Darija
chrome.contextMenus.onClicked.addListener((info, tab) => {

    if (info.menuItemId !== "translate-darija" || !tab.id) {
        return;
    }

    // Ouvrir le panneau directement pendant le geste utilisateur
    const panelPromise = chrome.sidePanel.open({
        windowId: tab.windowId
    });

    // Enregistrer la sélection
    (async () => {

        try {

            await chrome.storage.session.set({
                selectedText: info.selectionText || "",
                tabId: tab.id,
                selectionId: Date.now()
            });

            await panelPromise;

        } catch (error) {

            console.error("Side panel error:", error);

        }

    })();

});


// Envoyer la traduction vers la page Web
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    if (message.action !== "sendTranslationToPage") {
        return;
    }

    (async () => {

        try {

            const data = await chrome.storage.session.get("tabId");
            const tabId = data.tabId;

            if (tabId === undefined) {
                throw new Error("No active tab found.");
            }

            if (!message.translation) {
                throw new Error("Translation is empty.");
            }

            // Vérifier que l'onglet existe
            await chrome.tabs.get(tabId);

            sendResponse({
                success: true
            });

        } catch (error) {

            console.error("Communication error:", error);

            sendResponse({
                success: false,
                error: error.message
            });

        }

    })();

    return true;

});
