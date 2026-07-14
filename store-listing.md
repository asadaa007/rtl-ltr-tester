# Chrome Web Store Listing — RTL/LTR Layout Tester

## Name

```
RTL/LTR Layout Tester
```

Character count: 21 / 45

## Summary

```
Flip any page LTR/RTL and see overflow & alignment bugs highlighted live. A layout QA tool, not a reader.
```

Character count: 105 / 132

## Description

**This is a layout diagnostic tool, not an RTL reader or translator.** If
you've seen extensions that force a page into Arabic/Hebrew-style reading
mode, this is different: RTL/LTR Layout Tester exists to help you *find and
fix bugs* in your own bidirectional layouts before you ship them.

### How it works

1. Click the toolbar icon (or press the keyboard shortcut) on any page
   you're building or testing.
2. The page's `dir` attribute flips between `ltr` and `rtl` instantly.
3. The extension scans the now-flipped page for two common RTL failure
   patterns:
   - **Overflow issues** — elements whose box now extends past the
     viewport edge, usually caused by hardcoded `left`/`right`/margin
     values that don't flip with direction. Outlined in **red**.
   - **Alignment mismatches** — text-bearing elements still hard-coded to
     `text-align: left` inside RTL context, when they should follow
     reading direction. Outlined in **orange**.
4. A small on-page HUD in the top-right corner shows the current mode and
   live counts for both issue types, so you know at a glance how many
   things need fixing.
5. Hit **Reset** (or flip back) to cleanly restore the original layout —
   no residue, no matter how many times you toggle.

### Built for the workflow, not just the demo

- Preferences (direction, highlighting on/off) persist across sessions.
- A keyboard shortcut (`Ctrl+Shift+Y` / `Cmd+Shift+Y`) lets you toggle
  without breaking flow to open a popup.
- Runs only on the tab you invoke it on — no background access, no
  always-on content scripts, no permissions beyond what's needed for that.

### Privacy

RTL/LTR Layout Tester collects nothing. No analytics, no remote servers, no
data transmission of any kind. The only thing stored is two local
preferences (direction mode, highlight on/off) in `chrome.storage.local` on
your own device. Full policy: see `PRIVACY_POLICY.md` in the source
repository.

## Single-purpose statement

"Toggles the current web page between left-to-right and right-to-left
layout and highlights elements that break in RTL, to help developers test
bidirectional layouts."

## Permission justifications

- **`activeTab`** — act on the current tab only after the user invokes the
  extension (icon click or shortcut); no standing access to any tab.
- **`scripting`** — inject the direction-toggle and overflow/alignment
  scanner into the page on demand, only when triggered by the user.
- **`storage`** — persist the two local settings (direction mode,
  highlight on/off) via `chrome.storage.local`; never transmitted.
- **`commands`** — register a single keyboard shortcut to trigger the
  toggle action without requiring the popup to be open.

## Category

Developer Tools

## Asset checklist

- [ ] 128×128 icon (`icons/icon128.png` — already generated)
- [ ] At least 1 screenshot at 1280×800 showing the RTL flip **with red
      overflow highlights visible** (this is the differentiating shot —
      lead with it)
- [ ] 440×280 promo tile
- [ ] Privacy policy URL live and publicly reachable (point at
      `PRIVACY_POLICY.md` in the published GitHub repo, or host it)
- [ ] Two-factor authentication enabled on the Chrome Web Store developer
      account before submitting
