// Thin Promise-based wrapper over chrome.storage.local for this extension's settings schema.
// Schema: { mode: "ltr" | "rtl", highlight: boolean }

export const DEFAULTS = Object.freeze({
  mode: "ltr",
  highlight: true
});

/**
 * Reads the full settings object, filling in defaults for any missing keys.
 * @returns {Promise<{mode: "ltr"|"rtl", highlight: boolean}>}
 */
export function getSettings() {
  return new Promise((resolve, reject) => {
    try {
      chrome.storage.local.get(DEFAULTS, (result) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve({
          mode: result.mode === "rtl" ? "rtl" : "ltr",
          highlight: typeof result.highlight === "boolean" ? result.highlight : true
        });
      });
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Merges the given partial settings into storage.
 * @param {Partial<{mode: "ltr"|"rtl", highlight: boolean}>} partial
 * @returns {Promise<void>}
 */
export function setSettings(partial) {
  return new Promise((resolve, reject) => {
    try {
      chrome.storage.local.set(partial, () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve();
      });
    } catch (err) {
      reject(err);
    }
  });
}
