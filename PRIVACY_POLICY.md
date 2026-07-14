# Privacy Policy — RTL/LTR Layout Tester

**Last updated:** July 15, 2026

## Single-purpose statement

"Toggles the current web page between left-to-right and right-to-left
layout and highlights elements that break in RTL, to help developers test
bidirectional layouts."

## Summary: this extension collects nothing

RTL/LTR Layout Tester does not collect, store remotely, transmit, or sell
any data, from you or about your browsing. There is no analytics, no
tracking pixels, no error reporting service, and no backend server of any
kind. All processing happens locally, inside your browser, on the page you
are actively viewing.

## What is stored, and where

The only data this extension stores is two small local preferences, kept in
`chrome.storage.local` on your own device:

| Key         | Type    | Purpose                                   |
|-------------|---------|--------------------------------------------|
| `mode`      | string  | Remembers whether you last used `ltr` or `rtl` |
| `highlight` | boolean | Remembers whether issue-highlighting is enabled |

This data never leaves your device. It is not synced to a remote server, not
included in Chrome Sync, and not accessible to any other extension or
website.

## Permissions and why they're needed

- **`activeTab`** — grants temporary access to the tab you're viewing, only
  after you explicitly invoke the extension (icon click or keyboard
  shortcut). This is what allows the extension to work without requesting
  broad host permissions.
- **`scripting`** — used to inject the direction-toggle and DOM-scanning
  logic into the current page, on demand, only when you trigger an action.
- **`storage`** — used solely to persist the two local settings described
  above via `chrome.storage.local`.
- **`commands`** (keyboard shortcut) — registers a single keyboard shortcut
  to trigger the toggle action. This does not require a permission prompt
  and does not grant any additional access.

No `host_permissions`, no `tabs` permission, and no `<all_urls>` access are
requested. The extension cannot see or act on any tab you haven't actively
invoked it on.

## No remote code

All code shipped with this extension is bundled locally in the extension
package. Nothing is fetched or evaluated from a remote source at runtime —
no remote scripts, no `eval`, no dynamically loaded code of any kind.

## Third parties

None. This extension does not integrate with any third-party service,
API, or SDK.

## Changes to this policy

If this policy changes, the "Last updated" date above will be revised and
the updated policy will be published alongside the extension's source
repository and store listing.

## Contact

Questions about this policy or the extension's data practices can be sent
to: [YOUR EMAIL]
