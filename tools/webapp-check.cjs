// The web app check (2026-12-13): proves, hidden, that the web version plays with no internet after the first visit and
// updates itself cleanly with the saves kept (manifest.webmanifest, sw.js, src/core/webapp.js). It runs the site from
// a small server of its own on 127.0.0.2 (sent the way GitHub Pages sends it: ten-minute browser copies, and a short
// "still the same" to a browser that asks about a copy it has) into
// a window that is never shown, with fresh storage, and plays it through:
//   1. first visit, as the version before (the version number one lower): the helper downloads the whole game; a hero
//      is saved (level 12, 4242 gold)
//   2. the internet cut (the server stopped, the page set offline): a full start into play, two maps, fighting
//   3. the new version on the server: started online, the new copy downloads in the background while the old game
//      plays on, still old in every file
//   4. the next start switches to the new version: only the new copy is left, every file from it, the saved hero there
//   5. the internet cut again: a full start into play on the new version
// and reads whether the browser keeps the storage safe from being cleared. Nothing is shown on screen; nothing is
// played out loud. Numbers and every step: the outbox, webapp-check/.
//   npx electron tools/webapp-check.cjs
//   npx electron tools/webapp-check.cjs --out <file.json>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');

const REPO = path.resolve(__dirname, '..');
const OUTBOX = process.env.TENGU_OUT ?? (fs.existsSync(path.join(REPO, '..', 'tv')) ? path.join(REPO, '..', 'tv') : path.join(REPO, 'out'));
const HOST = '127.0.0.2';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const typeOf = (p) => TYPES[path.extname(p).toLowerCase()] ?? 'application/octet-stream';

// The version before this one: one lower ("0.1.11" → "0.1.10"), or "-before" added.
function versionBefore(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v);
  if (m && +m[3] > 0) return `${m[1]}.${m[2]}.${+m[3] - 1}`;
  return `${v}-before`;
}

// The two files that differ in the version before: the version itself and the helper's list's version.
function asVersion(p, text, version) {
  if (p === '/src/version.js') return text.replace(/VERSION = '[^']*'/, `VERSION = '${version}'`);
  if (p === '/webapp-files.js') return text.replace(/"version": "[^"]*"/, `"version": "${version}"`);
  return null;
}

const PACE = `(() => {
  let q = [];
  window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
  setInterval(() => { const cbs = q; q = []; const now = performance.now(); for (const cb of cbs) cb(now); }, 1000 / 60);
})();`;

module.exports = { versionBefore, asVersion, typeOf };

if (process.type === 'browser') main();

function main() {
  const { app, BrowserWindow } = require('electron');
  require('./studio/core/quiet.cjs')('webapp-check');
  const args = process.argv.slice(process.argv.findIndex((a) => a.endsWith('webapp-check.cjs')) + 1);
  const at = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
  const log = (...a) => console.log('[webapp-check]', ...a);

  // This app only hands the run to a fresh app of its own (empty storage) and keeps its folder tidy afterwards.
  if (!args.includes('--one')) {
    const { spawnSync } = require('node:child_process');
    app.whenReady().then(() => {
      const p = spawnSync(process.execPath, [__filename, '--one'], { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 900000 });
      for (const l of (p.stdout ?? '').split(/\r?\n/)) if (l.startsWith('[webapp-check]')) console.log(l);
      const line = (p.stdout ?? '').split(/\r?\n/).find((l) => l.startsWith('RESULT '));
      if (!line) { log('failed:', (p.stdout ?? '').slice(-1500), (p.stderr ?? '').slice(-1500)); app.exit(1); return; }
      const r = JSON.parse(line.slice(7));
      try { fs.rmSync(r.tmp, { recursive: true, force: true, maxRetries: 10 }); } catch {}
      delete r.tmp;
      const file = at('--out') ?? path.join(OUTBOX, 'webapp-check', `webapp-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(r, null, 2));
      log(r.passed ? 'PASSED: every step as it should be' : `FAILED: ${r.problems.join('; ')}`);
      log('saved', file);
      app.exit(r.passed ? 0 : 1);
    });
    return;
  }

  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tengu-webapp-'));
  app.setPath('userData', path.join(TMP, 'app'));
  for (const s of ['disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows', 'mute-audio']) app.commandLine.appendSwitch(s);
  app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const done = (result) => { console.log(`RESULT ${JSON.stringify({ ...result, tmp: TMP })}`); app.exit(0); };
  process.on('unhandledRejection', (e) => { log('failed:', String(e?.stack ?? e)); done({ passed: false, problems: [String(e?.message ?? e)], steps: [] }); });

  const NEW = /VERSION = '([^']+)'/.exec(fs.readFileSync(path.join(REPO, 'src/version.js'), 'utf8'))[1];
  const OLD = versionBefore(NEW);
  const LIST = (() => { const t = fs.readFileSync(path.join(REPO, 'webapp-files.js'), 'utf8'); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); })();

  // The site, as GitHub Pages sends it.
  let serving = OLD;
  let tally = { requests: 0, bytes: 0, same: 0 };
  const sockets = new Set();
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const rel = p === '/' ? '/index.html' : p;
    const file = path.normalize(path.join(REPO, rel));
    if (!file.startsWith(REPO) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('Not found'); return; }
    let body = fs.readFileSync(file);
    if (serving !== NEW) { const t = asVersion(rel, body.toString('utf8'), serving); if (t != null) body = Buffer.from(t); }
    const etag = `"${crypto.createHash('md5').update(body).digest('hex')}"`;
    if (req.headers['if-none-match'] === etag) { tally.same++; res.writeHead(304, { etag, 'cache-control': 'max-age=600' }); res.end(); return; }
    tally.requests++;
    tally.bytes += body.length;
    res.writeHead(200, { 'content-type': typeOf(rel), 'content-length': body.length, 'cache-control': 'max-age=600', etag });
    res.end(body);
  });
  server.on('connection', (s) => { sockets.add(s); s.on('close', () => sockets.delete(s)); });
  const up = () => new Promise((r) => server.listen(port, HOST, r));
  const down = () => new Promise((r) => { server.close(r); for (const s of sockets) s.destroy(); });
  let port = 0;

  app.whenReady().then(async () => {
    await new Promise((r) => server.listen(0, HOST, r));
    port = server.address().port;
    const SITE = `http://${HOST}:${port}/`;
    const win = new BrowserWindow({ show: false, width: 1280, height: 720, useContentSize: true, webPreferences: { backgroundThrottling: false } });
    const wc = win.webContents;
    wc.setAudioMuted(true);
    let errors = [];
    wc.on('console-message', (e, level, message) => { if (level >= 3 && errors.length < 20) errors.push(message.slice(0, 200)); });
    await wc.loadURL('about:blank');
    wc.debugger.attach('1.3');
    const cdp = (m, p = {}) => wc.debugger.sendCommand(m, p);
    await cdp('Network.enable');
    // (A window never shown gets one picture a second from the browser; the game's pictures are paced by a timer
    // instead, sixty a second, so it plays as on a screen. The film tools step them the same way.)
    await cdp('Page.enable');
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: PACE });
    // Every file the page gets: from the helper's copy or not, and any that failed.
    let net = { fromCopy: 0, fromServer: 0, failed: [], fromServerFiles: [] };
    wc.debugger.on('message', (e, method, p) => {
      if (method === 'Network.responseReceived' && p.response.url.startsWith(SITE)) {
        if (p.response.fromServiceWorker) net.fromCopy++;
        else { net.fromServer++; if (net.fromServerFiles.length < 10) net.fromServerFiles.push(p.response.url.slice(SITE.length)); }
        if (p.response.status >= 400) net.failed.push(`${p.response.url.slice(SITE.length)} ${p.response.status}`);
      }
      if (method === 'Network.loadingFailed' && !p.canceled && net.failed.length < 20) net.failed.push(`${p.type} ${p.errorText}`);
    });
    const offline = (off) => cdp('Network.emulateNetworkConditions', { offline: off, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    const js = async (code) => { for (let i = 0; ; i++) { try { return await wc.executeJavaScript(`(async () => { ${code} })()`); } catch (e) { if (i > 50) throw e; await sleep(200); } } };
    const until = async (what, code, secs) => { for (let t = Date.now(); Date.now() - t < secs * 1000; await sleep(250)) { if (await js(code).catch(() => false)) return true; } throw new Error(`waited ${secs} s for ${what}`); };
    const start = async () => {
      errors = []; net = { fromCopy: 0, fromServer: 0, failed: [], fromServerFiles: [] };
      const t0 = Date.now();
      wc.loadURL(SITE).catch(() => {});
      await until('the title', `return globalThis.__tengu?.screen === 'title'`, 120);
      return Date.now() - t0;
    };
    // The storage as the page sees it: the helper's copies, the version playing, the helper's state.
    const look = () => js(`const keys = (await caches.keys()).filter((k) => k.startsWith('tengu-'));
      const copies = {}; for (const k of keys) copies[k] = (await (await caches.open(k)).keys()).length;
      const reg = await navigator.serviceWorker.getRegistration();
      return { version: tenguWebApp.version, state: tenguWebApp.state, persisted: tenguWebApp.persisted, copies, waiting: !!reg?.waiting, controlled: !!navigator.serviceWorker.controller,
        versionFile: /VERSION = '([^']+)'/.exec(await (await fetch('src/version.js')).text())[1] };`);
    // Into play: a throwaway hero (saved to the third file, never over the kept one), two maps, a few seconds of fighting.
    const play = () => js(`
      window.twzt.start('Wanderer');
      for (let i = 0; i < 600 && !__tengu.world?.body; i++) await new Promise(r => setTimeout(r, 10));
      const w = __tengu.world; w.char.file = 2; w.scene = null; w.cine = null;
      if (w.char.tutorial) w.char.tutorial.step = 99;
      const first = w.map.id;
      const world = await import('./src/world/world.js');
      world.loadMap(w, 'meadow1', null); w.scene = null; w.cine = null;
      const K = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code.startsWith('Key') ? code.slice(3).toLowerCase() : code, bubbles: true }));
      const t0 = w.time ?? 0; let frames = 0; const count = () => { frames++; if (frames < 1e6) requestAnimationFrame(count); }; requestAnimationFrame(count);
      for (let i = 0; i < 40; i++) { K(i % 8 < 6 ? 'keydown' : 'keyup', 'KeyZ'); if (i % 10 === 5) K('keydown', 'ArrowRight'); if (i % 10 === 9) K('keyup', 'ArrowRight'); await new Promise(r => setTimeout(r, 100)); }
      K('keyup', 'KeyZ'); K('keyup', 'ArrowRight');
      // (then two quiet seconds: how many pictures the game draws once the map has settled)
      const f0 = frames; await new Promise(r => setTimeout(r, 2000));
      return { maps: [first, w.map.id], frames, settledFps: (frames - f0) / 2, hp: w.char.hp > 0 };`);
    const kept = () => js(`const save = await import('./src/core/save.js'); const c = save.loadGame(0, 0); return c ? { name: c.name, level: c.level, gold: c.gold } : null;`);
    const steps = [];
    const problems = [];
    const expect = (ok, what) => { if (!ok) problems.push(what); return ok; };

    // 1. First visit, the version before.
    serving = OLD; tally = { requests: 0, bytes: 0, same: 0 };
    const t1 = Date.now();
    const title1 = await start();
    await until(`the whole of ${OLD} downloaded`, `const k = await caches.keys(); if (!k.includes('tengu-${OLD}') || !navigator.serviceWorker.controller) return false; return (await (await caches.open('tengu-${OLD}')).keys()).length >= ${LIST.files.length};`, 300);
    const downloadMs = Date.now() - t1;
    await js(`const gm = await import('./src/world/gm.js'); const save = await import('./src/core/save.js');
      window.twzt.start('Keepsake');
      for (let i = 0; i < 600 && !__tengu.world?.body; i++) await new Promise(r => setTimeout(r, 10));
      const w = __tengu.world; gm.gmCommand(w, 'level', ['12']); w.char.gold = 4242; w.char.file = 0; w.char.slot = 0;
      return save.saveGame(w.char);`);
    const saved = await kept();
    const s1 = { step: '1. first visit (the version before)', version: OLD, titleMs: title1, wholeGameDownloadedMs: downloadMs, downloaded: { files: tally.requests, MB: +(tally.bytes / 1e6).toFixed(1), stillTheSame: tally.same }, storage: await look(), saved, errors: [...errors] };
    steps.push(s1);
    // (at least the list: a file the game reads that the list lacks, between releases, is fetched and kept too)
    expect(s1.storage.copies[`tengu-${OLD}`] >= LIST.files.length, `step 1: the copy has ${s1.storage.copies[`tengu-${OLD}`]} files, the list ${LIST.files.length}`);
    expect(saved?.name === 'Keepsake' && saved.level === 12 && saved.gold === 4242, 'step 1: the hero was not saved');
    log(s1.step, JSON.stringify({ title: title1, download: downloadMs, files: tally.requests, MB: s1.downloaded.MB, stillTheSame: tally.same }));

    // 2. The internet cut: a full start into play.
    await down(); await offline(true);
    const title2 = await start();
    const played2 = await play();
    const s2 = { step: '2. internet cut: started and played', titleMs: title2, play: played2, storage: await look(), files: { ...net }, errors: [...errors] };
    steps.push(s2);
    expect(s2.storage.version === OLD && s2.files.fromServer === 0 && !s2.files.failed.length && played2.settledFps > 30 && played2.maps[1] === 'meadow1' && !s2.errors.length, `step 2: offline start ${JSON.stringify({ v: s2.storage.version, net: s2.files, frames: played2.frames, maps: played2.maps, errors: s2.errors })}`);
    log(s2.step, JSON.stringify({ title: title2, maps: played2.maps, frames: played2.frames, fps: played2.settledFps, fromCopy: net.fromCopy, fromServer: net.fromServer, failed: net.failed.length, errors: errors.length }));

    // 3. The new version on the server: it downloads while the old game plays on.
    serving = NEW; tally = { requests: 0, bytes: 0, same: 0 };
    await offline(false); await up();
    const title3 = await start();
    const during = await look();
    await until(`the whole of ${NEW} downloaded beside the old`, `const r = await navigator.serviceWorker.getRegistration(); return !!r?.waiting;`, 300);
    const s3 = { step: '3. new version out: downloads while the old plays', titleMs: title3, downloaded: { files: tally.requests, MB: +(tally.bytes / 1e6).toFixed(1), stillTheSame: tally.same }, whileDownloading: during, afterDownload: await look(), errors: [...errors] };
    steps.push(s3);
    expect(during.version === OLD && during.versionFile === OLD && s3.afterDownload.version === OLD && s3.afterDownload.versionFile === OLD, 'step 3: the running game changed version mid-play');
    expect(s3.afterDownload.copies[`tengu-${NEW}`] >= LIST.files.length && s3.afterDownload.copies[`tengu-${OLD}`] >= LIST.files.length, `step 3: copies ${JSON.stringify(s3.afterDownload.copies)}`);
    log(s3.step, JSON.stringify({ files: tally.requests, MB: s3.downloaded.MB, stillTheSame: tally.same, copies: s3.afterDownload.copies, playing: s3.afterDownload.version }));

    // 4. The next start switches.
    const title4 = await start();
    await until(`the switch to ${NEW}`, `return tenguWebApp.version === '${NEW}' && tenguWebApp.state === 'ready' && globalThis.__tengu?.screen === 'title'`, 120);
    await sleep(1500);
    const s4 = { step: '4. next start: the new version', storage: await look(), kept: await kept(), files: { ...net }, errors: [...errors] };
    steps.push(s4);
    expect(s4.storage.version === NEW && s4.storage.versionFile === NEW && Object.keys(s4.storage.copies).join() === `tengu-${NEW}`, `step 4: ${JSON.stringify(s4.storage)}`);
    expect(JSON.stringify(s4.kept) === JSON.stringify(saved), `step 4: the saved hero is ${JSON.stringify(s4.kept)}, was ${JSON.stringify(saved)}`);
    expect(s4.files.fromServer === 0 || s4.files.fromServerFiles.every((f) => f === ''), `step 4: files from the server, not the copy: ${s4.files.fromServerFiles.join(', ')}`);
    log(s4.step, JSON.stringify({ title: title4, version: s4.storage.version, copies: s4.storage.copies, kept: s4.kept, fromCopy: s4.files.fromCopy, fromServer: s4.files.fromServer }));

    // 5. The internet cut again, on the new version.
    await down(); await offline(true);
    const title5 = await start();
    const played5 = await play();
    const s5 = { step: '5. internet cut on the new version: started and played', titleMs: title5, play: played5, storage: await look(), kept: await kept(), files: { ...net }, errors: [...errors] };
    steps.push(s5);
    expect(s5.storage.version === NEW && s5.files.fromServer === 0 && !s5.files.failed.length && played5.settledFps > 30 && !s5.errors.length, `step 5: ${JSON.stringify({ v: s5.storage.version, net: s5.files, frames: played5.frames, errors: s5.errors })}`);
    expect(JSON.stringify(s5.kept) === JSON.stringify(saved), 'step 5: the saved hero changed');
    log(s5.step, JSON.stringify({ title: title5, maps: played5.maps, frames: played5.frames, fps: played5.settledFps, fromCopy: net.fromCopy, fromServer: net.fromServer, failed: net.failed.length, errors: errors.length }));

    const persisted = await js('return navigator.storage.persisted()');
    log('storage kept safe from clearing:', persisted, '| list:', LIST.files.length, 'files,', (LIST.bytes / 1e6).toFixed(1), 'MB');
    done({ at: new Date().toISOString(), passed: !problems.length, problems, versions: { before: OLD, now: NEW }, list: { files: LIST.files.length, MB: +(LIST.bytes / 1e6).toFixed(1) }, persisted, steps });
  });
}
