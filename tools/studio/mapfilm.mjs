// The Map film: one command for a plain walk-through film of a map (made 2026-12-09: the player, "map remakes take
// forever"; map films were set up by hand in the browser pane before). The rules it keeps: the hero just walks, never
// attacks (2026-12-06); normal speed only, recorded at a quarter speed so no frame is dropped (2026-12-05); a phone
// copy under 30 MB.
//   node tools/studio/mapfilm.mjs <map> [--secs=45] [--portal=west] [--night=1] [--skip=40] [--mobs=1]
// (No monsters unless --mobs=1: map films are plain walk-throughs, the rule book's recipe, step 7.)
// It walks her through tools/mapfilm.html (the field stage in a hidden window, real key presses, the game's own
// path-finding) floor to floor, nearest next, till every floor is visited or --secs of game time are filmed, and
// saves to <outbox>/studio/mapfilm/<map>/: walk.mp4 (60 fps), walk-phone.mp4 and walk-sheet.png (filmkit.mjs).
// Takes about 4 x the film's length plus a few seconds. Needs the studio's server (port 8790), electron and ffmpeg.
// Before any map film: the look at every tile (mapcheck.mjs) comes first (the player, 2026-12-06).
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ffmpegPath, finishFilm } from './filmkit.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const args = process.argv.slice(2);
const map = args.find((a) => !a.startsWith('--'));
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
if (!map) {
  console.error('node tools/studio/mapfilm.mjs <map> [--secs=45] [--portal=west] [--night=1] [--skip=40] [--mobs=1]');
  process.exit(2);
}
const run = (cmd, argv) =>
  new Promise((resolve) => {
    let out = '';
    const p = spawn(cmd, argv, { cwd: ROOT, windowsHide: true });
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('error', (e) => (out += String(e)));
    p.on('close', (code) => resolve({ code, out }));
  });
const t0 = Date.now();
let electron = null;
try {
  electron = createRequire(import.meta.url)('electron');
} catch {
  console.error('electron not found');
  process.exit(2);
}
const secs = Number(opt('secs') ?? 45);

// 1. the walk, recorded in the hidden window
const raw = path.join(OUT, `${map}-walk.webm`);
rmSync(raw, { force: true });
const query = [`map=${encodeURIComponent(map)}`, `secs=${secs}`, ...['portal', 'night', 'skip', 'mobs'].filter((k) => opt(k) != null).map((k) => `${k}=${encodeURIComponent(opt(k))}`)].join('&');
console.log(`Map film: ${map}: walking (up to ${secs} s of game time, about ${Math.round((secs * 4 + 20) / 60)} min)...`);
const { out } = await run(electron, ['tools/studio/pagerun.cjs', `tools/mapfilm.html?${query}`, `--secs=${Math.round(secs * 4 + 180)}`]);
let res = null;
try {
  res = JSON.parse(out.trim().split(/\r?\n/).pop());
} catch {
  res = { error: out.trim().split(/\r?\n/).pop() ?? 'no answer' };
}
if (res?.error || !existsSync(raw)) {
  console.error(`No film: ${res?.error ?? 'the page saved nothing'}`);
  process.exit(1);
}

// 2. back to normal speed, then its phone copy and sheet
const dir = path.join(OUT, 'studio', 'mapfilm', map);
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) rmSync(path.join(dir, f), { force: true });
const film = path.join(dir, 'walk.mp4');
const conv = await run(ffmpegPath(), ['-y', '-loglevel', 'error', '-i', raw, '-vf', 'setpts=0.25*PTS,fps=60', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-an', film]);
if (conv.code !== 0 || !existsSync(film)) {
  console.error(`No film: ffmpeg: ${conv.out.trim().slice(0, 300)}`);
  process.exit(1);
}
rmSync(raw, { force: true });
await finishFilm(film).catch(() => null);
const mb = (f) => (existsSync(f) ? (statSync(f).size / 1e6).toFixed(1) + ' MB' : 'none');
console.log(`Saved in studio/mapfilm/${map}/ (${Math.round((Date.now() - t0) / 1000)} s): walk.mp4 (${res.seconds.toFixed(1)} s, ${mb(film)}), walk-phone.mp4 (${mb(path.join(dir, 'walk-phone.mp4'))}), walk-sheet.png`);
const reached = res.spots - res.failed.length;
console.log(`  ${reached} floor${reached === 1 ? '' : 's'} reached${res.failed.length ? `; couldn't reach ${res.failed.join(', ')}` : ''}${res.left ? `; ${res.left} not visited in the time (--secs)` : ''}`);
console.log('Now watch it yourself (and look at its sheet) before sending it.');
