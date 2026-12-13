// The effect pixel check (engine upgrade 10, 2026-12-13): a sample of the effect strips (every job's, three bosses',
// the story's, the monsters' marks, the auras' and the widest strips) drawn through the game's own fxSprite at set
// moments, sizes, turns and mirrors, on the browser's steady software canvas, and compared pixel for pixel with the
// same drawing made by the effect player as it was at a commit. For any change to how effects load or draw.
//
//   npx electron tools/fx-check.cjs                     against HEAD (the last commit)
//   npx electron tools/fx-check.cjs --old 27bd4173      against that commit
//   npx electron tools/fx-check.cjs --swap src/render/fx-sprites.js --swap src/render/pixel.js
//                                       the files taken from that commit (default: the effect player, fx-sprites.js)
//
//   npx electron tools/fx-check.cjs --root <folder>   draw "now" from another folder, such as the installer's own files
//                                       (node tools/ship.mjs --copy <folder>); the commit's files still come from git
//
// Saves both drawings side by side in the outbox (fx-check/) and says how many pixels differ (it should be none).
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { execFileSync, spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const REPO = path.resolve(__dirname, '..');
const OUTBOX = process.env.TENGU_OUT ?? (fs.existsSync(path.resolve(REPO, '..', 'tv')) ? path.resolve(REPO, '..', 'tv') : path.join(REPO, 'out'));

// [who, strips]
const SAMPLES = [
  ['Warrior', ['celwrslash', 'celwrslashheavy', 'celwrspin', 'celwrthrust', 'celwrdust', 'celwrcrack', 'celwrwave', 'celwrhit', 'celwrhitbig', 'celcharge']],
  ['every job (hits, rings, slashes)', ['celhit', 'celholyhit', 'celhitred', 'celcrit', 'celclaw', 'celcross', 'celstreak', 'celslash', 'celslashgold', 'celspin', 'celshout', 'celring', 'celpillar', 'celquake', 'celdust', 'celgashbig']],
  ['Queen Bee', ['celcohoney', 'celcohoneyhit', 'celcopip', 'celcosharefill']],
  ['Old MacGoblin', ['celcobarn', 'celcobarncrack', 'celcobarnbreak', 'celcostomphit']],
  ['Gnarlroot', ['celcobark', 'celcobarkcrack', 'celcoseal', 'celcosealbeam', 'celcosporehit']],
  ['story, monsters, auras, the widest strips', ['celfoxfire', 'celcomet', 'celnet', 'celsbsleep', 'celteamrevive', 'celmountpoof', 'celsvhalo', 'celtmwhirlbig', 'celtgclapbig', 'celbwguardshell']],
];
const VARIANTS = [{ p: 0.2 }, { p: 0.5, rot: 0.6 }, { p: 0.62, flip: true, scale: 0.7 }, { t: 1.37, scale: 1.3, alpha: 0.8 }];
const CELL = 150;

// How many pixels differ between two RGBA buffers, and by how much at most.
function diffPixels(a, b) {
  if (a.length !== b.length) return { pixels: Infinity, most: 255 };
  let pixels = 0, most = 0;
  for (let i = 0; i < a.length; i += 4) {
    let d = 0;
    for (let k = 0; k < 4; k++) d = Math.max(d, Math.abs(a[i + k] - b[i + k]));
    if (d) { pixels++; most = Math.max(most, d); }
  }
  return { pixels, most };
}

module.exports = { SAMPLES, VARIANTS, diffPixels };

// (run by Electron: its main process; a test only borrows the lists above)
if (process.type === 'browser') main();

function main() {
  const { app, BrowserWindow, protocol, net } = require('electron');
  require('./studio/core/quiet.cjs')('fx-check');
  const args = process.argv.slice(process.argv.findIndex((a) => a.endsWith('fx-check.cjs')) + 1);
  const opt = { old: 'HEAD', swap: [], one: null, raw: null, root: null };
  for (let i = 0; i < args.length; i++) {
    const k = args[i].replace(/^--/, '');
    if (k === 'swap') opt.swap.push(args[++i].replace(/\\/g, '/').replace(/^\//, ''));
    else if (k in opt) opt[k] = args[++i];
  }
  if (!opt.swap.length) opt.swap.push('src/render/fx-sprites.js');
  const log = (...a) => console.log('[fx-check]', ...a);

  // This one hands out two drawings, each in a fresh app of its own (nothing cached between them), and compares.
  if (!opt.one) {
    app.whenReady().then(() => {
      try {
        const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tengu-fxcheck-'));
        const draw = (as) => {
          const raw = path.join(tmp, `${as}.rgba`);
          const p = spawnSync(process.execPath, [__filename, '--one', as, '--raw', raw, '--old', opt.old, ...opt.swap.flatMap((s) => ['--swap', s]), ...(opt.root && as === 'now' ? ['--root', opt.root] : [])], { encoding: 'utf8', timeout: 300000 });
          const line = (p.stdout ?? '').split(/\r?\n/).find((l) => l.startsWith('RESULT '));
          if (!line) throw new Error(`the ${as} drawing failed: ${(p.stdout ?? '').slice(-600)} ${(p.stderr ?? '').slice(-600)}`);
          const r = JSON.parse(line.slice(7));
          // (a drawing's app can't remove its own folder while it runs: done here, once it has closed)
          try { fs.rmSync(r.tmp, { recursive: true, force: true, maxRetries: 10 }); } catch {}
          return { ...r, px: fs.readFileSync(raw) };
        };
        const now = draw('now'), old = draw('old');
        const d = diffPixels(now.px, old.px);
        const dir = path.join(OUTBOX, 'fx-check');
        fs.mkdirSync(dir, { recursive: true });
        const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
        const pic = path.join(dir, `fx-check-${stamp}.png`);
        // side by side: as at the commit (left), now (right)
        const ffmpeg = require('ffmpeg-static');
        const size = `${now.w}x${now.h}`;
        fs.writeFileSync(path.join(tmp, 'both.rgba'), Buffer.concat([old.px, now.px]));
        execFileSync(ffmpeg, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', size, '-i', path.join(tmp, 'both.rgba'), '-vf', 'tile=2x1', '-frames:v', '1', pic]);
        const out = { at: new Date().toISOString(), old: opt.old, swap: opt.swap, root: opt.root, strips: SAMPLES.flatMap(([, n]) => n).length, missingNow: now.missing, missingOld: old.missing, ...d, picture: pic };
        fs.writeFileSync(pic.replace(/\.png$/, '.json'), JSON.stringify(out, null, 2));
        fs.rmSync(tmp, { recursive: true, force: true });
        log(d.pixels === 0 ? `the same: all ${out.strips} strips, ${VARIANTS.length} ways each, every pixel equal to ${opt.old}` : `${d.pixels} pixels differ from ${opt.old} (by up to ${d.most} of 255)`);
        log('saved', pic);
        app.exit(d.pixels === 0 && !now.missing.length && !old.missing.length ? 0 : 1);
      } catch (e) { log('failed:', String(e?.stack ?? e)); app.exit(2); }
    });
    return;
  }

  // One drawing.
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tengu-fxcheck-'));
  app.setPath('userData', TMP);
  app.commandLine.appendSwitch('force-device-scale-factor', '1');
  protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
  const oldFiles = opt.one === 'old' ? Object.fromEntries(opt.swap.map((f) => [`/${f}`, execFileSync('git', ['show', `${opt.old}:${f}`], { cwd: REPO, maxBuffer: 1 << 28 })])) : {};
  app.whenReady().then(async () => {
    protocol.handle('app', (req) => {
      const p = decodeURIComponent(new URL(req.url).pathname);
      if (p === '/__fxcheck.html') return new Response('<!DOCTYPE html><html><body style="margin:0;background:#000"></body></html>', { headers: { 'content-type': 'text/html' } });
      if (oldFiles[p]) return new Response(oldFiles[p], { headers: { 'content-type': 'text/javascript' } });
      const GAME = opt.root ? path.resolve(opt.root) : REPO;
      const file = path.normalize(path.join(GAME, p));
      if (!file.startsWith(GAME)) return new Response('Not found', { status: 404 });
      return net.fetch(pathToFileURL(file).toString());
    });
    const win = new BrowserWindow({ show: false, width: 800, height: 600, webPreferences: { offscreen: true } });
    await win.loadURL('app://tengu/__fxcheck.html');
    const r = await win.webContents.executeJavaScript(`(async () => {
      const SAMPLES = ${JSON.stringify(SAMPLES)}, VARIANTS = ${JSON.stringify(VARIANTS)}, C = ${CELL};
      const fx = await import('/src/render/fx-sprites.js');
      fx.preloadFxSprites?.();
      const all = SAMPLES.flatMap(([, n]) => n);
      // until every sample strip draws, whichever way the effect player loads them
      const probe = document.createElement('canvas').getContext('2d');
      const t0 = performance.now(); let missing = all;
      while (missing.length && performance.now() - t0 < 60000) {
        missing = all.filter((n) => !fx.fxSprite(probe, n, 0, 0, { p: 0 }));
        if (missing.length) await new Promise((r) => setTimeout(r, 100));
      }
      const cols = VARIANTS.length * 4, rows = Math.ceil(all.length / 4);
      const cv = document.createElement('canvas'); cv.width = C * cols; cv.height = C * rows;
      const ctx = cv.getContext('2d', { willReadFrequently: true }); // the software canvas: the same pixels every run
      ctx.fillStyle = '#23263a'; ctx.fillRect(0, 0, cv.width, cv.height);
      all.forEach((n, i) => VARIANTS.forEach((v, j) => {
        const col = (i % 4) * VARIANTS.length + j, row = Math.floor(i / 4);
        ctx.save(); ctx.beginPath(); ctx.rect(col * C, row * C, C, C); ctx.clip();
        fx.fxSprite(ctx, n, col * C + C / 2, row * C + C * 0.62, { ...v, scale: (v.scale ?? 1) * 0.45 });
        ctx.restore();
      }));
      const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let s = ''; for (let i = 0; i < px.length; i += 65536) s += String.fromCharCode(...px.subarray(i, i + 65536));
      return { missing, w: cv.width, h: cv.height, raw: btoa(s) };
    })()`);
    fs.writeFileSync(opt.raw, Buffer.from(r.raw, 'base64'));
    console.log('RESULT ' + JSON.stringify({ missing: r.missing, w: r.w, h: r.h, tmp: TMP }));
    app.exit(0);
  });
}
