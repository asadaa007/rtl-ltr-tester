# Local Test Guide

Step-by-step checklist for verifying RTL/LTR Layout Tester after loading it
unpacked.

## 1. Load the extension

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode** using the toggle in the top-right corner.
3. Click **Load unpacked**.
4. Select the `rtl-ltr-tester/` folder (the one containing `manifest.json`).
5. Confirm the extension appears with no errors and the mirrored-arrow icon
   is visible. Pin it to the toolbar for easy access.

## 2. Basic toggle

1. Open any normal web page (e.g. `https://example.com`, or a local dev
   server).
2. Click the extension icon to open the popup.
3. Click **RTL** in the direction control.
4. Confirm the page layout mirrors (text direction, alignment, and any
   flex/grid layouts using logical properties should visually flip).
5. Click **LTR** and confirm it flips back.

## 3. Overflow scanner

1. On a test page, add a deliberately too-wide element, e.g. run this in
   the DevTools console before toggling:
   ```js
   const el = document.createElement('div');
   el.textContent = 'overflow test';
   el.style.width = '3000px';
   el.style.background = 'yellow';
   document.body.appendChild(el);
   ```
2. Toggle to **RTL** with **Highlight issues** on.
3. Confirm the element gets a **red** outline.
4. Confirm the HUD (top-right) shows "Overflow issues: N" with N ≥ 1.

## 4. Align-mismatch flag

1. On the same test page, add a hardcoded left-aligned text element:
   ```js
   const el2 = document.createElement('p');
   el2.textContent = 'This should flip but is hardcoded left-aligned.';
   el2.style.textAlign = 'left';
   document.body.appendChild(el2);
   ```
2. Toggle to **RTL** (or re-toggle if already RTL) with highlighting on.
3. Confirm the element gets an **orange** outline.
4. Confirm the HUD's "Align mismatches" count includes it.

## 5. Reset / no residue

1. Toggle direction back and forth several times (LTR → RTL → LTR → RTL).
2. Click **Reset page** in the popup.
3. Confirm: `dir` attribute is restored, all red/orange outlines are gone,
   and the HUD is removed.
4. Inspect the page's `<html>` element in DevTools — no leftover
   `data-rtl-ltr-tester-*` attributes or extension classes should remain.

## 6. Keyboard shortcut

1. Without opening the popup, press `Ctrl+Shift+Y` (`Cmd+Shift+Y` on Mac)
   on a normal web page.
2. Confirm the page direction toggles and (if highlighting is on) the HUD
   appears with updated counts.

## 7. Preferences persist

1. Set direction to **RTL** and highlighting to **off** in the popup.
2. Close the popup, then reopen it.
3. Confirm both settings are still reflected in the UI.
4. Restart Chrome and reopen the popup — confirm settings still persist.

## 8. Restricted pages fail gracefully

1. Navigate to `chrome://extensions` (or any `chrome://` page).
2. Open the popup and try to toggle direction.
3. Confirm you see a short inline message such as "Can't run on this page"
   — no crash, no silent failure.
4. Repeat on the Chrome Web Store (`https://chromewebstore.google.com`) and
   confirm the same graceful behavior.
5. Try the keyboard shortcut on a `chrome://` page and confirm nothing
   breaks (the toolbar badge may briefly show `!`, but no error dialog or
   crash occurs).
