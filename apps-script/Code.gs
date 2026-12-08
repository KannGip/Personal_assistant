/**
 * Portable Assistant — Google Apps Script Drive Sync Backend
 *
 * Syncs your private Portable Assistant state (Work & Home profiles, links,
 * tasks, scratchpad, snippets) to a single JSON file inside your Google Drive
 * folder named "PA".
 *
 * SETUP (60 seconds):
 * 1. Go to https://script.google.com/ and create a New Project.
 * 2. Replace the default Code.gs with this file.
 * 3. Set your secret token:
 *    - Either replace DEFAULT_SYNC_TOKEN below with a strong random passphrase, OR
 *    - Run `initSyncToken()` once from the Apps Script toolbar (recommended)
 *      to generate & store a secret in Script Properties.
 * 4. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone (required for browser CORS; protected by SYNC_TOKEN)
 * 5. Copy the Web App URL (/exec) and your Sync Token into Portable Assistant -> Sync Settings.
 */

const CONFIG = {
  FOLDER_NAME: 'PA',
  FILE_NAME: 'pa-data.json',
  // Optional: set your secret directly here, OR use Script Properties (SYNC_TOKEN).
  DEFAULT_SYNC_TOKEN: 'CHANGE_ME_TO_A_STRONG_SECRET'
};

/**
 * Optional helper: Run once in Apps Script editor to generate a strong random
 * SYNC_TOKEN and save it in Script Properties. Check the Execution Log for the token.
 */
function initSyncToken() {
  const props = PropertiesService.getScriptProperties();
  const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  props.setProperty('SYNC_TOKEN', token);
  Logger.log('Generated SYNC_TOKEN (copy into Portable Assistant Sync Settings):');
  Logger.log(token);
  return token;
}

/**
 * Health check endpoint (never returns private data).
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: 'Portable Assistant Drive Sync',
    folder: CONFIG.FOLDER_NAME,
    file: CONFIG.FILE_NAME,
    configured: isTokenConfigured()
  });
}

/**
 * Main JSON API endpoint.
 * Accepts Content-Type: text/plain;charset=utf-8 to avoid browser CORS preflight.
 * Body: { "action": "ping" | "load" | "save", "token": "...", "data": {...} }
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Missing request body.' });
    }

    let body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' });
    }

    const expectedToken = getConfiguredToken();
    if (!expectedToken || expectedToken === 'CHANGE_ME_TO_A_STRONG_SECRET') {
      return jsonResponse({
        ok: false,
        error: 'SYNC_TOKEN is not configured yet. Run initSyncToken() or set DEFAULT_SYNC_TOKEN in Code.gs.'
      });
    }

    if (!body.token || !safeEqual(String(body.token).trim(), expectedToken)) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid sync token.' });
    }

    const action = String(body.action || '').toLowerCase();

    if (action === 'ping') {
      const folder = getOrCreateFolder(CONFIG.FOLDER_NAME);
      const file = findDataFile(folder, CONFIG.FILE_NAME);
      return jsonResponse({
        ok: true,
        folderName: folder.getName(),
        fileExists: Boolean(file),
        lastUpdated: file ? file.getLastUpdated().toISOString() : null
      });
    }

    if (action === 'load') {
      const folder = getOrCreateFolder(CONFIG.FOLDER_NAME);
      const file = findDataFile(folder, CONFIG.FILE_NAME);
      if (!file) {
        return jsonResponse({ ok: true, exists: false, data: null });
      }
      const raw = file.getBlob().getDataAsString('UTF-8');
      const parsed = JSON.parse(raw);
      return jsonResponse({
        ok: true,
        exists: true,
        lastUpdated: file.getLastUpdated().toISOString(),
        data: parsed
      });
    }

    if (action === 'save') {
      if (!body.data || typeof body.data !== 'object' || (!body.data.modes && !body.data.paEncrypted)) {
        return jsonResponse({ ok: false, error: 'Invalid Portable Assistant data object.' });
      }

      const lock = LockService.getScriptLock();
      lock.waitLock(15000);
      try {
        const folder = getOrCreateFolder(CONFIG.FOLDER_NAME);
        const nowIso = new Date().toISOString();
        const payload = Object.assign({}, body.data, { updatedAt: nowIso });
        const serialized = JSON.stringify(payload, null, 2);

        const existing = findDataFile(folder, CONFIG.FILE_NAME);
        let savedFile;
        if (existing) {
          savedFile = existing.setContent(serialized);
        } else {
          savedFile = folder.createFile(CONFIG.FILE_NAME, serialized, MimeType.PLAIN_TEXT);
        }

        return jsonResponse({
          ok: true,
          savedAt: nowIso,
          lastUpdated: savedFile ? savedFile.getLastUpdated().toISOString() : nowIso
        });
      } finally {
        lock.releaseLock();
      }
    }

    return jsonResponse({ ok: false, error: 'Unknown action. Use ping, load, or save.' });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? String(err.message) : 'Unexpected server error.'
    });
  }
}

function getConfiguredToken() {
  const props = PropertiesService.getScriptProperties();
  const fromProps = props.getProperty('SYNC_TOKEN');
  if (fromProps && fromProps.trim()) {
    return fromProps.trim();
  }
  return (CONFIG.DEFAULT_SYNC_TOKEN || '').trim();
}

function isTokenConfigured() {
  const t = getConfiguredToken();
  return Boolean(t && t !== 'CHANGE_ME_TO_A_STRONG_SECRET');
}

function getOrCreateFolder(folderName) {
  const props = PropertiesService.getScriptProperties();
  const pinnedId = props.getProperty('PA_FOLDER_ID');
  if (pinnedId) {
    try {
      return DriveApp.getFolderById(pinnedId);
    } catch (e) {
      // Fall back to name lookup if pinned folder ID is unavailable
    }
  }
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(folderName);
}

function findDataFile(folder, fileName) {
  const files = folder.getFilesByName(fileName);
  if (files.hasNext()) {
    return files.next();
  }
  return null;
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
