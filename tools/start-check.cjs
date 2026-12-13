// The start-up check (engine upgrade 10, 2026-12-13): the real game (index.html, as players get it) started cold in a
// hidden Electron window, on this PC and on a slowed "phone": how long to the title screen, what the start reads
// (code, effect strips, other files, in MB), when the last effect strip arrives, and the memory the app holds at the
// title and after a short fight (the whole app, the page, the graphics process). Several runs, middle value kept.
//
//   npx electron tools/start-check.cjs                      PC and phone, 3 runs each
//   npx electron tools/start-check.cjs --only pc --runs 5
//   npx electron tools/start-check.cjs --old HEAD~1 --swap src/render/fx-sprites.js
//                                       a fair before/after on the same day: each run is done twice, in turns, once
//                                       with the named files as they were at that commit (the rest as now)
//   npx electron tools/start-check.cjs --refuse assets/fx/  what the start costs without a folder (its files refused)
//   npx electron tools/start-check.cjs --film first-use.mp4 also film a cold start straight into a fight (PC): the
//                                       Warrior's first blows on a meadow monster and the Queen Bee's first Royal Honey
//                                       Bomb, stepped one game frame per picture so it plays at true speed
//   npx electron tools/start-check.cjs --root <folder>      run the game from another folder, such as the installer's own
//                                       files (node tools/ship.mjs --copy <folder>): files it asks for and can't find are listed
//   npx electron tools/start-check.cjs --out <file.json>    where the numbers go (default: the outbox, start-check/)
//   npx electron tools/start-check.cjs --put src/render/mobs/index.js <file>
//                                       a try-out: that game file served from another file (several --put allowed);
//                                       with --old (no --swap needed), each run is done twice, in turns, with and without
//   npx electron tools/start-check.cjs --profile --runs 1   where the start's time goes, up to the title: reading the
//                                       code files, compiling, each file's own setup, the rest (a processor profile;
//                                       the raw profile is saved beside the numbers, for Chrome's or VS Code's viewer)
//
// Nothing shows on screen: every window is hidden (never shown or focused), kept at full speed. The player's saves are
// never touched: each run has its own empty storage in a temp folder, deleted after. The
// phone is this PC's processor slowed 4 times at an iPhone 14's screen, sideways: an estimate. Other programs busy
// on the PC move the times a lot; compare runs made in turns (--old), never against an old day's numbers.
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const REPO = path.resolve(__dirname, '..');
const OUTBOX = process.env.TENGU_OUT ?? (fs.existsSync(path.resolve(REPO, '..', 'tv')) ? path.resolve(REPO, '..', 'tv') : path.join(REPO, 'out'));
const PHONE = { w: 844, h: 390, dpr: 3, cpu: 4 };

// --name value pairs (a --swap may be given several times).
function parseArgs(argv) {
  const o = { only: null, runs: 3, old: null, swap: [], refuse: null, film: null, out: null, one: null, as: 'now', root: null, profile: false, put: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].replace(/^--/, '');
    if (!(k in o)) continue;
    if (k === 'profile') { o.profile = true; continue; }
    const v = argv[++i];
    if (k === 'swap') o.swap.push(v.replace(/\\/g, '/').replace(/^\//, ''));
    else if (k === 'put') o.put.push([v.replace(/\\/g, '/').replace(/^\//, ''), path.resolve(argv[++i])]);
    else o[k] = k === 'runs' ? Math.max(1, Number(v) || 1) : v;
  }
  if (o.old && !o.swap.length && !o.put.length) throw new Error('--old needs --swap <file> (the files to take from that commit)');
  return o;
}

const median = (xs) => {
  const s = xs.filter((x) => x != null).sort((a, b) => a - b);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : null;
};

// Middle values of a set of runs, the fields a report needs.
function summary(runs) {
  const pick = (f) => median(runs.map(f));
  return {
    runs: runs.length,
    titleMs: pick((r) => r.titleMs),
    lastFxMs: pick((r) => r.lastFxMs),
    readMB: pick((r) => r.read.totalMB),
    fxMB: pick((r) => r.read.fxMB),
    codeMB: pick((r) => r.read.codeMB),
    titleMemMB: pick((r) => r.mem.title.total),
    titlePageMB: pick((r) => r.mem.title.page),
    fightMemMB: pick((r) => r.mem.fight.total),
    fightPageMB: pick((r) => r.mem.fight.page),
  };
}

// The app's processes grouped (Electron's getAppMetrics): working set in MB.
function byKind(metrics) {
  const out = { total: 0, page: 0, gpu: 0, app: 0, other: 0 };
  for (const p of metrics) {
    const mb = Math.round((p.memory?.workingSetSize ?? 0) / 1024);
    const k = p.type === 'Tab' ? 'page' : p.type === 'GPU' ? 'gpu' : p.type === 'Browser' ? 'app' : 'other';
    out[k] += mb;
    out.total += mb;
  }
  return out;
}

// Where a processor profile's time went: idle (waiting for files), the garbage collector, the engine's own work
// (mostly compiling), and the game's code by file and by folder, each file's own setup (its top level) apart.
function profileSummary(p) {
  const nodes = new Map(p.nodes.map((n) => [n.id, n]));
  const self = new Map();
  for (let i = 0; i < p.samples.length; i++) self.set(p.samples[i], (self.get(p.samples[i]) ?? 0) + (p.timeDeltas[i] ?? 0) / 1000);
  const kinds = {}, files = {}, dirs = {}, setup = {};
  let total = 0;
  for (const [id, ms] of self) {
    total += ms;
    const n = nodes.get(id);
    const { functionName: fn, url } = n.callFrame;
    const rel = url.replace(/^app:\/\/tengu\//, '');
    const kind = fn === '(idle)' ? 'idle' : fn === '(garbage collector)' ? 'garbage' : fn === '(program)' ? 'engine' : fn === '(root)' ? 'engine' : rel.startsWith('src/') ? 'game' : 'other';
    kinds[kind] = (kinds[kind] ?? 0) + ms;
    if (kind !== 'game') continue;
    files[rel] = (files[rel] ?? 0) + ms;
    const d = rel.split('/').slice(0, 3).join('/');
    dirs[d] = (dirs[d] ?? 0) + ms;
    if (n.callFrame.lineNumber === 0 && n.callFrame.columnNumber === 0) setup[rel] = (setup[rel] ?? 0) + ms;
  }
  const top = (o, k = 15) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k).map(([f, ms]) => [f, Math.round(ms)]);
  return { totalMs: Math.round(total), kinds: Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, Math.round(v)])), setupMs: Math.round(Object.values(setup).reduce((a, b) => a + b, 0)), topSetup: top(setup), topFiles: top(files), topFolders: top(dirs) };
}

module.exports = { parseArgs, median, summary, byKind, profileSummary };

// (run by Electron: its main process; a test only borrows the helpers above)
if (process.type === 'browser') main();

function main() {
  const { app, BrowserWindow, protocol, net } = require('electron');
  require('./studio/core/quiet.cjs')('start-check');
  const args = process.argv.slice(process.argv.findIndex((a) => a.endsWith('start-check.cjs')) + 1);
  const opt = parseArgs(args);
  const machines = opt.only ? [opt.only] : ['pc', 'phone'];
  const log = (...a) => console.log('[start-check]', ...a);
  // Each run is a fresh app of its own (nothing cached, no memory carried over): this one only hands them out.
  if (!opt.one) {
    const { spawnSync } = require('node:child_process');
    const run = (machine, as, film) => {
      const a = [__filename, '--one', machine, '--as', as, ...(opt.old ? ['--old', opt.old] : []), ...opt.swap.flatMap((s) => ['--swap', s]), ...(opt.refuse ? ['--refuse', opt.refuse] : []), ...(opt.root ? ['--root', opt.root] : []), ...(opt.profile ? ['--profile'] : []), ...opt.put.flatMap((p) => ['--put', ...p]), ...(film ? ['--film', film] : [])];
      const p = spawnSync(process.execPath, a, { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 600000 });
      const line = (p.stdout ?? '').split(/\r?\n/).find((l) => l.startsWith('RESULT '));
      if (!line) throw new Error(`a ${machine} run failed: ${(p.stdout ?? '').slice(-800)} ${(p.stderr ?? '').slice(-800)}`);
      const r = JSON.parse(line.slice(7));
      // (a run's app can't remove its own folder while it runs: done here, once it has closed)
      try { fs.rmSync(r.tmp, { recursive: true, force: true, maxRetries: 10 }); } catch {}
      return r;
    };
    app.whenReady().then(() => {
      try {
        const out = { at: new Date().toISOString(), commit: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: REPO }).toString().trim(), old: opt.old, swap: opt.swap, refuse: opt.refuse, root: opt.root, machines: {} };
        for (const m of machines) {
          const now = [], before = [];
          for (let i = 0; i < opt.runs; i++) {
            // in turns, the order swapped each time, so a busy moment on the PC lands on both
            for (const as of opt.old ? (i % 2 ? ['old', 'now'] : ['now', 'old']) : ['now']) {
              const r = run(m, as, null);
              (as === 'old' ? before : now).push(r);
              log(m, as === 'old' ? `as at ${opt.old}` : 'now', `title ${r.titleMs} ms, read ${r.read.totalMB} MB (strips ${r.read.fxMB}), memory at title ${r.mem.title.total} MB, in a fight ${r.mem.fight.total} MB`);
              if (r.profile) log(m, 'where the start went:', JSON.stringify(r.profile));
            }
          }
          out.machines[m] = { now: summary(now), ...(opt.old ? { before: summary(before) } : {}), runs: [...now, ...before] };
          log(m, 'middle values:', JSON.stringify({ now: out.machines[m].now, before: out.machines[m].before }));
        }
        if (opt.film) {
          const file = path.isAbsolute(opt.film) ? opt.film : path.join(OUTBOX, 'start-check', opt.film);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          const r = run('pc', 'now', file);
          out.film = { file, readyAtTitle: r.readyAtTitle, readyInFight: r.readyInFight, ...r.film, errors: r.errors, missing: r.missing };
          log('film', JSON.stringify(out.film));
        }
        const file = opt.out ?? path.join(OUTBOX, 'start-check', `start-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify(out, null, 2));
        log('saved', file);
        app.exit(0);
      } catch (e) { log('failed:', String(e?.stack ?? e)); app.exit(1); }
    });
    return;
  }
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tengu-start-'));
  app.setPath('userData', path.join(TMP, 'app'));
  for (const s of ['disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows']) app.commandLine.appendSwitch(s);
  app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
  app.commandLine.appendSwitch('enable-precise-memory-info');
  app.commandLine.appendSwitch('js-flags', '--expose-gc');
  protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
  const oldFiles = Object.fromEntries(opt.old ? opt.swap.map((f) => [`/${f}`, execFileSync('git', ['show', `${opt.old}:${f}`], { cwd: REPO, maxBuffer: 1 << 28 })]) : []);
  // (--put: served in place of the game's file on the runs that are not "as at --old")
  const putFiles = Object.fromEntries(opt.put.map(([f, from]) => [`/${f}`, fs.readFileSync(from)]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const finish = (code) => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {} app.exit(code); };
  process.on('unhandledRejection', (e) => { log('failed:', String(e?.stack ?? e)); finish(3); });

  app.whenReady().then(async () => {
    let served = null;
    let useOld = false;
    const GAME = opt.root ? path.resolve(opt.root) : REPO;
    const missing = [];
    protocol.handle('app', (req) => {
      const { pathname } = new URL(req.url);
      const p = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
      const file = path.normalize(path.join(GAME, p));
      if (!file.startsWith(GAME)) return new Response('Not found', { status: 404 });
      if (!(useOld && oldFiles[p]) && !(!useOld && putFiles[p]) && !fs.existsSync(file)) { if (missing.length < 50) missing.push(p); return new Response('Not found', { status: 404 }); }
      if (opt.refuse && p.startsWith(`/${opt.refuse}`)) return new Response('refused', { status: 404 });
      const kind = p.startsWith('/assets/fx/') ? 'fx' : p.endsWith('.js') ? 'code' : 'other';
      if (!useOld && putFiles[p]) {
        served?.add(kind, putFiles[p].length);
        return new Response(putFiles[p], { headers: { 'content-type': 'text/javascript' } });
      }
      if (useOld && oldFiles[p]) {
        served?.add(kind, oldFiles[p].length);
        return new Response(oldFiles[p], { headers: { 'content-type': p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' } });
      }
      try { served?.add(kind, fs.statSync(file).size); } catch {}
      return net.fetch(pathToFileURL(file).toString());
    });

    // One cold start: fresh storage, empty caches.
    async function run(machine, old, film) {
      useOld = old;
      // (a real window that is never shown, as the studio's page runner does: nothing ever on the player's screen)
      const win = new BrowserWindow({ show: false, width: 1280, height: 720, useContentSize: true, webPreferences: { backgroundThrottling: false } });
      const wc = win.webContents;
      const errors = [];
      // errors, and any effect strip the list missed (render/fx-sprites.js warns)
      // (Electron 35 and later: the details are on the event; the old extra arguments are read too.)
      wc.on('console-message', (e, level, message) => {
        const lv = e?.level ?? level;
        const text = String(e?.message ?? message);
        if ((lv === 'error' || lv >= 3 || /^Effect strip/.test(text)) && errors.length < 20) errors.push(text.slice(0, 200));
      });
      await wc.loadURL('about:blank');
      wc.debugger.attach('1.3');
      const cdp = (m, p = {}) => wc.debugger.sendCommand(m, p);
      if (film) { await cdp('Page.enable'); await cdp('Page.addScriptToEvaluateOnNewDocument', { source: FILM_RIG }); }
      if (machine === 'phone') {
        await cdp('Emulation.setDeviceMetricsOverride', { width: PHONE.w, height: PHONE.h, deviceScaleFactor: PHONE.dpr, mobile: true, screenOrientation: { type: 'landscapePrimary', angle: 90 } });
        await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
        await cdp('Emulation.setCPUThrottlingRate', { rate: PHONE.cpu });
      }
      const js = (code) => wc.executeJavaScript(`(async () => { ${code} })()`);
      const read = { totalMB: 0, fxMB: 0, codeMB: 0, otherMB: 0, fx: 0, lastFx: 0 };
      const t0 = Date.now();
      served = { add(kind, bytes) { read.totalMB += bytes / 1e6; read[`${kind}MB`] += bytes / 1e6; if (kind === 'fx') { read.fx++; read.lastFx = Date.now() - t0; } } };
      if (opt.profile) { await cdp('Profiler.enable'); await cdp('Profiler.setSamplingInterval', { interval: 250 }); await cdp('Profiler.start'); }
      const loaded = new Promise((r) => wc.once('did-finish-load', r));
      wc.loadURL('app://tengu/index.html');
      await loaded;
      const titleMs = await js(`for (let i = 0; i < 3000; i++) { if (globalThis.__tengu?.screen === 'title') { await new Promise(r => requestAnimationFrame(r)); return Math.round(performance.now()); } await new Promise(r => setTimeout(r, 10)); } return null;`);
      let profile = null;
      if (opt.profile) {
        const { profile: raw } = await cdp('Profiler.stop');
        const dir = path.join(OUTBOX, 'start-check');
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, `start-${machine}.cpuprofile`), JSON.stringify(raw));
        // (the files' own reading times, from the page: when the first and last code file came in)
        const files = await js(`const e = performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js'));
          let n = 0; const c = () => { n++; if (n < 1e6) requestAnimationFrame(c); }; requestAnimationFrame(c); await new Promise(r => setTimeout(r, 1000));
          return { code: e.length, firstMs: Math.round(Math.min(...e.map((r) => r.startTime))), lastMs: Math.round(Math.max(...e.map((r) => r.responseEnd))), framesPerSecond: n };`);
        profile = { ...profileSummary(raw), files };
      }
      // How many of the effect strips the game draws are ready the moment the title shows.
      const ready = () => js(`try { const fx = await import('/src/render/fx-sprites.js'); const { FX_GROUPS } = await import('/src/render/fx-groups.js');
        const c = document.createElement('canvas').getContext('2d'); const out = {};
        for (const [g, names] of Object.entries(FX_GROUPS)) out[g] = names.filter((n) => fx.fxSprite(c, n, -999, -999, { p: 0 })).length + '/' + names.length;
        return out; } catch { return null; }`);
      const readyAtTitle = film || !old ? await ready() : null;
      // until the strips stop arriving (or 90 s)
      let last = -1, still = 0;
      for (const until = Date.now() + 90000; Date.now() < until && still < 6; ) { await sleep(500); if (read.fx === last) still++; else { still = 0; last = read.fx; } }
      const mem = async () => { await js('gc(); await new Promise(r => setTimeout(r, 200)); gc(); return 1;'); return byKind(app.getAppMetrics()); };
      await sleep(2000);
      const memTitle = await mem();
      const result = { machine, old, titleMs, profile, lastFxMs: read.fx ? read.lastFx : null, readyAtTitle, read: { totalMB: +read.totalMB.toFixed(1), fxMB: +read.fxMB.toFixed(1), codeMB: +read.codeMB.toFixed(1), otherMB: +read.otherMB.toFixed(1), fxFiles: read.fx }, mem: { title: memTitle }, errors };
      // Into a fight: a throwaway level-35 Warrior with a sword, in the meadow beside the Queen Bee and a monster.
      await js(`
        const gm = await import('/src/world/gm.js'); const world = await import('/src/world/world.js'); const coop = await import('/src/world/coopboss.js'); const items = await import('/src/core/items.js');
        window.twzt.start('Check');
        for (let i = 0; i < 300 && !__tengu.world?.body; i++) await new Promise(r => setTimeout(r, 10));
        const w = __tengu.world; w.scene = null; w.cine = null;
        gm.gmCommand(w, 'level', ['35']); gm.gmCommand(w, 'job', ['warrior']); w.god = true;
        if (w.char.tutorial) w.char.tutorial.step = 99;
        w.char.equipment.weapon = items.makeEquip('sword_0', {});
        world.loadMap(w, 'meadow1', null); w.scene = null; w.cine = null; w.mobs.length = 0;
        gm.gmCommand(w, 'spawn', ['queenbee']);
        const qb = w.mobs.find(m => m.def.id === 'queenbee'); qb.x = w.body.x + 150; qb.y = w.body.y;
        coop.armBoss(w, qb); qb.coop.mechs.find(m => m.def.kind === 'split').next = 1.6; window.__qb = qb;
        const sp = (w.map.spawns ?? []).map(s => s.mob ?? s.id).find(id => id && id !== 'queenbee');
        gm.gmCommand(w, 'spawn', [sp]);
        const mob = w.mobs.find(m => m.def.id === sp); mob.x = w.body.x + 46; mob.y = w.body.y; mob.hp = mob.maxHp = 99999;
        window.K = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code.startsWith('Key') ? code.slice(3).toLowerCase() : code, bubbles: true }));
        return 1;`);
      if (film) {
        // (the game's own fade from the title into the world first: nothing has been swung yet)
        await sleep(1500);
        result.readyInFight = await ready();
        result.film = await filmFight(wc, js, film);
      } else {
        await js(`let t = 0; window.__play = setInterval(() => { t++; K(t % 8 < 6 ? 'keydown' : 'keyup', 'KeyZ'); if (t % 23 === 0) { K('keydown', 'KeyQ'); setTimeout(() => K('keyup', 'KeyQ'), 80); } }, 100); return 1;`);
        await sleep(10000);
        await js(`clearInterval(window.__play); K('keyup', 'KeyZ'); return 1;`);
      }
      result.mem.fight = await mem();
      result.missing = [...missing];
      served = null;
      return result;
    }

    const r = await run(opt.one, opt.as === 'old', opt.film);
    console.log('RESULT ' + JSON.stringify({ ...r, tmp: TMP }));
    app.exit(0);
  });

  // The film: the page's animation frames handed out by hand, one game frame (1/60 s) per picture.
  async function filmFight(wc, js, file) {
    await js(`__film.start(performance.now()); __qb.coop.mechs.find(m => m.def.kind === 'split').next = 1.6; return 1;`);
    // (a hidden window's first capture can come back blank: a few untimed pictures first, thrown away)
    for (let i = 0; i < 3; i++) { await js(`__film.step(0); await __film.paint(); return 1;`); await wc.capturePage(); }
    const plan = { 4: ['keydown', 'KeyZ'], 40: ['keyup', 'KeyZ'], 46: ['keydown', 'KeyZ'], 80: ['keyup', 'KeyZ'], 100: ['keydown', 'KeyQ'], 106: ['keyup', 'KeyQ'], 170: ['keydown', 'KeyZ'], 200: ['keyup', 'KeyZ'] };
    const frames = [];
    let ringFrame = -1;
    for (let i = 0; i < 60 * 7; i++) {
      if (plan[i]) await js(`K('${plan[i][0]}', '${plan[i][1]}'); return 1;`);
      const ring = await js(`__film.step(1000 / 60); await __film.paint(); return !!__qb.coop?.mechs.find(m => m.def.kind === 'split')?.ring;`);
      if (ring && ringFrame < 0) ringFrame = i;
      frames.push((await wc.capturePage()).toJPEG(92));
    }
    await js(`__film.stop(); return 1;`);
    const ffmpeg = require('ffmpeg-static');
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'mjpeg', '-framerate', '60', '-i', 'pipe:0', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', file], { input: Buffer.concat(frames), maxBuffer: 1 << 30 });
    return { frames: frames.length, ringFrame };
  }
}

// In the page before anything runs (film only): animation frames can be handed out by hand.
const FILM_RIG = `(() => {
  const real = window.requestAnimationFrame.bind(window);
  let film = false, q = [], vt = 0;
  window.requestAnimationFrame = (cb) => { if (film) { q.push(cb); return q.length; } return real(cb); };
  window.__film = {
    start(now) { vt = now; film = true; },
    step(ms) { vt += ms; const cbs = q; q = []; for (const cb of cbs) cb(vt); },
    paint() { return new Promise((r) => real(() => real(r))); },
    stop() { film = false; const cbs = q; q = []; for (const cb of cbs) real(cb); },
  };
})();`;
