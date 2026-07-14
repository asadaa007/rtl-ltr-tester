// Injected on demand via chrome.scripting. Defines window.__rtlLtrTester once per page
// so repeated injections (toggle, re-toggle, reset) stay idempotent and never stack HUDs
// or double-apply outlines.
(function () {
  if (window.__rtlLtrTester) {
    return;
  }

  const HUD_ID = "rtl-ltr-tester-hud";
  const OVERFLOW_CLASS = "rtl-ltr-tester-overflow";
  const ALIGN_CLASS = "rtl-ltr-tester-align-mismatch";
  const ORIGINAL_DIR_ATTR = "data-rtl-ltr-tester-original-dir";
  // Caps the DOM walk so huge SPA trees don't hang the tab during a scan.
  const MAX_SCAN_NODES = 6000;

  function isInsideHud(el) {
    return Boolean(el.closest("#" + HUD_ID));
  }

  function clearHighlights() {
    document
      .querySelectorAll("." + OVERFLOW_CLASS + ", ." + ALIGN_CLASS)
      .forEach((el) => {
        el.classList.remove(OVERFLOW_CLASS, ALIGN_CLASS);
      });
    const hud = document.getElementById(HUD_ID);
    if (hud) {
      hud.remove();
    }
  }

  function ensureOriginalDirStored() {
    if (!document.documentElement.hasAttribute(ORIGINAL_DIR_ATTR)) {
      document.documentElement.setAttribute(
        ORIGINAL_DIR_ATTR,
        document.documentElement.getAttribute("dir") || ""
      );
    }
  }

  function reset() {
    clearHighlights();
    const hadOriginal = document.documentElement.hasAttribute(ORIGINAL_DIR_ATTR);
    const original = hadOriginal
      ? document.documentElement.getAttribute(ORIGINAL_DIR_ATTR)
      : "";
    if (original) {
      document.documentElement.setAttribute("dir", original);
    } else {
      document.documentElement.removeAttribute("dir");
    }
    document.documentElement.removeAttribute(ORIGINAL_DIR_ATTR);
    return { mode: "ltr", overflow: 0, align: 0 };
  }

  function scanOverflow(nodeList) {
    const viewportWidth = document.documentElement.clientWidth;
    const offenders = [];
    const limit = Math.min(nodeList.length, MAX_SCAN_NODES);
    for (let i = 0; i < limit; i++) {
      const el = nodeList[i];
      if (isInsideHud(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      if (rect.right > viewportWidth + 1 || rect.left < -1) {
        offenders.push(el);
      }
    }
    return offenders;
  }

  function hasDirectText(el) {
    for (const child of el.childNodes) {
      if (child.nodeType === Node.TEXT_NODE && child.textContent.trim()) {
        return true;
      }
    }
    return false;
  }

  function scanAlignMismatch(nodeList) {
    const offenders = [];
    const limit = Math.min(nodeList.length, MAX_SCAN_NODES);
    for (let i = 0; i < limit; i++) {
      const el = nodeList[i];
      if (isInsideHud(el)) continue;
      if (!hasDirectText(el)) continue;
      const style = getComputedStyle(el);
      if (style.textAlign === "left" && style.direction === "rtl") {
        offenders.push(el);
      }
    }
    return offenders;
  }

  function buildHud(mode, overflowCount, alignCount) {
    let hud = document.getElementById(HUD_ID);
    if (!hud) {
      hud = document.createElement("div");
      hud.id = HUD_ID;
      document.documentElement.appendChild(hud);
    }
    hud.innerHTML = "";

    const header = document.createElement("div");
    header.className = "rtl-ltr-tester-hud-header";

    const title = document.createElement("span");
    title.className = "rtl-ltr-tester-hud-title";
    title.textContent = "RTL/LTR Tester";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "rtl-ltr-tester-hud-close";
    closeBtn.textContent = "×";
    closeBtn.setAttribute("aria-label", "Close overlay");
    closeBtn.addEventListener("click", () => hud.remove());

    header.appendChild(title);
    header.appendChild(closeBtn);

    const modeRow = document.createElement("div");
    modeRow.textContent = "Mode: " + mode.toUpperCase();

    const overflowRow = document.createElement("div");
    overflowRow.textContent = "Overflow issues: " + overflowCount;

    const alignRow = document.createElement("div");
    alignRow.textContent = "Align mismatches: " + alignCount;

    hud.appendChild(header);
    hud.appendChild(modeRow);
    hud.appendChild(overflowRow);
    hud.appendChild(alignRow);
  }

  function apply(mode, highlight) {
    const safeMode = mode === "rtl" ? "rtl" : "ltr";
    ensureOriginalDirStored();
    clearHighlights();
    document.documentElement.setAttribute("dir", safeMode);

    if (!highlight) {
      return { mode: safeMode, overflow: 0, align: 0 };
    }

    const scope = document.body || document.documentElement;
    const nodeList = scope.querySelectorAll("*");

    const overflowEls = scanOverflow(nodeList);
    overflowEls.forEach((el) => el.classList.add(OVERFLOW_CLASS));

    const alignEls = scanAlignMismatch(nodeList);
    alignEls.forEach((el) => el.classList.add(ALIGN_CLASS));

    buildHud(safeMode, overflowEls.length, alignEls.length);

    return { mode: safeMode, overflow: overflowEls.length, align: alignEls.length };
  }

  window.__rtlLtrTester = { apply, reset };
})();
