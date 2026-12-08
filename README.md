# Portable Assistant

A chat-first, single-file, strictly CSP-safe **Portable Assistant** (`index.html`) built for GitHub Pages with separate **Work** and **Home** profiles, **Multi-Notepad Notes Studio**, **Quick Scratchpad**, **Slash-Command Autocomplete (`/`)**, **Custom Launch Routines**, and **AES-256-GCM Encrypted Google Drive Sync**.

**Live App (GitHub Pages):** https://kanngip.github.io/Personal_assistant/

## Privacy & Encryption Architecture

- **Zero private or internal links in public HTML:** `index.html` contains no hardcoded Work links, internal URLs, emails, or tokens.
- **Client-side AES-256-GCM Vault (`Web Crypto API`):** Optional PIN/Passphrase lock encrypts Work mode at rest in `localStorage` (`PBKDF2-SHA256`, 210,000 iterations + `AES-256-GCM`) with configurable inactivity auto-lock and encrypted Google Drive sync / JSON backups.
- **Strict Content Security Policy (CSP):** Zero `eval()`, zero `new Function()`, zero `innerHTML`, zero inline `on*=` attributes, and strict `http(s)` URL validation.

## Key Features

- **Chat-First Layout + View Toggle (`Chat | Workspace | Notes`):** Opens directly into a full-screen messenger-style chat view (`Alt+1` / `Alt+2` / `Alt+3` or `Alt+V`) with a **live Mini-Timer pill** in the header and sticky bottom command dock.
- **Voice Mic & Natural-Language Speech Engine (`0 MB`, offline-capable):** Tap the Mic button (`Alt+S` or `/voice`) or type natural sentences (*"set a focus timer for twenty five minutes"*, *"check eight dot eight dot eight dot eight on VirusTotal"*, *"remind me high priority to review alerts"*, *"what is eighteen percent of twelve fifty plus forty five"*) mapped directly to assistant capabilities.
- **Slash-Command Autocomplete (`/` Menu) & Custom Routines:** Type `/` (or tap the `/` button) to browse and autocomplete commands and custom routines (e.g., `work start`, `ai start`, `soc start`, `comms`).
- **VirusTotal IOC Lookup (`/check` / `/vt`):** Run `/check <ip|domain|url|hash>` (supports defanged IOCs like `8[.]8[.]8[.]8` or `hxxps://...`, backticks, and MD5/SHA-1/SHA-256 hashes) to open the exact VirusTotal report and copy defanged indicators.
- **Multi-Notepad Notes Studio + Quick Scratchpad:** Dedicated multi-notepad **Notes** view with search, `#tag` filters, pinned notes, interactive CSP-safe Markdown checklists (`Write` / `Preview`), and `.md` export — alongside the fast throwaway **Quick Scratchpad** in Workspace (with 1-click **Save to Notes**).
- **CSP-Safe Inline Calculator:** Recursive-descent math parser (`= (1250*18%)+sqrt(144)`), supporting `%`, `^`, implicit multiplication (`2pi`), `ans`, and math functions.
- **Focus Timer, Tasks & Snippets:** Header quick-timer popover + SVG ring, priority tasks, and searchable one-click copy snippets.
- **Zero-Lag Auto-Pull & Non-Destructive 3-Way Sync:** Auto-pulls changes on tab focus / phone wake and lightweight `ping` timestamp checks (paused when tab is hidden), merging notes, scratchpads, tasks, links, and routines across devices without overwriting previous `pa-data.json` data.
- **Mobile & PWA Ready:** Installable via *Add to Home Screen* (`manifest.webmanifest`), bottom chat bar with safe-area padding, and `16px` mobile inputs to prevent iOS Safari tap-zoom.

## Google Apps Script Sync Setup (60 seconds)

1. Open [script.google.com](https://script.google.com/) → **New Project** → paste [`apps-script/Code.gs`](apps-script/Code.gs) → run `initSyncToken()` once and copy your `SYNC_TOKEN` from the Execution Log.
2. **Deploy → New deployment → Web app** (*Execute as:* **Me**, *Who has access:* **Anyone**) → copy the `/exec` URL.
3. Open Portable Assistant → **Sync** → paste the `/exec` URL & `SYNC_TOKEN` → **Save Config** → **Pull from Drive**.
