// A page to a picture (docs/studio.md, "Finding things, and whole checks in one go"): any page the studio's server
// serves (a concept sheet, a mock-up, a report page) rendered whole in a window nobody sees and saved to the outbox as
// a PNG at its true size, however tall. The browser pane's own screenshots are only 800 px wide: no good for a sheet
// the player is meant to study.
//   npx electron tools/studio/shot.cjs <page> <picture in the outbox> [width] [scale]
// page: its path from the game folder (a concept page in tools/, with ?options if it takes any); the picture: where
// to save it in the outbox (studio/concept/rules-concepts.png); a .jpg name saves a JPEG.
// width: the page's layout width in CSS px (default 1600); scale: picture pixels per CSS px (default 1).
// The page is ready when its fonts and pictures are loaded and, if it sets window.READY, once that is true.
// The studio's server must be running (port 8790, or TENGU_STUDIO_PORT). The outbox: --out, TENGU_OUT, or tv.
const { app, BrowserWindow } = require('electron');
// (never an error box on the screen, and a stop by itself when its caller has gone: core/quiet.cjs)
require('./core/quiet.cjs')('shot');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '../..');
const argv = process.argv.slice(process.argv.findIndex((a) => a.endsWith('shot.cjs')) + 1);
const flag = (k) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : null;
};
const [page, name, width = '1600', scale = '1'] = argv.filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] ?? '').startsWith('--'));
const OUT = flag('out') ?? process.env.TENGU_OUT ?? (fs.existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
if (!page || !name) {
  console.error('npx electron tools/studio/shot.cjs <page> <picture in the outbox> [width] [scale]');
  process.exit(2);
}
const url = /^https?:/.test(page) ? page : `http://localhost:${process.env.TENGU_STUDIO_PORT ?? 8790}/${page.split('\\').join('/').replace(/^\//, '')}`;
const W = Math.round(Number(width));
const K = Number(scale);

// (anything going wrong ends it with a line of text: never the main process's error box, which nobody would see)
for (const ev of ['uncaughtException', 'unhandledRejection']) {
  process.on(ev, (e) => {
    console.error(`No picture: ${e?.stack ?? e}`);
    app.exit(1);
  });
}
console.log(`shot: ${url} at ${W} px`);
app.whenReady().then(async () => {
  console.log('shot: ready');
  // (drawn off screen, so the page can be any size, not only what fits the monitor)
  const win = new BrowserWindow({ show: false, width: W, height: 900, webPreferences: { offscreen: true, backgroundThrottling: false } });
  const fail = (why) => {
    console.error(`No picture: ${why}`);
    app.exit(1);
  };
  const timer = setTimeout(() => fail('the page was not ready after 60 s'), 60000);
  try {
    win.webContents.setZoomFactor(1);
    win.setContentSize(W, 900);
    await win.loadURL(url);
    console.log('shot: loaded');
    await win.webContents.executeJavaScript(`(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((im) => im.complete ? null : new Promise((r) => { im.onload = im.onerror = r; })));
      for (let i = 0; i < 200 && window.READY === false; i++) await new Promise((r) => setTimeout(r, 100));
    })()`);
    // No scrollbars in the picture: a bar down the side also squeezes the page and adds one along the bottom.
    await win.webContents.insertCSS('::-webkit-scrollbar { display: none; }');
    const h = await win.webContents.executeJavaScript('Math.ceil(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight))');
    win.setContentSize(W, Math.min(h, 16000));
    if (K !== 1) win.webContents.enableDeviceEmulation({ screenPosition: 'desktop', screenSize: { width: W, height: h }, viewSize: { width: W, height: h }, deviceScaleFactor: K, viewPosition: { x: 0, y: 0 }, scale: 1 });
    await new Promise((r) => setTimeout(r, 700));
    console.log(`shot: capturing ${W} × ${h}`);
    const img = await win.webContents.capturePage();
    const file = path.join(OUT, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, /\.jpe?g$/i.test(name) ? img.toJPEG(90) : img.toPNG());
    const s = img.getSize();
    clearTimeout(timer);
    console.log(`Saved ${name}: ${s.width} × ${s.height} px`);
    app.exit(0);
  } catch (e) {
    fail(String(e?.message ?? e));
  }
});
