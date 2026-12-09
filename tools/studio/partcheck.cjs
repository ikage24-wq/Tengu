// The part check (tools/partcheck.html) in a window nobody sees: no browser pane, nothing on screen. Its worst moments
// are still saved to the outbox by the page itself (partcheck-<mob>-<n>.png).
//   npx electron tools/studio/partcheck.cjs <mob>[,other]
// Prints the page's findings, one line a monster, and exits 1 if any failed. The studio's server must be running
// (port 8790, or TENGU_STUDIO_PORT). Used by the Monster check (tools/studio/mobcheck.mjs).
const { app, BrowserWindow } = require('electron');

const mob = process.argv.slice(process.argv.findIndex((a) => a.endsWith('partcheck.cjs')) + 1).find((a) => !a.startsWith('--'));
if (!mob) {
  console.error('npx electron tools/studio/partcheck.cjs <mob>[,other]');
  process.exit(2);
}
const url = `http://localhost:${process.env.TENGU_STUDIO_PORT ?? 8790}/tools/partcheck.html?mob=${encodeURIComponent(mob)}`;
// (anything going wrong ends it with a line of text, never an error box nobody would see)
for (const ev of ['uncaughtException', 'unhandledRejection']) {
  process.on(ev, (e) => {
    console.error(`part check could not run: ${e?.stack ?? e}`);
    app.exit(2);
  });
}
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 1400, height: 900, webPreferences: { offscreen: true, backgroundThrottling: false } });
  const timer = setTimeout(() => {
    console.error('part check could not run: not finished after 4 minutes');
    app.exit(2);
  }, 240000);
  try {
    await win.loadURL(url);
    const out = await win.webContents.executeJavaScript(`(async () => {
      for (let i = 0; i < 2400 && !window.DONE; i++) await new Promise((r) => setTimeout(r, 100));
      return window.DONE ? document.getElementById('out')?.textContent ?? '' : null;
    })()`);
    clearTimeout(timer);
    if (out == null) {
      console.error('part check could not run: the page never finished');
      app.exit(2);
      return;
    }
    process.stdout.write(out.endsWith('\n') ? out : out + '\n');
    app.exit(/^FAIL/m.test(out) ? 1 : 0);
  } catch (e) {
    console.error(`part check could not run: ${e?.message ?? e}`);
    app.exit(2);
  }
});
