document.addEventListener('DOMContentLoaded', () => {
    const toggleSwitch = document.getElementById('toggleBlocker');

    // Load current state
    chrome.storage.local.get(['blockerEnabled'], (result) => {
        // Default to true if entirely unset
        const isEnabled = result.blockerEnabled !== false;
        toggleSwitch.checked = isEnabled;
    });

    // Handle toggle
    toggleSwitch.addEventListener('change', () => {
        const isEnabled = toggleSwitch.checked;

        // Save to storage
        chrome.storage.local.set({ blockerEnabled: isEnabled }, () => {
            // Notify background script
            chrome.runtime.sendMessage({ action: "updateState", enabled: isEnabled });

            // Notify active tab to reload or disconnect observer
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0] && tabs[0].url && tabs[0].url.includes('youtube.com')) {
                    // Send message to content script
                    chrome.tabs.sendMessage(tabs[0].id, { action: "updateState", enabled: isEnabled });

                    // Force a reload so YouTube brings back the hidden UI (or removes it cleanly)
                    chrome.tabs.reload(tabs[0].id);
                }
            });
        });
    });
});
