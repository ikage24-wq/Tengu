// The Monster film: one command for a monster's film and its frame sheets, the same program every time (made
// 2026-12-09: the player, "I need a lot of helpers ... boss/monster creation ... takes forever"; films were made by
// hand in the browser pane before, a little script typed each time).
//   node tools/studio/mobfilm.mjs <mob> [--only=rest,walk,turn,moves,casts,hit,die] [--z=4.2] [--rest=24] [--casts=jab:2.6:Trowel Jab,...]
// (--casts: a boss's own fight moves, by the pose names its world file gives m.castPose)
// It plays the monster through tools/mobfilm.html in a hidden window (rest, walk, turning round standing and
// walking, each of its attacks as the field plays them and wound up, two hits, beaten), frame-exact, and saves to
// <outbox>/studio/mobfilm/<mob>/:
//   film.mp4          at normal speed, 60 fps (and film-phone.mp4, film-sheet.png: tools/studio/filmkit.mjs)
//   <n>-<part>.png    each part's frame sheet, cropped to the monster: the turns at 30 fps (every other frame, so
//                     the side change is in it), attacks at 20, the rest at 6
// Then look at them yourself: the sheets for posture, face, joins and pops, the film for timing. Needs the studio's
// server (port 8790), electron and ffmpeg. Takes about 4 x the film's length (each frame is drawn slowly, none
// dropped).
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ffmpegPath, finishFilm } from './filmkit.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const args = process.argv.slice(2);
const mob = args.find((a) => !a.startsWith('--'));
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
if (!mob) {
  console.error('node tools/studio/mobfilm.mjs <mob> [--only=rest,walk,turn,moves,hit,die] [--z=4.2]');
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
const require = createRequire(import.meta.url);
let electron = null;
try {
  electron = require('electron');
} catch {
  console.error('electron not found');
  process.exit(2);
}

// 1. the film, recorded in the hidden window
const raw = path.join(OUT, `${mob}-film.webm`);
rmSync(raw, { force: true });
const query = [`mob=${encodeURIComponent(mob)}`, opt('only') && `only=${opt('only')}`, opt('z') && `z=${opt('z')}`, opt('rest') && `rest=${opt('rest')}`, opt('casts') && `casts=${encodeURIComponent(opt('casts'))}`].filter(Boolean).join('&');
console.log(`Monster film: ${mob}: recording...`);
const { out } = await run(electron, ['tools/studio/pagerun.cjs', `tools/mobfilm.html?${query}`, '--secs=900']);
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

// 2. back to normal speed, then its phone copy and whole-film sheet
const dir = path.join(OUT, 'studio', 'mobfilm', mob);
// (its last film's files cleared, not the folder: a folder open elsewhere can't be removed on Windows)
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) rmSync(path.join(dir, f), { force: true });
const film = path.join(dir, 'film.mp4');
const ff = ffmpegPath();
const conv = await run(ff, ['-y', '-loglevel', 'error', '-i', raw, '-vf', 'setpts=0.25*PTS,fps=60', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-an', film]);
if (conv.code !== 0 || !existsSync(film)) {
  console.error(`No film: ffmpeg: ${conv.out.trim().slice(0, 300)}`);
  process.exit(1);
}
rmSync(raw, { force: true });
await finishFilm(film).catch(() => null);

// 3. each part's frame sheet, cropped round the monster
const rate = { turn: 30, moves: 20, casts: 10, hit: 20, die: 20, walk: 10, rest: 6 };
const made = [];
for (const [i, p] of res.parts.entries()) {
  const fps = rate[p.kind] ?? 10;
  const n = Math.max(1, Math.round((p.to - p.from) * fps));
  const cols = Math.min(p.kind === 'die' ? 4 : 8, n);
  const rows = Math.ceil(n / cols);
  const [x0, y0, x1, y1] = p.box;
  const w = Math.round((x1 - x0) / 2) * 2;
  const h = Math.round((y1 - y0) / 2) * 2;
  const tw = Math.min(w, p.kind === 'die' ? 560 : 300);
  const name = `${String(i + 1).padStart(2, '0')}-${p.cap.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`;
  const r = await run(ff, ['-y', '-loglevel', 'error', '-ss', p.from.toFixed(3), '-t', (p.to - p.from).toFixed(3), '-i', film, '-vf', `fps=${fps},crop=${w}:${h}:${x0}:${y0},scale=${tw}:-2,tile=${cols}x${rows}:padding=4:color=white`, '-frames:v', '1', path.join(dir, name)]);
  if (r.code === 0) made.push(`${name} (${n} frames at ${fps} fps)`);
  else console.log(`  no sheet for ${p.cap}: ${r.out.trim().slice(0, 160)}`);
}
console.log(`Saved in studio/mobfilm/${mob}/ (${Math.round((Date.now() - t0) / 1000)} s): film.mp4 (${res.seconds.toFixed(1)} s), ${readdirSync(dir).filter((f) => /phone|sheet/.test(f)).join(', ')}`);
for (const m of made) console.log('  ' + m);
console.log('Now look at the sheets yourself (posture, face, joins, pops) before sending the film.');
