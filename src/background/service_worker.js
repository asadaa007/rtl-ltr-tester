import { getSettings, setSettings } from "../lib/storage.js";

const RESTRICTED_PATTERNS = [
  /^chrome:\/\//i,
  /^chrome-extension:\/\//i,
  /^chrome-untrusted:\/\//i,
  /^edge:\/\//i,
  /^about:/i,
  /^devtools:\/\//i,
  /^view-source:/i,
  /^https?:\/\/chrome\.google\.com\/webstore/i,
  /^https?:\/\/chromewebstore\.google\.com/i
];

function isRestrictedUrl(url) {
  if (!url) return true;
  return RESTRICTED_PATTERNS.some((pattern) => pattern.test(url));
}

function getActiveTab() {
  return new Promise((resolve, reject) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(tabs && tabs[0] ? tabs[0] : null);
    });
  });
}

function insertCss(tabId) {
  return new Promise((resolve, reject) => {
    chrome.scripting.insertCSS(
      { target: { tabId }, files: ["src/content/injected.css"] },
      () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve();
      }
    );
  });
}

function loadContentScript(tabId) {
  return new Promise((resolve, reject) => {
    chrome.scripting.executeScript(
      { target: { tabId }, files: ["src/content/injected.js"] },
      () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve();
      }
    );
  });
}

function runApply(tabId, mode, highlight) {
  return new Promise((resolve, reject) => {
    chrome.scripting.executeScript(
      {
        target: { tabId },
        func: (m, h) => window.__rtlLtrTester && window.__rtlLtrTester.apply(m, h),
        args: [mode, highlight]
      },
      (results) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve(results && results[0] ? results[0].result : null);
      }
    );
  });
}

function runReset(tabId) {
  return new Promise((resolve, reject) => {
    chrome.scripting.executeScript(
      {
        target: { tabId },
        func: () => window.__rtlLtrTester && window.__rtlLtrTester.reset()
      },
      (results) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve(results && results[0] ? results[0].result : null);
      }
    );
  });
}

function setBadge(text, tabId) {
  try {
    chrome.action.setBadgeText({ text, tabId }, () => {
      if (chrome.runtime.lastError) {
        // Badge is best-effort; ignore failures here.
      }
    });
    if (text) {
      chrome.action.setBadgeBackgroundColor({ color: "#ff3b30", tabId }, () => {
        if (chrome.runtime.lastError) {
          // Ignore — non-critical.
        }
      });
    }
  } catch (err) {
    // Ignore — badge is non-critical.
  }
}

async function applyToTab(tab, mode, highlight) {
  if (!tab || !tab.id) {
    return { ok: false, reason: "No active tab found." };
  }
  if (isRestrictedUrl(tab.url)) {
    return { ok: false, reason: "Can't run on this page." };
  }

  try {
    await insertCss(tab.id);
    await loadContentScript(tab.id);
    const result = await runApply(tab.id, mode, highlight);
    setBadge("", tab.id);
    return { ok: true, result };
  } catch (err) {
    setBadge("!", tab.id);
    return { ok: false, reason: "Can't run on this page." };
  }
}

async function resetTab(tab) {
  if (!tab || !tab.id) {
    return { ok: false, reason: "No active tab found." };
  }
  if (isRestrictedUrl(tab.url)) {
    return { ok: false, reason: "Can't run on this page." };
  }

  try {
    await loadContentScript(tab.id);
    const result = await runReset(tab.id);
    setBadge("", tab.id);
    return { ok: true, result };
  } catch (err) {
    return { ok: false, reason: "Can't run on this page." };
  }
}

async function toggleDirectionForActiveTab() {
  try {
    const settings = await getSettings();
    const nextMode = settings.mode === "rtl" ? "ltr" : "rtl";
    await setSettings({ mode: nextMode });

    const tab = await getActiveTab();
    await applyToTab(tab, nextMode, settings.highlight);
  } catch (err) {
    // The command handler must never throw back into the browser.
    console.warn("RTL/LTR Layout Tester: toggle command failed", err);
  }
}

chrome.commands.onCommand.addListener((command) => {
  if (command === "toggle-direction") {
    toggleDirectionForActiveTab();
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== "object") {
    return false;
  }

  if (message.type === "apply-to-active-tab") {
    getActiveTab()
      .then((tab) => applyToTab(tab, message.mode, message.highlight))
      .then((outcome) => sendResponse(outcome))
      .catch((err) => sendResponse({ ok: false, reason: err.message || "Unknown error." }));
    return true;
  }

  if (message.type === "reset-active-tab") {
    getActiveTab()
      .then((tab) => resetTab(tab))
      .then((outcome) => sendResponse(outcome))
      .catch((err) => sendResponse({ ok: false, reason: err.message || "Unknown error." }));
    return true;
  }

  return false;
});
