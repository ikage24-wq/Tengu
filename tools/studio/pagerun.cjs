// Any of the studio's own pages run in a window nobody sees, till it says it's done: no browser pane, nothing on
// screen. For pages that set window.DONE = true when finished and leave their answer in window.RESULT.
//   npx electron tools/studio/pagerun.cjs "<page?query>" [--secs=600] [--own]
// Prints window.RESULT as JSON on its last line (or {"error": ...}). The studio's server must be running (port 8790,
// or TENGU_STUDIO_PORT), or with --own the game's folder is served by this window itself (app://tengu/, as the
// desktop app serves it, electron/main.cjs): no server, for checks in the test suite (tests/knockdown.test.js).
// Used by the Monster film (tools/studio/mobfilm.mjs).
const { app, BrowserWindow, protocol, net } = require('electron');
// (never an error box on the screen, and a stop by itself when its caller has gone: core/quiet.cjs)
require('./core/quiet.cjs')('pagerun');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const argv = process.argv.slice(process.argv.findIndex((a) => a.endsWith('pagerun.cjs')) + 1);
const page = argv.find((a) => !a.startsWith('--'));
const secs = Number((argv.find((a) => a.startsWith('--secs=')) ?? '--secs=600').slice(7));
const own = argv.includes('--own');
const say = (o) => console.log(JSON.stringify(o));
if (!page) {
  console.error('npx electron tools/studio/pagerun.cjs "<page?query>" [--secs=600] [--own]');
  process.exit(2);
}
const ROOT = path.join(__dirname, '..', '..');
if (own) protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
const url = /^https?:/.test(page) ? page : own ? `app://tengu/${page.replace(/^\//, '')}` : `http://localhost:${process.env.TENGU_STUDIO_PORT ?? 8790}/${page.replace(/^\//, '')}`;
for (const ev of ['uncaughtException', 'unhandledRejection']) {
  process.on(ev, (e) => {
    say({ error: String(e?.stack ?? e) });
    app.exit(2);
  });
}
app.whenReady().then(async () => {
  if (own) {
    protocol.handle('app', (req) => {
      const file = path.normalize(path.join(ROOT, decodeURIComponent(new URL(req.url).pathname)));
      // (nothing outside the game's own folder)
      if (!file.startsWith(ROOT)) return new Response('Not found', { status: 404 });
      return net.fetch(pathToFileURL(file).toString());
    });
  }
  // (a real window kept hidden, not an offscreen one: a page that records a film needs its canvas painted)
  const win = new BrowserWindow({ show: false, width: 1400, height: 900, webPreferences: { backgroundThrottling: false } });
  // (Never a sound out loud on the player's PC (2026-12-13): the window is muted; a film with sound records the game's
  // own sound straight into the film, which the mute leaves alone.)
  win.webContents.setAudioMuted(true);
  const timer = setTimeout(() => {
    say({ error: `not finished after ${secs} s` });
    app.exit(2);
  }, secs * 1000);
  try {
    await win.loadURL(url);
    const r = await win.webContents.executeJavaScript(`(async () => {
      for (let i = 0; i < ${secs * 10} && !window.DONE; i++) await new Promise((r) => setTimeout(r, 100));
      return window.DONE ? window.RESULT ?? null : { error: 'never finished' };
    })()`);
    clearTimeout(timer);
    say(r ?? { error: 'no answer' });
    app.exit(r?.error ? 1 : 0);
  } catch (e) {
    say({ error: String(e?.message ?? e) });
    app.exit(2);
  }
});
