// Any of the studio's own pages run in a window nobody sees, till it says it's done: no browser pane, nothing on
// screen. For pages that set window.DONE = true when finished and leave their answer in window.RESULT.
//   npx electron tools/studio/pagerun.cjs "<page?query>" [--secs=600]
// Prints window.RESULT as JSON on its last line (or {"error": ...}). The studio's server must be running (port 8790,
// or TENGU_STUDIO_PORT). Used by the Monster film (tools/studio/mobfilm.mjs).
const { app, BrowserWindow } = require('electron');

const argv = process.argv.slice(process.argv.findIndex((a) => a.endsWith('pagerun.cjs')) + 1);
const page = argv.find((a) => !a.startsWith('--'));
const secs = Number((argv.find((a) => a.startsWith('--secs=')) ?? '--secs=600').slice(7));
const say = (o) => console.log(JSON.stringify(o));
if (!page) {
  console.error('npx electron tools/studio/pagerun.cjs "<page?query>" [--secs=600]');
  process.exit(2);
}
const url = /^https?:/.test(page) ? page : `http://localhost:${process.env.TENGU_STUDIO_PORT ?? 8790}/${page.replace(/^\//, '')}`;
for (const ev of ['uncaughtException', 'unhandledRejection']) {
  process.on(ev, (e) => {
    say({ error: String(e?.stack ?? e) });
    app.exit(2);
  });
}
app.whenReady().then(async () => {
  // (a real window kept hidden, not an offscreen one: a page that records a film needs its canvas painted)
  const win = new BrowserWindow({ show: false, width: 1400, height: 900, webPreferences: { backgroundThrottling: false } });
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
