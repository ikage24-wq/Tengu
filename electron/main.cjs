// The desktop app (npm run desktop / npm run dist): Tengu in its own window, updating itself from
// GitHub Releases.
//
// The game is served from app://tengu/ rather than loaded off the disk, so it runs exactly as it
// does from a web server: ES modules, module workers and fetch() all work. Keep that address the
// same in every version: saves live in the page's localStorage, which belongs to the address, so
// changing it would lose everyone's saves.

const { app, BrowserWindow, protocol, net, dialog, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SCHEME = 'app';
const HOST = 'tengu';
const ROOT = path.join(__dirname, '..');
// Check for a new version at start and then every few hours.
const UPDATE_EVERY = 4 * 60 * 60 * 1000;

protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

// Always draw on the graphics card: Chromium quietly falls back to drawing on the processor for
// cards on its blocklist, which is far slower, and lets the card rasterize the canvas too. (Vsync
// stays on, as it is by default: every frame waits for the screen's refresh, so nothing tears.)
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');

// Only one copy of the game at a time (a second launch brings the first to the front).
if (!app.requestSingleInstanceLock()) app.quit();

let win = null;

// A page's console message is an error: since Electron 35 its details are on the event (`level` 'error'); the old
// extra arguments (level 3) are on their way out, so both are read.
const isError = (e, level) => (e?.level ?? level) === 'error' || (e?.level ?? level) >= 3;

function serveGame() {
  protocol.handle(SCHEME, (req) => {
    const { pathname } = new URL(req.url);
    const file = path.normalize(path.join(ROOT, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
    // Never serve anything outside the game's own folder.
    if (!file.startsWith(ROOT)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
}

// F9: a note about the game, pinned to where you are (Tengu Studio's notes, docs/studio.md "Notes from play"): a
// picture of the screen, the map and your place on it, what's near, and what you type, kept on this computer only
// (<app data>/tengu-notes/), for fixing later. Nothing is sent anywhere.
let noteOpen = false;
async function takeNote() {
  if (!win || noteOpen) return;
  noteOpen = true;
  const fs = require('node:fs');
  const shot = (await win.webContents.capturePage()).toPNG();
  const where = await win.webContents
    .executeJavaScript(`(() => { const w = window.twzt && window.twzt.world; if (!w || !w.map) return null; const b = w.body || {}; return { map: w.map.id, mapName: w.map.name || w.map.id, x: Math.round(b.x || 0), y: Math.round(b.y || 0), level: w.char && w.char.level, job: w.char && w.char.job, near: (w.mobs || []).filter((m) => Math.abs(m.x - (b.x || 0)) < 320).slice(0, 6).map((m) => m.def && m.def.name) }; })()`)
    .catch(() => null);
  const box = new BrowserWindow({ parent: win, modal: true, width: 460, height: 250, resizable: false, minimizable: false, maximizable: false, title: 'A note for the studio', backgroundColor: '#fff8ee', autoHideMenuBar: true, webPreferences: { sandbox: true, contextIsolation: true } });
  box.removeMenu();
  const page = `<!doctype html><meta charset="utf-8"><body style="margin:0;font:600 14px Nunito,Segoe UI,sans-serif;background:#fff8ee;color:#4a3a6a">
<div style="padding:14px 16px"><div style="font-weight:800;margin-bottom:6px">📌 What do you see${where ? ' in ' + String(where.mapName).replace(/[<&]/g, '') : ''}?</div>
<textarea id="t" autofocus style="width:100%;height:110px;box-sizing:border-box;border:2px solid #e6dcf8;border-radius:12px;padding:8px;font:inherit;resize:none" placeholder="e.g. this ledge is too high to jump to"></textarea>
<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button id="c" style="border:0;border-radius:12px;padding:7px 14px;background:#f3ecff;font:inherit;cursor:pointer">Cancel</button><button id="s" style="border:0;border-radius:12px;padding:7px 14px;background:#ff8fbf;color:#fff;font:inherit;font-weight:800;cursor:pointer">Pin it</button></div></div>
<script>const t=document.getElementById('t');document.getElementById('s').onclick=()=>{document.title='SAVE:'+encodeURIComponent(t.value)};document.getElementById('c').onclick=()=>{document.title='CANCEL'};t.addEventListener('keydown',(e)=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))document.getElementById('s').click();if(e.key==='Escape')document.getElementById('c').click();});</script>`;
  box.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(page));
  // (the little window says what to do through its title: no other way in or out)
  box.on('page-title-updated', (e, title) => {
    e.preventDefault();
    if (title.startsWith('SAVE:')) {
      const text = decodeURIComponent(title.slice(5)).trim();
      if (text) {
        const dir = path.join(app.getPath('userData'), 'tengu-notes');
        fs.mkdirSync(dir, { recursive: true });
        const id = 'play-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
        fs.writeFileSync(path.join(dir, id + '.png'), shot);
        fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({ id, at: new Date().toISOString(), from: 'game', version: app.getVersion(), text, picture: id + '.png', ...(where ?? {}), state: 'open' }, null, 2));
      }
      box.close();
    } else if (title === 'CANCEL') box.close();
  });
  box.on('closed', () => {
    noteOpen = false;
    win?.focus();
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 640,
    minHeight: 360,
    title: 'Tengu',
    backgroundColor: '#2b2140',
    autoHideMenuBar: true,
    icon: path.join(ROOT, 'electron', 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false },
  });
  win.removeMenu();
  win.loadURL(`${SCHEME}://${HOST}/index.html`);
  // Errors met while playing go into a small log on this computer only (never sent anywhere), so they can be
  // found and fixed: <app data>/tengu-errors.log (tools/studio/status.mjs reads it). Only errors, nothing else.
  const errLog = path.join(app.getPath('userData'), 'tengu-errors.log');
  const logError = (msg) => {
    try {
      const fs = require('node:fs');
      if (fs.existsSync(errLog) && fs.statSync(errLog).size > 512 * 1024) fs.renameSync(errLog, errLog + '.old');
      fs.appendFileSync(errLog, `${new Date().toISOString()} v${app.getVersion()} ${String(msg).replace(/\s+/g, ' ').slice(0, 600)}\n`);
    } catch {
      // (a log that can't be written is never a reason to stop the game)
    }
  };
  win.webContents.on('console-message', (e, level, message, line, sourceId) => {
    if (isError(e, level)) logError(`${e.message ?? message} (${String(e.sourceId ?? sourceId).replace(/^.*?\/\/[^/]+\//, '')}:${e.lineNumber ?? line})`);
  });
  win.webContents.on('render-process-gone', (e, d) => logError(`the game stopped: ${d.reason}`));
  win.webContents.on('unresponsive', () => logError('the game stopped answering for a while'));
  // Links out of the game open in the player's own browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) shell.openExternal(url);
    return { action: 'deny' };
  });
  // F11 toggles full screen; F12 opens the developer tools in a build run from source.
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    } else if (input.key === 'F12' && !app.isPackaged) {
      win.webContents.toggleDevTools();
    } else if (input.key === 'F9') {
      event.preventDefault();
      takeNote().catch(() => null);
    }
  });
  win.on('closed', () => { win = null; });
}

// Updates: downloaded quietly in the background; once one is ready the player is asked whether to
// restart now (otherwise it installs the next time they quit).
// (The versions were renumbered down to 0.1 after 1.0.1, so an update may carry a lower number
// than the copy installed: take it anyway, it's the newest release.)
autoUpdater.allowDowngrade = true;
function checkForUpdates() {
  if (!app.isPackaged) return;
  autoUpdater.checkForUpdates().catch(() => {});
}
autoUpdater.on('update-downloaded', async (info) => {
  const { response } = await dialog.showMessageBox(win ?? undefined, {
    type: 'info',
    buttons: ['Restart now', 'Later'],
    defaultId: 0,
    cancelId: 1,
    title: 'Update ready',
    message: `Tengu ${info.version} is ready.`,
    detail: 'Restart to play the new version. If you choose Later, it installs when you quit.',
  });
  if (response === 0) autoUpdater.quitAndInstall();
});

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

// A self-check for builds (TENGU_SMOKE=1): load the game, make sure it started with no errors
// and that a save survives, then quit with exit code 0 (fine) or 1 (something broke).
async function smokeTest() {
  const errors = [];
  win.webContents.on('console-message', (e, level, message) => { if (isError(e, level)) errors.push(e.message ?? message); });
  await new Promise((r) => win.webContents.once('did-finish-load', r));
  await new Promise((r) => setTimeout(r, 4000));
  const ok = await win.webContents.executeJavaScript("typeof window.twzt === 'object' && (localStorage.setItem('tengu-smoke', '1'), localStorage.getItem('tengu-smoke') === '1')").catch((e) => errors.push(String(e)) && false);
  // (TENGU_SMOKE_SHOT=<file.png> also saves a picture of the window.)
  if (process.env.TENGU_SMOKE_SHOT) require('node:fs').writeFileSync(process.env.TENGU_SMOKE_SHOT, (await win.webContents.capturePage()).toPNG());
  console.log(JSON.stringify({ started: ok, errors, version: app.getVersion() }));
  app.exit(ok && !errors.length ? 0 : 1);
}

app.whenReady().then(() => {
  serveGame();
  createWindow();
  if (process.env.TENGU_SMOKE) return smokeTest();
  checkForUpdates();
  setInterval(checkForUpdates, UPDATE_EVERY);
});

app.on('window-all-closed', () => app.quit());
