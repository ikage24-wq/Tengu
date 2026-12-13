// Saves carried across an Electron upgrade (upgrade 8, 2026-12-13): a save written into the browser storage by one
// Electron must load, save, keep its backup and export the same under the next. The game is served at app://tengu
// exactly as the desktop app serves it (electron/main.cjs), because saves belong to that address.
//   npx electron tools/studio/savecarry.cjs write --profile=<folder> --save=<keys.json>   put a save in, as players have
//   npx electron tools/studio/savecarry.cjs read --profile=<folder> --out=<file.json>     load it, save, back up, export
// Run `write` with the old Electron, copy the folder, run `read` on each copy with the old and the new Electron, and
// compare the two results: they must be the same (the clock is fixed during `read`, so the times match too).
// Nothing shows on the screen, ever: the window is never shown, focused or raised. Only the folder given is used:
// never the player's own game storage.
const { app, BrowserWindow, protocol, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const REPO = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(process.argv.findIndex((a) => a.endsWith('savecarry.cjs')) + 1);
const arg = (name) => (argv.find((a) => a.startsWith(`--${name}=`)) ?? '').slice(name.length + 3) || null;
const MODE = argv.find((a) => !a.startsWith('--'));
// The window's settings, kept here so the test can read them.
const WINDOW = { show: false, width: 1280, height: 720, webPreferences: { offscreen: true, backgroundThrottling: false } };
// The fixed moment `read` runs at.
const AT = Date.UTC(2026, 11, 13, 12, 0, 0);
module.exports = { WINDOW, AT };
if (!process.versions.electron) return;

const PROFILE = arg('profile');
if (!['write', 'read'].includes(MODE) || !PROFILE) {
  console.error('npx electron tools/studio/savecarry.cjs write|read --profile=<folder> [--save=<keys.json>] [--out=<file.json>]');
  process.exit(2);
}
// (Never the player's own storage: the desktop app's is <app data>/Tengu or tengu.)
if (/[\\/](Tengu|tengu)$/.test(path.resolve(PROFILE)) && path.resolve(PROFILE).startsWith(app.getPath('appData'))) {
  console.error('That is the player’s own game storage: refused.');
  process.exit(2);
}
fs.mkdirSync(PROFILE, { recursive: true });
app.setPath('userData', path.resolve(PROFILE));
for (const s of ['disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows']) app.commandLine.appendSwitch(s);
// (The same address and privileges as the desktop app.)
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
app.on('window-all-closed', () => {});
process.on('unhandledRejection', (e) => {
  console.log(JSON.stringify({ error: String(e?.stack ?? e) }));
  app.exit(3);
});

app.whenReady().then(async () => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    const file = path.normalize(path.join(REPO, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
    if (!file.startsWith(REPO)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  const win = new BrowserWindow(WINDOW);
  const wc = win.webContents;
  const errors = [];
  wc.on('console-message', (e, level, message) => {
    const lv = e?.level ?? level;
    if ((lv === 'error' || lv >= 3) && errors.length < 20) errors.push(String(e?.message ?? message).slice(0, 300));
  });
  const js = (code) => wc.executeJavaScript(`(async () => { ${code} })()`);
  const loaded = new Promise((r) => wc.once('did-finish-load', r));
  wc.loadURL('app://tengu/index.html');
  await loaded;
  await js(`for (let i = 0; i < 900; i++) { if (globalThis.__tengu?.screen === 'title') return 1; await new Promise(r => setTimeout(r, 20)); } return -1;`);
  let out;
  if (MODE === 'write') {
    const keys = JSON.parse(fs.readFileSync(arg('save'), 'utf8'));
    out = await js(`localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify(keys)})) localStorage.setItem(k, v); return { wrote: Object.keys(localStorage).sort() };`);
    // (Give the browser its moment to write the storage to the disk before it closes.)
    await new Promise((r) => setTimeout(r, 1500));
  } else {
    out = await js(`
      const S = await import('/src/core/save.js');
      const items = { setNextUid: (await import('/src/core/items.js')).setNextUid };
      Date.now = () => ${AT};
      const hash = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
      const raw = Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]));
      const found = {};
      for (const [k, v] of Object.entries(raw)) found[k] = { bytes: v.length, hash: await hash(v) };
      const heroes = [];
      for (let f = 0; f < S.FILES; f++) for (let s = 0; s < S.PER_FILE; s++) {
        if (!S.hasSave(s, f)) continue;
        items.setNextUid(1);
        const c = S.loadGame(s, f);
        heroes.push({ file: f, slot: s, name: c.name, level: c.level, job: c.job, gold: c.gold, items: c.inventory.equip.length, hash: await hash(JSON.stringify(c, (k, v) => (k === 'home' || k === 'garden' || k === 'book' ? undefined : v))) });
        const before = localStorage.getItem(S.charKey(f, s));
        const saved = S.saveGame(c);
        heroes[heroes.length - 1].saved = saved;
        heroes[heroes.length - 1].backupIsTheSaveBefore = localStorage.getItem(S.backupKey(S.charKey(f, s))) === before;
      }
      const exports = [];
      for (let f = 0; f < S.FILES; f++) { const t = S.exportWorld(f); if (t) exports.push({ file: f, bytes: t.length, hash: await hash(t) }); }
      return { found, heroes, exports, health: { ...S.saveHealth } };`);
    await new Promise((r) => setTimeout(r, 1500));
  }
  out = { electron: process.versions.electron, chrome: process.versions.chrome, mode: MODE, ...out, errors };
  if (arg('out')) fs.writeFileSync(arg('out'), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out));
  win.destroy();
  app.exit(errors.length ? 1 : 0);
});
