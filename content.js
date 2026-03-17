let isEnabled = true;
let styleElement = null;

// The True Fix: Back to display: none now that the background.js iframe loop bug is fixed!
// This instantly and cleanly removes Shorts and leaves NO huge gaps on the page.
const injectCSS = () => {
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = 'shorts-blocker-styles';
    styleElement.textContent = `
      /* 1. Core Shorts Elements */
      ytd-reel-shelf-renderer,
      ytm-shorts-lockup-view-model-v2,
      ytm-shorts-lockup-view-model,
      ytd-reel-item-renderer {
         display: none !important;
      }

      /* 2. Hide entire Grid Shelves and Item Sections if they contain a Short */
      grid-shelf-view-model:has(ytm-shorts-lockup-view-model-v2),
      grid-shelf-view-model:has(ytm-shorts-lockup-view-model),
      grid-shelf-view-model:has(a[href^="/shorts"]) {
         display: none !important;
      }

      ytd-item-section-renderer:has(grid-shelf-view-model:has(a[href^="/shorts"])),
      ytd-item-section-renderer:has(grid-shelf-view-model:has(ytm-shorts-lockup-view-model)),
      ytd-item-section-renderer:has(grid-shelf-view-model:has(ytm-shorts-lockup-view-model-v2)) {
         display: none !important;
      }

      /* 3. Hide Rich Sections (HomePage Dividers) containing Shorts */
      ytd-rich-section-renderer:has(a[href^="/shorts"]),
      ytd-rich-section-renderer:has(yt-icon[icon="yt-sys-icons:shorts"]) {
         display: none !important;
      }

      /* 4. Hide Individual Rich Items (HomePage Grid elements) containing Shorts */
      ytd-rich-item-renderer:has(ytm-shorts-lockup-view-model-v2),
      ytd-rich-item-renderer:has(ytm-shorts-lockup-view-model),
      ytd-rich-item-renderer:has(a[href^="/shorts"]) {
         display: none !important;
      }

      /* 5. Hide Sidebar/Guide navigation items for Shorts */
      ytd-guide-entry-renderer:has(a[href^="/shorts"]),
      ytd-mini-guide-entry-renderer:has(a[href^="/shorts"]),
      ytd-guide-entry-renderer:has(a[title="Shorts"]),
      ytd-mini-guide-entry-renderer:has(a[title="Shorts"]) {
         display: none !important;
      }

      /* 6. Tabs can safely be display: none */
      yt-tab-shape[tab-title="Shorts"] {
        display: none !important;
      }

      /* 7. Hide ordinary video rows that somehow render a Short */
      ytd-video-renderer:has(a[href^="/shorts"]),
      ytd-grid-video-renderer:has(a[href^="/shorts"]),
      ytd-compact-video-renderer:has(a[href^="/shorts"]) {
         display: none !important;
      }

      /* 8. Extra cleanup for specific shelf wrappers mentioned in user request */
      yt-shelf-header-layout:has(.yt-shelf-header-layout__title),
      ytd-item-section-renderer:has(yt-shelf-header-layout) {
         /* Only hide if we are sure it's the shorts header. We can't do pure CSS text matching flawlessly, 
            but if a shelf contains a shorts lockup, rule 2 usually catches the whole section. */
      }
      
      /* Target the explicit wrapper class if it's the Shorts shelf */
      grid-shelf-view-model:has(ytd-reel-item-renderer) {
          display: none !important;
      }
    `;
    document.documentElement.appendChild(styleElement);
  }
};

const removeCSS = () => {
  if (styleElement) {
    styleElement.remove();
    styleElement = null;
  }
};

// Initialize by checking storage
chrome.storage.local.get(['blockerEnabled'], (result) => {
  isEnabled = result.blockerEnabled !== false;

  if (isEnabled) {
    injectCSS();
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "updateState") {
    isEnabled = request.enabled;
    if (isEnabled) {
      injectCSS();
    } else {
      removeCSS();
    }
  }
});
