// Controls proof (the engine check's track C, 2026-12-13): the real game (index.html and its loop) in a window nobody
// sees, driven by a simulated game controller (the browser's pad reading returns a pad this tool moves) or by real
// touch events at a phone's or a tablet's size. Pictures and films of what the pad or the fingers did, and a result.
//   npx electron tools/studio/controls.cjs <scenario>     run one: padtour | phone-look | tablet-look | phone-moves
//   npx electron tools/studio/controls.cjs padtour --out=<folder>
//   npx electron tools/studio/controls.cjs phone-moves --keys   the same moves on the keyboard, to compare (-keys)
//   npx electron tools/studio/controls.cjs phone-windows [--screen=tablet] [--size=big|normal]   every window measured
//   npx electron tools/studio/controls.cjs phone-places [--size=big|normal]   the windows that open only in their own place
//     (stalls, stove, bench, garden, invites), reached there and measured
//   npx electron tools/studio/controls.cjs shapes --screen=phone|tablet|hd|ultra   the view at each screen shape: town, field, tall map,
//     a small room, a dungeon room, a boss fight, a cutscene (edges checked for anything left undrawn)
//                                     on another screen (-tablet) or at a forced Interface size (-big, -normal)
// Scenarios are page code in tools/studio/controls/<name>.js, run after tools/studio/controls/helpers.js (the fake
// pad FP, TOUCH for fingers, filmStart/filmStop, intoGame, goMap). The size comes from the name: phone-* is 844 x 390
// (an iPhone 14 sideways, touch on), tablet-* is 1180 x 820 (touch on), anything else 1280 x 720 with the pad.
// Saves into <outbox>/studio/controls/: the pictures, <scenario>-result.json, and each film as an MP4 at normal
// speed with its frame sheet and phone copy (tools/studio/filmkit.mjs).
// Nothing shows on the screen, ever (the player's rule, 2026-12-13): the window is never shown, focused or raised;
// it draws offscreen at 60 frames a second. The player's saves are never touched: it runs with its own empty storage
// in a temp folder. No sound is played out loud.
const { app, BrowserWindow, protocol, net } = require('electron');
// (never an error box on the screen, and a stop by itself when its caller has gone: core/quiet.cjs)
require('./core/quiet.cjs')('controls');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const REPO = path.resolve(__dirname, '..', '..');
const HERE = path.join(__dirname, 'controls');
const argv = process.argv.slice(process.argv.findIndex((a) => a.endsWith('controls.cjs')) + 1);
const SCEN = argv.find((a) => !a.startsWith('--')) ?? 'padtour';
const OUTBOX = process.env.TENGU_OUT ?? (fs.existsSync(path.resolve(REPO, '..', 'tv')) ? path.resolve(REPO, '..', 'tv') : path.join(REPO, 'out'));
const KEYS = argv.includes('--keys');
const arg = (k) => (argv.find((a) => a.startsWith(`--${k}=`)) ?? '').slice(k.length + 3) || null;
const SCREEN = arg('screen');
const UISIZE = arg('size');
// (--only=a,b: just those, for the scenarios that take it: phone-windows)
const ONLY = arg('only');
const NAME = [/^phone-/.test(SCEN) ? SCEN.replace(/^phone-/, SCREEN ? `${SCREEN}-` : 'phone-') : SCREEN ? `${SCEN}-${SCREEN}` : SCEN, UISIZE, KEYS ? 'keys' : null].filter(Boolean).join('-');
const OUT = (argv.find((a) => a.startsWith('--out=')) ?? '').slice(6) || path.join(OUTBOX, 'studio', 'controls');
const SIZE = { pad: { w: 1280, h: 720, dpr: 1 }, phone: { w: 844, h: 390, dpr: 3, mobile: true }, tablet: { w: 1180, h: 820, dpr: 2, mobile: true }, hd: { w: 1280, h: 720, dpr: 1 }, ultra: { w: 2560, h: 1080, dpr: 1 } };
const sizeOf = (name) => SIZE[/^(phone|tablet)/.exec(name)?.[1] ?? 'pad'];
// The window's settings, kept here so the test can read them: hidden, offscreen, never throttled.
const WINDOW = (P) => ({ show: false, paintWhenInitiallyHidden: true, width: P.w, height: P.h, useContentSize: true, webPreferences: { offscreen: true, backgroundThrottling: false, contextIsolation: true, autoplayPolicy: 'no-user-gesture-required' } });
module.exports = { SIZE, sizeOf, WINDOW };
if (!process.versions.electron) return;

const scenFile = path.join(HERE, `${SCEN}.js`);
if (!fs.existsSync(scenFile)) {
  console.error(`No scenario "${SCEN}". Known: ${fs.readdirSync(HERE).filter((f) => f !== 'helpers.js').map((f) => f.replace(/\.js$/, '')).join(', ')}`);
  process.exit(2);
}
fs.mkdirSync(OUT, { recursive: true });
const PROF = SIZE[SCREEN] ?? sizeOf(SCEN);
const store = fs.mkdtempSync(path.join(os.tmpdir(), 'tengu-controls-store-'));
app.setPath('userData', store);
for (const s of ['disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows']) app.commandLine.appendSwitch(s);
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
const log = (...a) => console.log('[controls]', ...a);
const done = (code) => {
  try {
    fs.rmSync(store, { recursive: true, force: true });
  } catch {
    // (Windows may hold a file a moment longer; the temp folder is cleared by the system anyway)
  }
  app.exit(code);
};
process.on('unhandledRejection', (e) => {
  log('stopped:', String(e?.stack ?? e));
  done(3);
});

// A WebM from the page becomes an MP4 at normal speed (yuv420p, plays everywhere), then gets its sheet and phone copy.
async function toMp4(webm) {
  const { ffmpegPath, finishFilm } = await import(pathToFileURL(path.join(__dirname, 'filmkit.mjs')).href);
  const mp4 = webm.replace(/\.webm$/, '.mp4');
  const r = spawnSync(ffmpegPath(), ['-y', '-loglevel', 'error', '-i', webm, '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', mp4], { encoding: 'utf8' });
  if (r.status !== 0) return log('ffmpeg failed:', (r.stderr || '').slice(0, 300));
  fs.rmSync(webm, { force: true });
  await finishFilm(mp4);
  return mp4;
}

app.on('window-all-closed', () => {});
app.whenReady().then(async () => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    const file = path.normalize(path.join(REPO, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
    if (!file.startsWith(REPO)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  const win = new BrowserWindow(WINDOW(PROF));
  const wc = win.webContents;
  wc.setFrameRate(60);
  wc.setAudioMuted(true);
  const errors = [];
  wc.on('console-message', (e, level, message, line, src) => {
    const lv = e?.level ?? level;
    const msg = e?.message ?? message;
    if ((lv === 'error' || lv >= 3) && errors.length < 40) errors.push(String(msg).slice(0, 300) + ' @ ' + String(e?.sourceId ?? src).replace('app://tengu/', '') + ':' + (e?.lineNumber ?? line));
  });
  await wc.loadURL('about:blank');
  const dbg = wc.debugger;
  dbg.attach('1.3');
  const cdp = (m, p = {}) => dbg.sendCommand(m, p);
  // Touches from the page (window.__touch), sent on as soon as they're asked for: no round trip, and none waits for
  // the one before it to be answered (the browser keeps them in order), or a stick push and a tap 3 frames later
  // arrive in the same frame.
  dbg.on('message', (e, method, params) => {
    if (method !== 'Runtime.bindingCalled' || params.name !== '__touch') return;
    cdp('Input.dispatchTouchEvent', JSON.parse(params.payload)).catch((err) => log('touch failed', String(err)));
  });
  await cdp('Runtime.enable');
  await cdp('Runtime.addBinding', { name: '__touch' });
  const js = (code) => wc.executeJavaScript(`(async () => { ${code} })()`);
  await cdp('Emulation.setDeviceMetricsOverride', { width: PROF.w, height: PROF.h, deviceScaleFactor: PROF.dpr, mobile: !!PROF.mobile, screenOrientation: { type: 'landscapePrimary', angle: 90 } });
  if (PROF.mobile) await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const loaded = new Promise((r) => wc.once('did-finish-load', r));
  wc.loadURL('app://tengu/index.html');
  await loaded;
  const ready = await js(`for (let i = 0; i < 900; i++) { if (globalThis.__tengu && globalThis.__tengu.screen === 'title') return 1; await new Promise(r => setTimeout(r, 20)); } return -1;`);
  if (ready !== 1) log('the title screen never came');
  await js(`await document.fonts.ready; return 1;`);

  // What the page asks of this side: pictures, films, real touches.
  const shots = [];
  const films = [];
  const save = (name, buf) => {
    fs.writeFileSync(path.join(OUT, name), buf);
    shots.push(name);
  };
  const ops = {
    // The game's canvas as it is (640 x 360 at the game's own scale).
    shot: async (r) => save(r.name, Buffer.from((await js(`return document.getElementById('game').toDataURL('image/png');`)).split(',')[1], 'base64')),
    // The whole screen at the device's real size (what a phone would show).
    screen: async (r) => save(r.name, Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')),
    // Real touch events, given at game coordinates (640 x 360), turned into the screen's points.
    touch: async (r) => {
      const rect = await js(`const b = document.getElementById('game').getBoundingClientRect(); return [b.left, b.top, b.width, b.height];`);
      const touchPoints = r.points.map((p) => ({ x: rect[0] + (p.x / 640) * rect[2], y: rect[1] + (p.y / 360) * rect[3], id: p.id ?? 0, radiusX: 8, radiusY: 8, force: 1 }));
      await cdp('Input.dispatchTouchEvent', { type: r.type, touchPoints });
    },
    log: async (r) => log(r.msg),
    film: async (r) => {
      fs.writeFileSync(path.join(OUT, r.name), Buffer.from(r.data, 'base64'));
      films.push(r.name);
    },
  };
  await wc.executeJavaScript(`window.__NODE = []; 1`);
  let running = true;
  (async () => {
    while (running) {
      const q = await wc.executeJavaScript(`window.__NODE.splice(0)`).catch(() => []);
      for (const r of q) {
        try {
          await ops[r.op]?.(r);
        } catch (e) {
          log('could not', r.op, String(e));
        }
        await wc.executeJavaScript(`(window.__DONE ??= new Set()).add(${r.n}); 1`);
      }
      await new Promise((res) => setTimeout(res, 8));
    }
  })();

  const helpers = fs.readFileSync(path.join(HERE, 'helpers.js'), 'utf8');
  let result;
  try {
    result = await js(`const PREFIX = ${JSON.stringify(NAME)};\nconst OPTS = ${JSON.stringify({ keys: KEYS, size: UISIZE, only: ONLY ? ONLY.split(',') : null })};\n${helpers}\n${fs.readFileSync(scenFile, 'utf8')}`);
  } catch (e) {
    result = { error: String(e?.stack ?? e) };
  }
  running = false;
  const mp4s = [];
  for (const f of films) mp4s.push(path.basename((await toMp4(path.join(OUT, f))) ?? f));
  result = { ...result, errors, shots, films: mp4s };
  fs.writeFileSync(path.join(OUT, `${NAME}-result.json`), JSON.stringify(result, null, 2));
  log('saved in', OUT);
  log('result', JSON.stringify(result).slice(0, 3000));
  done(result.error ? 1 : 0);
});
