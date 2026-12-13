// Save screens proof (save safety, 2026-12-13): the real game in a window nobody sees, with a save put into its own
// empty storage, driven by real mouse clicks through every save screen. A world taken home as a file (the download
// is caught, no dialog), brought back into an empty file (the file picker is answered, no dialog), a damaged save
// loaded from its backup (the UNDERSTUDY stamp), and a full storage in play (the "Couldn't save!" note comes, then
// "Saved!", then it goes). Pictures at game size and a result.
//   npx electron tools/studio/saveproof.cjs                    the whole proof, with a level-35 hero made here
//   npx electron tools/studio/saveproof.cjs --save=<file.json>  start from a real save (localStorage keys and values)
//   npx electron tools/studio/saveproof.cjs --out=<folder>      where the pictures go (default <outbox>/studio/saves)
// Nothing shows on the screen, ever: the window is never shown, focused or raised; it draws offscreen. The player's
// saves are never touched: it runs with its own empty storage in a temp folder. No sound is played out loud.
const { app, BrowserWindow, protocol, net } = require('electron');
// (never an error box on the screen, and a stop by itself when its caller has gone: core/quiet.cjs)
require('./core/quiet.cjs')('saveproof');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { pathToFileURL } = require('node:url');

const REPO = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(process.argv.findIndex((a) => a.endsWith('saveproof.cjs')) + 1);
const arg = (name) => (argv.find((a) => a.startsWith(`--${name}=`)) ?? '').slice(name.length + 3) || null;
const OUTBOX = process.env.TENGU_OUT ?? (fs.existsSync(path.resolve(REPO, '..', 'tv')) ? path.resolve(REPO, '..', 'tv') : path.join(REPO, 'out'));
const OUT = arg('out') ?? path.join(OUTBOX, 'studio', 'saves');
const SAVE = arg('save');
// The window's settings, kept here so the test can read them: hidden, offscreen, never throttled.
const WINDOW = { show: false, paintWhenInitiallyHidden: true, width: 1280, height: 720, useContentSize: true, webPreferences: { offscreen: true, backgroundThrottling: false, autoplayPolicy: 'user-gesture-required' } };
// Where things are on the save files screen (ui/files.js: playbills 172 wide at x 46, 234, 422; buttons at y 264).
const SPOT = {
  exportScroll: [154, 274],
  saveTheFile: [275, 232],
  playbill2: [320, 150],
  importScroll: [386, 274],
  noticeOk: [320, 209],
};
module.exports = { WINDOW, SPOT };
if (!process.versions.electron) return;

fs.mkdirSync(OUT, { recursive: true });
const store = fs.mkdtempSync(path.join(os.tmpdir(), 'tengu-saveproof-store-'));
const dl = fs.mkdtempSync(path.join(os.tmpdir(), 'tengu-saveproof-files-'));
app.setPath('userData', store);
for (const s of ['disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows']) app.commandLine.appendSwitch(s);
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
const log = (...a) => console.log('[saves]', ...a);
const done = (code) => {
  for (const d of [store, dl]) {
    try {
      fs.rmSync(d, { recursive: true, force: true });
    } catch {
      // (Windows may hold a file a moment longer; the temp folder is cleared by the system anyway)
    }
  }
  app.exit(code);
};
process.on('unhandledRejection', (e) => {
  log('stopped:', String(e?.stack ?? e));
  done(3);
});

app.on('window-all-closed', () => {});
app.whenReady().then(async () => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    if (pathname === '/__blank') return new Response('<!doctype html><title>saves</title>', { headers: { 'content-type': 'text/html' } });
    const file = path.normalize(path.join(REPO, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
    if (!file.startsWith(REPO)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  const win = new BrowserWindow(WINDOW);
  const wc = win.webContents;
  wc.setFrameRate(60);
  wc.setAudioMuted(true);
  const errors = [];
  wc.on('console-message', (e, level, message) => {
    const lv = e?.level ?? level;
    if ((lv === 'error' || lv >= 3) && errors.length < 40) errors.push(String(e?.message ?? message).slice(0, 300));
  });
  // The download goes into this run's own folder, with no dialog.
  const downloads = [];
  wc.session.on('will-download', (e, item) => {
    const to = path.join(dl, item.getFilename());
    item.setSavePath(to);
    item.once('done', (ev, state) => downloads.push({ name: item.getFilename(), to, state }));
  });
  const dbg = wc.debugger;
  dbg.attach('1.3');
  const cdp = (m, p = {}) => dbg.sendCommand(m, p);
  // The file picker is answered with the file waiting in `pickFile`, with no dialog.
  let pickFile = null;
  let picked = 0;
  dbg.on('message', (e, method, params) => {
    if (method !== 'Page.fileChooserOpened') return;
    picked++;
    cdp('DOM.setFileInputFiles', { files: pickFile ? [pickFile] : [], backendNodeId: params.backendNodeId }).catch((err) => log('pick failed', String(err)));
  });
  const js = (code) => wc.executeJavaScript(`(async () => { ${code} })()`);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const frames = (n) => js(`await new Promise((res) => { let k = 0; const f = () => (++k >= ${n} ? res() : requestAnimationFrame(f)); requestAnimationFrame(f); }); return 1;`);
  const shot = async (name) => {
    fs.writeFileSync(path.join(OUT, name), Buffer.from((await js(`return document.getElementById('game').toDataURL('image/png');`)).split(',')[1], 'base64'));
    shots.push(name);
  };
  // A real click at game coordinates (640 x 360), turned into the window's points.
  const click = async ([gx, gy]) => {
    const r = await js(`const b = document.getElementById('game').getBoundingClientRect(); return [b.left, b.top, b.width, b.height];`);
    const x = r[0] + (gx / 640) * r[2];
    const y = r[1] + (gy / 360) * r[3];
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await frames(3);
    await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await frames(2);
    await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await frames(6);
  };
  // A key, as the game hears it (its keyboard listener on the window; a window nobody sees has no keyboard focus).
  const key = async (code) => {
    await js(`window.dispatchEvent(new KeyboardEvent('keydown', { code: '${code}', key: '${code}', bubbles: true })); return 1;`);
    await frames(2);
    await js(`window.dispatchEvent(new KeyboardEvent('keyup', { code: '${code}', key: '${code}', bubbles: true })); return 1;`);
    await frames(6);
  };
  const shots = [];
  const result = { steps: {} };
  const step = (name, ok, more = {}) => {
    result.steps[name] = { ok: Boolean(ok), ...more };
    log(ok ? 'ok  ' : 'FAIL', name, JSON.stringify(more).slice(0, 200));
  };

  await wc.loadURL('app://tengu/__blank');
  await cdp('Page.enable');
  await cdp('DOM.enable');
  await cdp('Page.setInterceptFileChooserDialog', { enabled: true });
  const seed = SAVE ? JSON.parse(fs.readFileSync(SAVE, 'utf8')) : null;
  await js(`localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify(seed ?? {})})) localStorage.setItem(k, v); return 1;`);
  const load = async () => {
    const loaded = new Promise((r) => wc.once('did-finish-load', r));
    wc.loadURL('app://tengu/index.html');
    await loaded;
    await js(`for (let i = 0; i < 900; i++) { if (globalThis.__tengu?.screen === 'title') return 1; await new Promise(r => setTimeout(r, 20)); } return -1;`);
    await js(`await document.fonts.ready; return 1;`);
    await frames(20);
  };
  await load();
  if (!seed) {
    // A level-35 Warrior in file 1, saved twice (so the save has a backup), named for the proof.
    await js(`const S = await import('/src/core/save.js'); const gm = await import('/src/world/gm.js');
      window.twzt.start('Probe'); await new Promise((r) => setTimeout(r, 1500));
      const w = __tengu.world; w.scene = null; w.cine = null; gm.gmCommand(w, 'level', ['35']); gm.gmCommand(w, 'job', ['warrior']);
      S.loadWorld(0).name = 'Snail Hollow'; S.saveGame(w.char); S.saveGame(w.char); return 1;`);
    await load();
  }
  const keys = () => js(`return Object.keys(localStorage).sort();`);
  result.storageAtStart = await keys();

  // 1. The save files screen, then a world taken home as a file.
  // (The title's first key skips its show; the next one goes on.)
  const toFiles = async () => {
    for (let i = 0; i < 6 && (await js(`return __tengu.screen;`)) !== 'files'; i++) {
      await key('Enter');
      await frames(20);
    }
  };
  await toFiles();
  step('save files screen', (await js(`return __tengu.screen;`)) === 'files');
  await shot('1-save-files.png');
  await click(SPOT.exportScroll);
  await shot('2-export-window.png');
  await click(SPOT.saveTheFile);
  for (let i = 0; i < 100 && !downloads.length; i++) await sleep(50);
  const file = downloads[0];
  let exported = null;
  if (!file) {
    log('no file came out; stopping');
    fs.writeFileSync(path.join(OUT, 'saveproof-result.json'), JSON.stringify({ ...result, errors, shots }, null, 2));
    return done(1);
  }
  try {
    exported = JSON.parse(fs.readFileSync(file.to, 'utf8'));
  } catch {
    exported = null;
  }
  step('export: a file came out', file?.state === 'completed' && exported?.tengu === 'save', { name: file?.name, bytes: file ? fs.statSync(file.to).size : 0, heroes: exported?.heroes?.filter(Boolean).map((c) => `${c.name} Lv ${c.level}`), world: exported?.world?.name });
  if (file) fs.copyFileSync(file.to, path.join(OUT, 'exported-save.json'));

  // 2. Brought back into the empty File 2.
  pickFile = file?.to ?? null;
  await click(SPOT.playbill2);
  await shot('3-empty-file-picked.png');
  await click(SPOT.importScroll);
  for (let i = 0; i < 60 && !(await js(`return Boolean(localStorage.getItem('twzt-w1'));`)); i++) await sleep(50);
  await frames(10);
  await shot('4-imported.png');
  const same = await js(`const a = JSON.parse(localStorage.getItem('twzt-w0-c0')), b = JSON.parse(localStorage.getItem('twzt-w1-c0'));
    delete a.file; delete b.file; return JSON.stringify(a) === JSON.stringify(b);`);
  step('import: the same world and hero in File 2', picked === 1 && same, { filePickerOpened: picked, keys: (await keys()).filter((k) => k.startsWith('twzt-w1')) });
  await click(SPOT.noticeOk);
  await shot('5-files-after-import.png');

  // 3. A damaged save: File 1's hero cut off half-way; the game loads its last good one and stamps the playbill.
  await js(`const k = 'twzt-w0-c0'; localStorage.setItem(k, localStorage.getItem(k).slice(0, 400)); return 1;`);
  await load();
  await toFiles();
  const stamp = await js(`const S = await import('/src/core/save.js'); return S.saveHealth.restored.map((r) => r.key);`);
  await shot('6-understudy-stamp.png');
  step('damaged save: loaded from its backup, stamped', stamp.includes('twzt-w0-c0'), { restored: stamp, brokenCopyKept: await js(`return Boolean(localStorage.getItem('twzt-w0-c0-broken'));`) });

  // 4. In play with the storage full: the note comes, then "Saved!", then it goes.
  await js(`window.twzt.start('Probe'); await new Promise((r) => setTimeout(r, 1500)); const w = __tengu.world; w.scene = null; w.cine = null; if (w.char.tutorial) w.char.tutorial.step = 99; return 1;`);
  await frames(30);
  const full = await js(`const S = await import('/src/core/save.js');
    const real = Storage.prototype.setItem; window.__realSet = real;
    Storage.prototype.setItem = function () { throw Object.assign(new Error('full'), { name: 'QuotaExceededError' }); };
    const ok = S.saveGame(__tengu.world.char); return { ok, health: { ...S.saveHealth, restored: undefined } };`);
  await frames(40);
  await shot('7-couldnt-save.png');
  step('storage full: the save fails and the note shows', full.ok === false && full.health.why === 'QuotaExceededError', full);
  const back = await js(`const S = await import('/src/core/save.js'); Storage.prototype.setItem = window.__realSet; return S.saveGame(__tengu.world.char);`);
  await frames(30);
  await shot('8-saved-again.png');
  await sleep(3200);
  await frames(5);
  await shot('9-note-gone.png');
  step('room again: "Saved!", then the note goes', back === true);

  result.errors = errors;
  result.shots = shots;
  fs.writeFileSync(path.join(OUT, 'saveproof-result.json'), JSON.stringify(result, null, 2));
  log('saved in', OUT);
  done(Object.values(result.steps).every((s) => s.ok) && !errors.length ? 0 : 1);
});
