// The timed speed check (the engine check's upgrade 1, 2026-12-13): the real game (index.html and its loop, as
// players get it) in an Electron window that is never shown, timed frame by frame on this PC and on a slowed "phone", with where
// the drawing's time goes. It sits beside the repaint count (tools/perf-check.mjs, `npm run speed`), which still
// guards what it guards: that one counts work on a pretend screen and never times anything; this one times.
//
//   npm run speed:timed                       PC and phone, compared with the saved baseline
//   npm run speed:timed -- --save             ... and the run becomes the new baseline (tools/data/speed-baseline.json)
//   npm run speed:timed -- --only pc          one machine (pc | phone)
//   npm run speed:timed -- --places field,boss
//   npm run speed:timed -- --root <folder>    time the game files in another folder (an older copy, say)
//   npm run speed:timed -- --out <file.json>  where this run's numbers go (default: the system's temp folder)
//   npm run speed:timed -- --gpu              draw on the graphics card's shared surface (see below)
//   npm run speed:timed -- --probe <file.js>  after each place's timing, run that file's code in the game (an async
//                                             function body; __tengu, M and P are there) and keep what it returns
//                                             beside the place's numbers (a look inside, e.g. what the monsters do)
//
// The player's saves are never touched: the game runs with its own empty storage in a temp folder, deleted after.
// Nothing shows on the screen, ever (the player's rule, 2026-12-13): the window is never shown, and it draws
// offscreen at up to 240 frames a second (a hidden ordinary window gets about 2 a second), so a frame's time is the
// game's own work and not the monitor's refresh. --gpu draws it on the graphics card's shared surface instead.
// Each place: the first second after arriving (the first-visit hitch), then a warm-up, then real play with real key
// presses (the attack held, walking, jumping, skills) timed for SECS, then a short processor profile for the
// breakdown. The phone is this PC's processor slowed 4 times (about a mid-range phone) at an iPhone 14's screen,
// sideways, with touch: an estimate, since the graphics card isn't slowed.
// Frame times move with whatever else the PC is doing: run before and after back to back, with nothing heavy running
// (other game windows, films, test runs), and run twice to see the spread.
const { app, BrowserWindow, protocol, net } = require('electron');
// (never an error box on the screen, and a stop by itself when its caller has gone: core/quiet.cjs)
require('./core/quiet.cjs')('speedtime');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { pathToFileURL } = require('node:url');

const REPO = path.resolve(__dirname, '..', '..');
const { breakdown, compare } = require('./core/speedtime.cjs');
const BASELINE = path.join(REPO, 'tools', 'data', 'speed-baseline.json');
const args = process.argv.slice(process.argv.findIndex((a) => a.endsWith('speedtime.cjs')) + 1);
const opt = (name, def = null) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? def : args[i + 1];
};
const ROOT = path.resolve(opt('root', REPO));
const SAVE = args.includes('--save');
const MACHINES = (opt('only') ?? 'pc,phone').split(',');
const PLACES = opt('places')?.split(',') ?? null;
const SECS = Number(opt('secs', 8));
const WARM = Number(opt('warm', 3));
const GPU = args.includes('--gpu');
const PROBE = opt('probe') ? fs.readFileSync(path.resolve(opt('probe')), 'utf8') : null;
const OUT = opt('out', path.join(os.tmpdir(), `tengu-speed-${Date.now()}.json`));

const MACHINE = {
  pc: { w: 1280, h: 720, dpr: 1 },
  phone: { w: 844, h: 390, dpr: 3, mobile: true, cpu: 4 },
};
// The places, as the engine check measured them: a town walked through, a field and the most packed field fought
// in, the Manor's last boss with the group, the Mochi Garden with Mochi, and the town with eight windows open.
const ALL_PLACES = ['town', 'field', 'packed', 'boss', 'garden', 'windows'];

// (Storage left by an earlier run that Windows wouldn't let go of is cleared first.)
for (const old of fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith('tengu-speed-store-'))) {
  try {
    fs.rmSync(path.join(os.tmpdir(), old), { recursive: true, force: true });
  } catch {
    // (still in use)
  }
}
const store = fs.mkdtempSync(path.join(os.tmpdir(), 'tengu-speed-store-'));
app.setPath('userData', store);
for (const s of ['ignore-gpu-blocklist', 'enable-gpu-rasterization', 'enable-precise-memory-info', 'disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows']) app.commandLine.appendSwitch(s);
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);

const log = (...a) => console.log(...a);
const done = (code) => {
  try {
    fs.rmSync(store, { recursive: true, force: true });
  } catch {
    // (Windows may still hold a file for a moment; the temp folder is cleared by the system anyway.)
  }
  app.exit(code);
};
process.on('unhandledRejection', (e) => {
  console.error('The timed speed check stopped:', e?.stack ?? e);
  done(3);
});

async function runMachine(kind) {
  const M = MACHINE[kind];
  const win = new BrowserWindow({ show: false, width: 1280, height: 720, useContentSize: true, webPreferences: { backgroundThrottling: false, offscreen: GPU ? { useSharedTexture: true } : true } });
  const wc = win.webContents;
  wc.setFrameRate(240);
  if (GPU) wc.on('paint', (e) => e.texture?.release());
  const errors = [];
  // (Electron 35 and later: the details are on the event; the old extra arguments are read too.)
  wc.on('console-message', (e, level, message, line, src) => {
    const lv = e?.level ?? level;
    if ((lv === 'error' || lv >= 3) && errors.length < 20) errors.push(`${String(e?.message ?? message).slice(0, 200)} @ ${String(e?.sourceId ?? src).replace('app://tengu/', '')}:${e?.lineNumber ?? line}`);
  });
  await wc.loadURL('app://tengu/__blank');
  const dbg = wc.debugger;
  dbg.attach('1.3');
  const cdp = (m, p = {}) => dbg.sendCommand(m, p);
  const js = (code) => wc.executeJavaScript(`(async () => { ${code} })()`);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  if (M.mobile || M.dpr !== 1) await cdp('Emulation.setDeviceMetricsOverride', { width: M.w, height: M.h, deviceScaleFactor: M.dpr, mobile: Boolean(M.mobile), screenOrientation: { type: 'landscapePrimary', angle: 90 } });
  if (M.mobile) {
    await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await cdp('Emulation.setEmitTouchEventsForMouse', { enabled: true, configuration: 'mobile' });
  }
  if (M.cpu) await cdp('Emulation.setCPUThrottlingRate', { rate: M.cpu });

  // Start-up: page load to the title screen's first frame.
  const t0 = Date.now();
  const loaded = new Promise((r) => wc.once('did-finish-load', r));
  wc.loadURL('app://tengu/index.html');
  await loaded;
  const title = await js(`for (let i = 0; i < 1500; i++) { if (globalThis.__tengu?.screen === 'title') { await new Promise((r) => requestAnimationFrame(r)); return performance.now(); } await new Promise((r) => setTimeout(r, 20)); } return -1;`);
  const out = { machine: kind, screen: `${M.w} x ${M.h}`, slowedBy: M.cpu ?? 1, startup: { pageLoadMs: Date.now() - t0, titleMs: Math.round(title) }, places: {}, errors };

  await js(`
    window.P = {
      async frames(sec) {
        const iv = []; let last = null; const end = performance.now() + sec * 1000;
        await new Promise((res) => { const f = (t) => { if (last != null) iv.push(t - last); last = t; if (t < end) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
        return iv;
      },
      stat(iv) {
        const s = [...iv].sort((a, b) => a - b); const sum = iv.reduce((a, b) => a + b, 0);
        const at = (q) => +s[Math.min(s.length - 1, Math.floor(s.length * q))].toFixed(1);
        return { frames: iv.length, fps: +(iv.length / sum * 1000).toFixed(1), avgMs: +(sum / iv.length).toFixed(2), p50: at(0.5), p95: at(0.95), p99: at(0.99), max: +s[s.length - 1].toFixed(1), over25ms: iv.filter((v) => v > 25).length, over50ms: iv.filter((v) => v > 50).length };
      },
      key(type, code) { window.dispatchEvent(new KeyboardEvent(type, { code, key: code.startsWith('Key') ? code.slice(3).toLowerCase() : code, bubbles: true })); },
      held: new Set(),
      hold(code) { if (!this.held.has(code)) { this.held.add(code); this.key('keydown', code); } },
      up(code) { if (this.held.delete(code)) this.key('keyup', code); },
      allUp() { for (const c of [...this.held]) this.up(c); },
      play: null,
      startPlay(kind) {
        this.stopPlay();
        let t = 0;
        this.play = setInterval(() => {
          t++;
          const dir = Math.floor(t / (kind === 'fight' ? 20 : 60)) % 2 ? 'ArrowLeft' : 'ArrowRight';
          this.up(dir === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'); this.hold(dir);
          if (kind !== 'fight') return;
          this.hold('KeyZ');
          if (t % 15 === 0) { this.key('keydown', 'Space'); setTimeout(() => this.key('keyup', 'Space'), 120); }
          if (t % 23 === 0) { const k = ['KeyQ', 'KeyW', 'KeyE', 'KeyA', 'KeyS'][t % 5]; this.key('keydown', k); setTimeout(() => this.key('keyup', k), 80); }
        }, 100);
      },
      // A fixed piece of work (sums and canvas shapes), timed: how busy the PC was, so two runs can be told apart
      // from a PC that had other things running (best of three, in ms).
      reference() {
        const c = new OffscreenCanvas(256, 256).getContext('2d'); let best = Infinity, x = 0;
        for (let k = 0; k < 3; k++) {
          const t = performance.now();
          for (let i = 0; i < 2e6; i++) x += Math.sin(i) * Math.sqrt(i);
          for (let i = 0; i < 400; i++) { c.beginPath(); c.arc((i * 37) % 256, (i * 91) % 256, 20, 0, 6.28); c.fillStyle = i % 2 ? '#f0a' : '#0af'; c.fill(); }
          c.getImageData(0, 0, 1, 1);
          best = Math.min(best, performance.now() - t);
        }
        return x === 1 ? 0 : +best.toFixed(1);
      },
      stopPlay() { if (this.play) clearInterval(this.play); this.play = null; this.allUp(); },
    };
    window.M = {
      world: await import('/src/world/world.js'),
      pixel: await import('/src/render/pixel.js'),
      gm: await import('/src/world/gm.js'),
      dungeon: await import('/src/world/dungeon.js'),
      dungeons: (await import('/src/data/dungeons.js')).DUNGEONS,
    };
    // A throwaway level-35 Warrior in this run's own storage, who can't be hurt.
    window.twzt.start('Timer');
    return 1;`);
  await sleep(1500);
  await js(`const w = __tengu.world; w.scene = null; w.cine = null; M.gm.gmCommand(w, 'level', ['35']); M.gm.gmCommand(w, 'job', ['warrior']); w.god = true; if (w.char.tutorial) w.char.tutorial.step = 99; return 1;`);
  if (M.mobile) {
    // (A tap, so the touch controls show as they do on a phone.)
    await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: M.w / 2, y: 20 }] });
    await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  // Arriving somewhere: how long the map change itself took, and the first second there.
  const arrive = (code) => js(`
    const w = __tengu.world; const t = performance.now();
    ${code}
    const load = performance.now() - t;
    w.scene = null; w.cine = null; w.god = true;
    const iv = await P.frames(1.0);
    return { map: w.map.id, loadMs: +load.toFixed(1), firstSecondWorstMs: +Math.max(...iv).toFixed(1), firstSecondFps: P.stat(iv).fps };`);
  const goMap = (id) => arrive(`M.world.loadMap(w, ${JSON.stringify(id)}, null);`);
  const setups = {
    town: () => goMap('sprout'),
    field: () => goMap('meadow1'),
    packed: () => goMap('starfall'),
    boss: async () => {
      const r = await arrive(`w.dungeon = null; M.world.loadMap(w, M.dungeons.manor.gate, 'start'); M.dungeon.startRun(w, 'manor'); M.world.loadMap(w, 'manor6', null);`);
      await sleep(1500);
      await js(`const w = __tengu.world; w.scene = null; w.cine = null; return 1;`);
      return r;
    },
    garden: () => arrive(`w.dungeon = null; for (let i = 0; i < 6; i++) M.gm.gmCommand(w, 'mochi', []); M.world.loadMap(w, 'garden', null);`),
    windows: async () => {
      const r = await goMap('sprout');
      await js(`const ui = __tengu.ui; for (const n of ['bag', 'stats', 'skills', 'quests', 'equip', 'book', 'collection', 'map']) if (ui.windows[n]) ui.windows[n].open = true; return 1;`);
      return r;
    },
  };
  const PLAY = { town: 'walk', garden: 'walk', windows: 'walk' };

  for (const place of PLACES ?? ALL_PLACES) {
    if (!setups[place]) throw new Error(`No place called "${place}" (places: ${ALL_PLACES.join(', ')})`);
    const arrived = await setups[place]();
    await js(`P.startPlay(${JSON.stringify(PLAY[place] ?? 'fight')}); return 1;`);
    await sleep(WARM * 1000);
    const r = await js(`
      const busy = P.reference();
      globalThis.__frameTimes.reset();
      const lt = []; const obs = new PerformanceObserver((l) => { for (const e of l.getEntries()) lt.push(e.duration); });
      try { obs.observe({ entryTypes: ['longtask'] }); } catch {}
      const iv = await P.frames(${SECS});
      obs.disconnect();
      const parts = Object.fromEntries(Object.entries(globalThis.__frameTimes.summary()).map(([k, v]) => [k, { avg: +v.avg.toFixed(2), p99: +v.p99.toFixed(2) }]));
      // (What the drawing spends outside its named layers: the glow, the colour filter, the windows and the HUD.)
      if (parts.draw) parts['draw:rest'] = { avg: +Math.max(0, parts.draw.avg - Object.entries(parts).filter(([k]) => k.startsWith('draw:')).reduce((a, [, v]) => a + v.avg, 0)).toFixed(2), p99: null };
      const w = __tengu.world;
      return { ...P.stat(iv), referenceMs: busy, parts, longTasks: lt.length, monsters: w.mobs.filter((m) => m.hp > 0).length, glowOff: M.pixel.gfx.noGlow, lightOff: M.pixel.gfx.noLight, pictureMemory: M.pixel.cacheInfo() };`);
    if (PROBE) {
      r.probe = await js(PROBE);
      log(`${kind} ${place} probe: ${JSON.stringify(r.probe)}`);
    }
    // The breakdown: a short processor profile after the timing, so it never slows the timed frames.
    await cdp('Profiler.enable');
    await cdp('Profiler.setSamplingInterval', { interval: 250 });
    await cdp('Profiler.start');
    await sleep(3000);
    const { profile } = await cdp('Profiler.stop');
    await js(`P.stopPlay(); for (const n of Object.keys(__tengu.ui.windows)) __tengu.ui.windows[n].open = false; return 1;`);
    out.places[place] = { arrived, ...r, where: breakdown(profile) };
    const draws = Object.entries(r.parts).filter(([k]) => k.startsWith('draw:')).map(([k, v]) => `${k.slice(5)} ${v.avg}`).join(', ');
    log(`${kind} ${place} (PC reference ${r.referenceMs} ms): ${r.fps} frames/s, slowest 1% ${r.p99} ms, worst ${r.max} ms | drawing ${r.parts.draw?.avg ?? '?'} ms (${draws}) | logic ${r.parts.logic?.avg ?? '?'} ms | first second there: worst ${arrived.firstSecondWorstMs} ms`);
  }
  win.destroy();
  return out;
}

// (Closing one machine's window must not end the run before the next.)
app.on('window-all-closed', () => {});
app.whenReady().then(async () => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    // (An empty page to set the screen up on before the game loads.)
    if (pathname === '/__blank') return new Response('<!doctype html><title>speed</title>', { headers: { 'content-type': 'text/html' } });
    const rel = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
    let file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) return new Response('Not found', { status: 404 });
    // (A copy of the game's code may leave the big pictures and sounds out: they come from the game folder.)
    if (ROOT !== REPO && !fs.existsSync(file)) file = path.normalize(path.join(REPO, rel));
    return net.fetch(pathToFileURL(file).toString());
  });
  // (How many other Electron and Node programs were running: other game windows and tests slow the frames.)
  let others = null;
  try {
    others = require('node:child_process').execSync('tasklist /fo csv /nh', { encoding: 'utf8' }).split(/\r?\n/).filter((l) => /^"(electron|node)\.exe"/i.test(l)).length;
  } catch {
    // (not Windows)
  }
  const run = { otherProgramsRunning: others, at: new Date().toISOString(), drawn: GPU ? 'offscreen, graphics card surface' : 'offscreen', root: ROOT === REPO ? 'the game folder' : ROOT, secs: SECS, warm: WARM, cpu: os.cpus()[0]?.model, machines: {} };
  for (const kind of MACHINES) {
    if (!MACHINE[kind]) throw new Error(`No machine called "${kind}" (pc, phone)`);
    run.machines[kind] = await runMachine(kind);
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(run, null, 1));
  log(`Numbers: ${OUT}`);
  if (fs.existsSync(BASELINE) && !SAVE) {
    const lines = compare(run, JSON.parse(fs.readFileSync(BASELINE, 'utf8')));
    if (lines.length) log(['Against the baseline:', ...lines].join('\n  '));
  }
  if (SAVE) {
    fs.writeFileSync(BASELINE, JSON.stringify(run, null, 1));
    log(`Saved as the baseline: ${BASELINE}`);
  }
  done(0);
});
