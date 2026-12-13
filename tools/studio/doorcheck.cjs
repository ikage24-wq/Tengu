// The door check (engine upgrade 21, 2026-12-13): walks the real game through real doors (the hero stood in a doorway,
// the real Up key pressed) on this PC and on a slowed "phone", and times every frame from just before the press to
// 2.5 s after arriving: the worst frame, how many were slow, how long the door held before the new map showed, and
// whether every monster there had its art when the map first showed (never late, blank or popping in). The route
// goes from map to map through their own doors, new maps first, so most steps are a first visit; going back through
// a door already used is a second visit, for comparison.
// Made for loading the monster art per area (engine upgrade 21, shelved: tv/engine-check/upgrade21/); useful for any
// work on map changes: run it before and after, back to back. Today's baseline (2026-12-13, PC): the worst frame after
// a door, middle of 11 first visits, 317 ms. With the per-area art put back, it also times jumps and pack loads.
//
//   npx electron tools/studio/doorcheck.cjs --only pc            the PC only (the phone is paused for now)
//   npx electron tools/studio/doorcheck.cjs                      PC and phone, 14 doors from Sprout Village
//   npx electron tools/studio/doorcheck.cjs --only pc --doors 20 --from meadow1
//   npx electron tools/studio/doorcheck.cjs --root <folder>      the game files in another folder (an older copy)
//   npx electron tools/studio/doorcheck.cjs --jumps 5            with the per-area art only: jumps straight to far maps
//                                       right after the start (a story scene, a warp), how long each held (default 3)
//   npx electron tools/studio/doorcheck.cjs --out <file.json>    where the numbers go (default: the outbox, doorcheck/)
//
// Nothing shows on the screen, ever: the window is never shown and draws offscreen at up to 240 frames a second (as
// the timed speed check does), so a frame's time is the game's own work. The game runs with its own empty storage
// in a temp folder, deleted after; no sound is played. The phone is this PC's processor slowed 4 times at an iPhone
// 14's screen, sideways: an estimate. Other programs busy on the PC move the times: compare runs made back to back.
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { pathToFileURL } = require('node:url');

const REPO = path.resolve(__dirname, '..', '..');
const OUTBOX = process.env.TENGU_OUT ?? (fs.existsSync(path.resolve(REPO, '..', 'tv')) ? path.resolve(REPO, '..', 'tv') : path.join(REPO, 'out'));
const MACHINE = { pc: { w: 1280, h: 720, dpr: 1 }, phone: { w: 844, h: 390, dpr: 3, mobile: true, cpu: 4 } };
// (maps a door can't simply be walked into: the game sends you elsewhere, asks first, or wants a group: dungeons)
const SKIP = (m) => !m || m.mochiRace || m.mochiShow || m.mochiSumo || m.garden || m.home || m.dungeon;
const doorsOf = (maps, at) => (maps[at]?.portals ?? []).filter((p) => p.to && !p.hidden && !p.dungeon && maps[p.to] && !SKIP(maps[p.to]) && p.to !== at);

// The way through: from `from`, `n` doors, each one in the map the last one led to. A door to a map not yet seen
// comes first (the one with the most doors of its own, so the walk doesn't corner itself); with none left here, the
// door back to the map seen longest ago.
function route(maps, from, n) {
  const seen = new Map([[from, 0]]);
  const out = [];
  let at = from;
  for (let i = 1; i <= n; i++) {
    const s = nextStep(maps, at, seen);
    if (!s) break;
    out.push(s);
    const p = { to: s.to };
    seen.set(p.to, i);
    at = p.to;
  }
  return out;
}

const median = (xs) => {
  const s = xs.filter((x) => x != null).sort((a, b) => a - b);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : null;
};

// One step: the door to take from `at`, given the maps seen so far (map -> step number).
function nextStep(maps, at, seen) {
  const doors = doorsOf(maps, at);
  if (!doors.length) return null;
  const fresh = doors.filter((p) => !seen.has(p.to)).sort((a, b) => doorsOf(maps, b.to).length - doorsOf(maps, a.to).length);
  const p = fresh[0] ?? [...doors].sort((a, b) => seen.get(a.to) - seen.get(b.to))[0];
  return { from: at, portal: p.id, to: p.to, first: !seen.has(p.to) };
}

module.exports = { route, nextStep, median };

if (process.type === 'browser') main();

function main() {
  const { app, BrowserWindow, protocol, net } = require('electron');
  require('./core/quiet.cjs')('doorcheck');
  const args = process.argv.slice(process.argv.findIndex((a) => a.endsWith('doorcheck.cjs')) + 1);
  const opt = (k, d = null) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d);
  const GAME = path.resolve(opt('root', REPO));
  const machines = (opt('only') ?? 'pc,phone').split(',');
  const DOORS = Number(opt('doors', 14));
  const FROM = opt('from', 'sprout');
  const JUMPS = Number(opt('jumps', 3));
  const log = (...a) => console.log('[doorcheck]', ...a);
  const store = fs.mkdtempSync(path.join(os.tmpdir(), 'tengu-doors-'));
  app.setPath('userData', store);
  for (const s of ['enable-precise-memory-info', 'disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows', 'mute-audio']) app.commandLine.appendSwitch(s);
  app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
  protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const done = (code) => { try { fs.rmSync(store, { recursive: true, force: true, maxRetries: 5 }); } catch {} app.exit(code); };
  process.on('unhandledRejection', (e) => { log('stopped:', String(e?.stack ?? e)); done(3); });

  app.whenReady().then(async () => {
    protocol.handle('app', (req) => {
      const { pathname } = new URL(req.url);
      const file = path.normalize(path.join(GAME, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
      if (!file.startsWith(GAME) || !fs.existsSync(file)) return new Response('Not found', { status: 404 });
      return net.fetch(pathToFileURL(file).toString());
    });
    const { MAPS } = await import(pathToFileURL(path.join(GAME, 'src/data/maps.js')).href);
    const steps = route(MAPS, FROM, DOORS);
    const out = { at: new Date().toISOString(), root: GAME === REPO ? null : GAME, from: FROM, route: steps.map((s) => `${s.from}>${s.to}`), machines: {} };
    for (const kind of machines) out.machines[kind] = await runMachine(kind, steps);
    const file = opt('out') ?? path.join(OUTBOX, 'doorcheck', `doors-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(out, null, 2));
    log('saved', file);
    for (const w of wins) w.destroy();
    done(0);
  });

  const wins = [];
  async function runMachine(kind, steps) {
    const M = MACHINE[kind];
    const win = new BrowserWindow({ show: false, width: 1280, height: 720, useContentSize: true, webPreferences: { backgroundThrottling: false, offscreen: true } });
    const wc = win.webContents;
    wc.setFrameRate(240);
    wc.setAudioMuted(true);
    const errors = [];
    wc.on('console-message', (e, level, message) => { if (level >= 3 && errors.length < 20) errors.push(message.slice(0, 200)); });
    await wc.loadURL('about:blank');
    wc.debugger.attach('1.3');
    const cdp = (m, p = {}) => wc.debugger.sendCommand(m, p);
    if (M.mobile || M.dpr !== 1) await cdp('Emulation.setDeviceMetricsOverride', { width: M.w, height: M.h, deviceScaleFactor: M.dpr, mobile: Boolean(M.mobile), screenOrientation: { type: 'landscapePrimary', angle: 90 } });
    if (M.mobile) await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    if (M.cpu) await cdp('Emulation.setCPUThrottlingRate', { rate: M.cpu });
    const js = (code) => wc.executeJavaScript(`(async () => { ${code} })()`);
    const loaded = new Promise((r) => wc.once('did-finish-load', r));
    wc.loadURL('app://tengu/index.html');
    await loaded;
    await js(`for (let i = 0; i < 3000 && globalThis.__tengu?.screen !== 'title'; i++) await new Promise((r) => setTimeout(r, 10)); return 1;`);
    // A throwaway level-50 Warrior who can't be hurt, in this run's own storage, at the route's start.
    await js(`
      window.K = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));
      window.M = { world: await import('/src/world/world.js'), gm: await import('/src/world/gm.js'), mon: await import('/src/render/monsters.js') };
      window.twzt.start('Doorman');
      for (let i = 0; i < 600 && !__tengu.world?.body; i++) await new Promise((r) => setTimeout(r, 10));
      const w = __tengu.world; w.scene = null; w.cine = null;
      M.gm.gmCommand(w, 'level', ['50']); M.gm.gmCommand(w, 'job', ['warrior']); w.god = true;
      if (w.char.tutorial) w.char.tutorial.step = 99;
      M.world.loadMap(w, ${JSON.stringify(steps[0]?.from ?? FROM)}, null); w.scene = null; w.cine = null;
      return 1;`);
    // Jumps (a story scene or a warp straight to a far map), right after the start, before the background loading can
    // have reached them: how long the cover holds until that map's monster art is in, and that every monster there
    // has it the moment the map shows. Today's game (all art loaded at the start) never holds.
    // (only with the art loaded per area, upgrade 21, shelved: tv/engine-check/upgrade21/; today's game skips this)
    const jumps = await js(`
      if (!globalThis.__tenguPacks) return [];
      const { MAP_PACKS, PACK_ORDER } = await import('/src/data/art-packs.js');
      const { MAPS } = await import('/src/data/maps.js');
      const picks = [];
      for (const pack of [...PACK_ORDER].reverse()) {
        const id = Object.keys(MAP_PACKS).find((m) => MAP_PACKS[m].includes(pack) && !MAPS[m].dungeon && !picks.includes(m));
        if (id) picks.push(id);
        if (picks.length >= ${JUMPS}) break;
      }
      const out = [];
      for (const id of picks) {
        const w = __tengu.world; const t = performance.now();
        M.world.loadMap(w, id, null); w.scene = null; w.cine = null;
        while (!(globalThis.__tenguPacks?.readyFor(id) ?? true) && performance.now() - t < 30000) await new Promise((r) => requestAnimationFrame(r));
        const holdMs = Math.round(performance.now() - t);
        await new Promise((r) => requestAnimationFrame(r));
        const W = __tengu.world;
        out.push({ map: id, packs: MAP_PACKS[id], holdMs, mobs: W.mobs.length, missing: W.mobs.filter((m) => !M.mon.ARTS[m.def.art]).map((m) => m.def.id) });
      }
      M.world.loadMap(__tengu.world, ${JSON.stringify(steps[0]?.from ?? FROM)}, null); __tengu.world.scene = null; __tengu.world.cine = null;
      return out;`);
    for (const j of jumps) log(kind, `jump to ${j.map} (${j.packs.join(', ')}): held ${j.holdMs} ms, monsters ${j.mobs}, without art ${j.missing.length}`);
    // (with the art loaded per area: how long after the start every pack is in)
    const allPacksMs = await js(`const L = globalThis.__tenguPacks; if (!L) return null; const t = performance.now();
      const { PACK_ORDER } = await import('/src/data/art-packs.js');
      while (L.loaded().length < PACK_ORDER.length && performance.now() - t < 60000) await new Promise((r) => setTimeout(r, 50));
      return Math.round(performance.now());`);
    await sleep(2500);
    const results = [];
    for (const s of steps) {
      const r = await js(`
        const w = __tengu.world; w.scene = null; w.cine = null; w.god = true;
        // (somewhere else after a door that didn't go through: taken to this step's map, and given a moment)
        if (w.map.id !== ${JSON.stringify(s.from)}) { M.world.loadMap(w, ${JSON.stringify(s.from)}, null); w.scene = null; w.cine = null; await new Promise((r) => setTimeout(r, 2000)); }
        const p = w.map.portals.find((x) => x.id === ${JSON.stringify(s.portal)});
        // stood in the doorway, landed and still
        w.body.x = p.x; w.body.y = p.y - 2; w.body.vx = 0; w.body.vy = 0;
        for (let i = 0; i < 60 && !w.body.onGround; i++) await new Promise((r) => setTimeout(r, 10));
        await new Promise((r) => setTimeout(r, 400));
        const times = []; const maps = []; let arrivedAt = null; let missing = null; let mobs = 0; let pressAt = null;
        const end = { at: Infinity };
        await new Promise((res) => {
          const f = (t) => {
            times.push(t); maps.push(__tengu.world.map.id);
            // (arrived: the new map showing, which with the art loaded per area is once its packs are in: until then the
            // door's cover holds, src/world/packload.js)
            if (arrivedAt == null && __tengu.world.map.id === ${JSON.stringify(s.to)} && (globalThis.__tenguPacks?.readyFor(${JSON.stringify(s.to)}) ?? true)) {
              arrivedAt = t; end.at = t + 2500;
              const W = __tengu.world; W.scene = null; W.cine = null;
              // every monster there, the moment the map first shows: is its art in?
              mobs = W.mobs.length; missing = W.mobs.filter((m) => !M.mon.ARTS[m.def.art]).map((m) => m.def.id);
            }
            if (t < end.at && t - times[0] < 8000) requestAnimationFrame(f); else res();
          };
          requestAnimationFrame(f);
          setTimeout(() => { pressAt = performance.now(); K('keydown', 'ArrowUp'); setTimeout(() => K('keyup', 'ArrowUp'), 80); }, 250);
          // (a door far above the hero's level asks first: a second Up goes in)
          setTimeout(() => { if (arrivedAt == null) { K('keydown', 'ArrowUp'); setTimeout(() => K('keyup', 'ArrowUp'), 80); } }, 900);
        });
        const iv = times.slice(1).map((t, i) => t - times[i]);
        const at = times.findIndex((t) => t === arrivedAt);
        const after = arrivedAt == null ? [] : iv.slice(Math.max(0, at - 1));
        return {
          arrived: arrivedAt != null, holdMs: arrivedAt == null ? null : Math.max(0, Math.round(arrivedAt - pressAt)),
          worstMs: +Math.max(...iv).toFixed(1), changeFrameMs: arrivedAt == null || at < 1 ? null : +iv[at - 1].toFixed(1),
          worstAfterMs: after.length ? +Math.max(...after.slice(1)).toFixed(1) : null,
          over50: iv.filter((v) => v > 50).length, over100: iv.filter((v) => v > 100).length,
          fpsAfter: after.length > 1 ? +(after.length / after.reduce((a, b) => a + b, 0) * 1000).toFixed(0) : null,
          mobs, missing,
        };`);
      results.push({ ...s, ...r });
      log(kind, `${s.from} > ${s.to}${s.first ? ' (first visit)' : ''}:`, r.skipped ?? (r.arrived ? `the change frame ${r.changeFrameMs} ms, worst after ${r.worstAfterMs} ms, ${r.over50} frames over 50 ms, ${r.fpsAfter} fps after, monsters ${r.mobs}, without art ${r.missing.length}` : 'did not go through'));
      // (whatever happens, carry on from where the hero is)
      if (!r.arrived) {
        await js(`M.world.loadMap(__tengu.world, ${JSON.stringify(s.to)}, null); __tengu.world.scene = null; __tengu.world.cine = null; return 1;`);
        await sleep(1500);
      } else await sleep(300);
    }
    const ok = results.filter((r) => r.arrived);
    const first = ok.filter((r) => r.first);
    const again = ok.filter((r) => !r.first);
    const sum = (rs) => ({ doors: rs.length, changeFrameMiddleMs: median(rs.map((r) => r.changeFrameMs)), changeFrameWorstMs: rs.length ? Math.max(...rs.map((r) => r.changeFrameMs ?? 0)) : null, worstAfterMiddleMs: median(rs.map((r) => r.worstAfterMs)), over50: rs.reduce((a, r) => a + r.over50, 0), withoutArt: rs.reduce((a, r) => a + r.missing.length, 0), holdMiddleMs: median(rs.map((r) => r.holdMs)) });
    const packErrors = await js('return globalThis.__tenguPacks?.errors ?? null');
    const packTimes = await js('return globalThis.__tenguPacks?.times ?? null');
    const summary = { packTimes, jumps, allPacksInAtMs: allPacksMs, firstVisits: sum(first), secondVisits: sum(again), notThrough: results.filter((r) => !r.arrived).map((r) => `${r.from}>${r.to}`), packErrors, errors };
    log(kind, 'summary:', JSON.stringify(summary));
    // (closed at the very end: a window closed here kept the next one from opening)
    wins.push(win);
    return { summary, steps: results };
  }
}
