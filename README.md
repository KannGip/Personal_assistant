# Portable Assistant

A single-file, strictly CSP-safe **Portable Assistant** (`index.html`) designed for GitHub Pages with separate **Work** and **Home** modes and private **Google Drive** sync via Google Apps Script.

**Live App (GitHub Pages):** https://kanngip.github.io/Personal_assistant/

## Privacy Architecture

- **Zero private or internal links in public HTML:** Because GitHub Pages repositories are public, `index.html` ships with no hardcoded Work links, internal URLs, tokens, or personal notes.
- **Private Google Drive storage (`PA/pa-data.json`):** Your Work Start links, tasks, scratchpad, and snippets live privately inside your Google Drive folder named **`PA`** (owner-only permissions) and your browser's `localStorage`.
- **Strict Content Security Policy (CSP):** No `eval()`, no `new Function()`, no inline event handlers (`onclick=...`), and URL protocol validation (`https:` / `http:` only).

## Features

- **Work / Home Modes** (`Alt+M` or `mode work` / `mode home`) — isolated launchers, tasks, scratchpads, snippets, and focus session counts with distinct visual palettes and Light/Dark themes (`Alt+T`).
- **Privacy Blur Shield** (`Alt+P` or `privacy`) — instantly masks links, notes, snippets, and console output in shared spaces.
- **Command Console** (`Alt+K`) — run routines (`work start`, `home start`, `open <name>`), evaluate math (`= (1250*18%)+45`), control the timer (`timer 25`, `break 5`), manage tasks (`task Review logs !high`, `done 1`), append notes (`note ...`), copy snippets (`snip ...`), and sync (`sync`, `pull`, `push`).
- **CSP-Safe Inline Calculator** — pure recursive-descent expression parser supporting `+ - * / ^ %`, postfix percentages (`200 * 15%`), implicit multiplication (`2pi`), `ans`, and math functions (`sqrt`, `sin`, `cos`, `log`, `ln`, `round`, `min`, `max`, `clamp`).
- **Focus Timer** — SVG progress ring, `25m / 50m / 5m / 15m` presets + custom minutes, tab-title countdown, and Web Audio completion chime.
- **Tasks, Scratchpad & Snippets** — priority tasks with filter & progress bar, auto-saving markdown scratchpad with timestamp/export, and searchable one-click copy snippets.
- **Google Drive Sync & JSON Backup** — two-way Apps Script sync + offline `pa-data.json` import/export.

## Google Apps Script Sync Setup (60 seconds)

1. Open [script.google.com](https://script.google.com/) and create a **New Project**.
2. Paste the contents of [`apps-script/Code.gs`](apps-script/Code.gs) into `Code.gs`.
3. Select `initSyncToken` in the toolbar and click **Run** (authorize Drive access when prompted). Copy the generated `SYNC_TOKEN` from the Execution Log.
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone *(required for cross-origin browser requests; all data access is gated by your `SYNC_TOKEN`)*
5. Copy the Web App URL (ending in `/exec`).
6. Open Portable Assistant → **Drive Sync** → paste the Web App URL & `SYNC_TOKEN` → click **Save Config** → **Pull from Drive** to load your private `PA/pa-data.json`.

> **Tip for `work start`:** Modern browsers block opening multiple tabs at once on first use. When you run `work start`, allow pop-ups once for `kanngip.github.io` in your browser address bar, or use the clickable fallback links shown in the console.
