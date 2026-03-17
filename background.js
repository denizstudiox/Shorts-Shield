let isEnabled = true;

// Initialize state
chrome.storage.local.get(['blockerEnabled'], (result) => {
  isEnabled = result.blockerEnabled !== false;
});

// Listen for updates from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "updateState") {
    isEnabled = request.enabled;
  }
});

chrome.webNavigation.onBeforeNavigate.addListener(
  (details) => {
    // Only redirect main frame navigations, and only if blocker is enabled
    if (!isEnabled || details.frameId !== 0) return;

    const url = new URL(details.url);
    if (url.pathname.startsWith('/shorts/')) {
      const videoId = url.pathname.replace('/shorts/', '');
      if (videoId) {
        const newUrl = `https://www.youtube.com/watch?v=${videoId}`;
        chrome.tabs.update(details.tabId, { url: newUrl });
      } else {
        chrome.tabs.update(details.tabId, { url: 'https://www.youtube.com' });
      }
    }
  },
  { url: [{ hostContains: 'youtube.com', pathContains: '/shorts/' }] }
);
