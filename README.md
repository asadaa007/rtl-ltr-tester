# RTL/LTR Layout Tester

A Chrome extension for front-end and QA developers who need to catch
bidirectional (bidi) layout bugs before shipping. It toggles the current
page between left-to-right and right-to-left layout and highlights elements
that break in RTL, so you can spot the problem visually instead of hunting
through CSS by hand.

**Who it's for:** front-end engineers and QA testers building or reviewing
apps that need to support RTL locales (Arabic, Hebrew, Persian, Urdu, etc.)
and want a fast, in-browser way to sanity-check layout without switching the
OS or browser language.

## Features

- **One-click / one-shortcut direction toggle** — flips `<html dir>` between
  `ltr` and `rtl` on the active tab.
- **Overflow scanner** — after flipping, walks the page looking for elements
  whose box extends past the viewport edge (a very common RTL regression
  from hardcoded `left`/`right`/`margin-left` etc.) and outlines them in red.
- **Align-mismatch flag** — flags text-bearing elements that are still
  `text-align: left` while sitting inside RTL context, outlining them in
  orange. This usually means a hardcoded alignment that should be `start`.
- **On-page HUD** — a small fixed panel (top-right) showing the current
  mode and live issue counts, with a close button.
- **Reset** — cleanly reverts direction, removes all outlines and the HUD,
  with zero residue no matter how many times you've toggled.
- **Keyboard shortcut** — toggle direction without opening the popup
  (default `Ctrl+Shift+Y`, `Cmd+Shift+Y` on Mac; user-remappable in Chrome's
  shortcut settings).
- **Remembered preferences** — mode and highlight settings persist across
  popup opens and browser restarts via `chrome.storage.local`.

## Install for local testing

See [LOCAL_TEST.md](LOCAL_TEST.md) for the full step-by-step walkthrough.
Short version:

1. Open `chrome://extensions`.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select this folder (`rtl-ltr-tester/`).
4. Pin the extension icon for easy access.

## How to use

**Via the popup:**
1. Click the extension icon in the toolbar.
2. Use the **LTR / RTL** segmented control to flip the page direction.
3. Toggle **Highlight issues** on/off — when off, the page still flips
   direction but no scanning or outlining happens.
4. Click **Reset page** to revert everything back to normal.

**Via keyboard shortcut:**
- Press `Ctrl+Shift+Y` (`Cmd+Shift+Y` on Mac) on any normal web page to
  toggle direction instantly, without opening the popup. Uses whatever mode
  and highlight preference were last saved.

Read the HUD in the top-right corner of the page for a live count of
overflow issues and alignment mismatches while highlighting is on.

## Permissions and why

- **`activeTab`** — lets the extension act on the tab you're currently
  looking at, only after you invoke it (click the icon or use the
  shortcut). No access to any other tab, and no background access to this
  tab until you take that action.
- **`scripting`** — required to inject the direction-toggle and scanning
  logic into the page on demand. Nothing is injected until you trigger it.
- **`storage`** — stores exactly two local preferences (`mode`,
  `highlight`) in `chrome.storage.local` so your settings persist. Nothing
  is synced or transmitted anywhere.

Notably absent: `host_permissions`, `tabs`, `<all_urls>`, and any
`content_scripts` declared in the manifest. This extension only ever
touches the page you're on, only when you ask it to.

## Known limits

- The overflow scanner catches layout that visibly breaks the viewport —
  it won't catch every RTL bug (e.g. icons that should mirror but don't,
  or subtle spacing issues that don't cause overflow).
- Stylesheets are not parsed. The scanner works off computed styles and
  bounding boxes only — it does not do a static CSS audit of `left`/`right`
  properties in your source.
- Cross-origin iframes are out of scope and are not touched or scanned.
- Very large DOMs are capped at a fixed number of scanned nodes per pass so
  the tab never hangs; on huge SPA pages this means very deep or virtualized
  trees may not be fully covered.

### v2 ideas

- Best-effort static CSS audit flagging physical properties (`left`,
  `right`, `margin-left`, `padding-right`, etc.) that should probably be
  logical properties (`inset-inline-start`, etc.).
- Side-by-side LTR/RTL split view for direct visual comparison.
- Exportable bug report (screenshot + list of flagged elements + selectors)
  for filing tickets.

## Tech

Vanilla JavaScript, plain HTML/CSS, Manifest V3. No framework, no build
step, no bundler, no TypeScript — load it unpacked and it just runs.

## License

MIT — see repository for details.
