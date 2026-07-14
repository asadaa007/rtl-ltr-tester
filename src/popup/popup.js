import { getSettings, setSettings } from "../lib/storage.js";

const modeLtrBtn = document.getElementById("mode-ltr");
const modeRtlBtn = document.getElementById("mode-rtl");
const highlightToggle = document.getElementById("highlight-toggle");
const resetBtn = document.getElementById("reset-btn");
const statusMessage = document.getElementById("status-message");
const shortcutHint = document.getElementById("shortcut-hint");

let currentSettings = { mode: "ltr", highlight: true };

function setStatus(text, isError) {
  statusMessage.textContent = text || "";
  statusMessage.classList.toggle("status-error", Boolean(isError));
}

function renderSettings() {
  modeLtrBtn.classList.toggle("is-active", currentSettings.mode === "ltr");
  modeLtrBtn.setAttribute("aria-pressed", String(currentSettings.mode === "ltr"));
  modeRtlBtn.classList.toggle("is-active", currentSettings.mode === "rtl");
  modeRtlBtn.setAttribute("aria-pressed", String(currentSettings.mode === "rtl"));
  highlightToggle.checked = currentSettings.highlight;
}

function sendToBackground(message) {
  return new Promise((resolve) => {
    try {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, reason: chrome.runtime.lastError.message });
          return;
        }
        resolve(response || { ok: false, reason: "No response from background." });
      });
    } catch (err) {
      resolve({ ok: false, reason: err.message || "Unknown error." });
    }
  });
}

async function applyCurrentSettings() {
  const outcome = await sendToBackground({
    type: "apply-to-active-tab",
    mode: currentSettings.mode,
    highlight: currentSettings.highlight
  });

  if (!outcome.ok) {
    setStatus(outcome.reason || "Can't run on this page.", true);
    return;
  }

  setStatus("");
}

async function handleModeChange(mode) {
  if (mode === currentSettings.mode) return;
  currentSettings = { ...currentSettings, mode };
  renderSettings();

  try {
    await setSettings({ mode });
  } catch (err) {
    setStatus("Could not save settings.", true);
    return;
  }

  await applyCurrentSettings();
}

async function handleHighlightChange(highlight) {
  currentSettings = { ...currentSettings, highlight };

  try {
    await setSettings({ highlight });
  } catch (err) {
    setStatus("Could not save settings.", true);
    return;
  }

  await applyCurrentSettings();
}

async function handleReset() {
  const outcome = await sendToBackground({ type: "reset-active-tab" });
  if (!outcome.ok) {
    setStatus(outcome.reason || "Can't run on this page.", true);
    return;
  }
  setStatus("Page reset.");
}

function init() {
  const platform =
    (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  if (/mac/i.test(platform)) {
    shortcutHint.textContent = "Cmd+Shift+Y";
  }

  getSettings()
    .then((settings) => {
      currentSettings = settings;
      renderSettings();
    })
    .catch(() => {
      setStatus("Could not load settings.", true);
    });

  modeLtrBtn.addEventListener("click", () => handleModeChange("ltr"));
  modeRtlBtn.addEventListener("click", () => handleModeChange("rtl"));
  highlightToggle.addEventListener("change", (e) => handleHighlightChange(e.target.checked));
  resetBtn.addEventListener("click", handleReset);
}

init();
