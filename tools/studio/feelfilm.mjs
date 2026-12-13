// The Feel film: one command for a before-and-after film of how the game feels in motion (made 2026-12-13 for the feel
// list, tv/feel-check/feel-list.md; the player: "tell all sessions to use the studio"). A take is one fixed moment of
// play (tools/studio/feeltakes.js: a fight, a climb, steps on snow, an exit, her face, standing still...) played by
// real key presses on the field stage (tools/feelfilm.html in a hidden window), the same moment every run.
//   node tools/studio/feelfilm.mjs --list                          the takes
//   node tools/studio/feelfilm.mjs <take> [--on=a,b] [--off=a,b]   one film, the feel switches (src/core/tryouts.js) as set
//   node tools/studio/feelfilm.mjs <take> --compare                 before (the take's switches off) over after (on)
//   node tools/studio/feelfilm.mjs <take> --perf                    frame times only, at normal speed, no film
//   ... --perf --probe=#ff9ec4,#ffb3d1   also counts the ellipses drawn in those colours (is it drawn at all?)
//   node tools/studio/feelfilm.mjs --stack=<file.mp4> <before.mp4> <after.mp4>  any two films (another tool's, such as the
//                                   controls proof's feel-ui), before over after, labelled, 720 wide, at normal speed
//   node tools/studio/feelfilm.mjs --join=<file.mp4> <take> [take...]  the takes' compare films one after another, as
//                                                                     one film for the player (720 wide), in the outbox
// Normal speed only (recorded at a quarter speed so no frame drops, then put back; a take with sound is filmed at
// normal speed, sound can't be slowed). Saves to <outbox>/studio/feelfilm/<take>/: before.mp4, after.mp4, compare.mp4
// (before on top, or one after the other with sound), each with its sheet and phone copy (filmkit.mjs). Needs the
// studio's server (port 8790), electron and ffmpeg. (The canvas film lacks the game's page-wide colour filter, so a
// small saturation lift stands in for it.)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ffmpegPath, finishFilm } from './filmkit.mjs';
import { TAKES } from './feeltakes.js';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
// (the game's VIVID page filter, which a canvas recording doesn't carry)
export const LOOK = 'eq=saturation=1.22:contrast=1.05';

// What to film, from the command line: [{ name, query }] (exported for its test).
export function plan(take, args) {
  const T = TAKES[take];
  if (!T) throw new Error(`no take "${take}": node tools/studio/feelfilm.mjs --list`);
  const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
  const base = [`take=${take}`, ...['still', 'night', 'close', 'probe'].filter((k) => opt(k) != null).map((k) => `${k}=${opt(k)}`)];
  if (args.includes('--perf')) return [{ name: 'perf', query: [...base, 'perf=1'].join('&') }];
  const on = opt('on') ? opt('on').split(',') : [];
  const off = opt('off') ? opt('off').split(',') : [];
  const sw = (o, f) => [...(o.length ? [`on=${o.join(',')}`] : []), ...(f.length ? [`off=${f.join(',')}`] : [])];
  if (!args.includes('--compare')) return [{ name: 'after', query: [...base, ...sw(on, off)].join('&') }];
  const flip = T.switches ?? [];
  if (!flip.length) throw new Error(`take "${take}" has no feel switch to turn off for a before film`);
  return [
    { name: 'before', query: [...base, ...sw(on.filter((k) => !flip.includes(k)), [...off, ...flip]), 'label=BEFORE'].join('&') },
    { name: 'after', query: [...base, ...sw([...on, ...flip], off.filter((k) => !flip.includes(k))), 'label=AFTER'].join('&') },
  ];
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

async function main(args) {
  const join = args.find((a) => a.startsWith('--join='))?.slice(7);
  if (join) return joinFilms(join, args.filter((a) => !a.startsWith('--')));
  const stack = args.find((a) => a.startsWith('--stack='))?.slice(8);
  if (stack) return stackFilms(stack, args.filter((a) => !a.startsWith('--')));
  if (args.includes('--list')) {
    for (const [k, T] of Object.entries(TAKES)) console.log(`${k.padEnd(11)} ${T.what}${T.switches ? ` (switches: ${T.switches.join(', ')})` : ''}`);
    return 0;
  }
  const take = args.find((a) => !a.startsWith('--'));
  if (!take) {
    console.error('node tools/studio/feelfilm.mjs <take> [--compare] [--on=a,b] [--off=a,b] [--perf] | --list');
    return 2;
  }
  let films;
  try {
    films = plan(take, args);
  } catch (e) {
    console.error(e.message);
    return 2;
  }
  const electron = createRequire(import.meta.url)('electron');
  const T = TAKES[take];
  const dir = path.join(OUT, 'studio', 'feelfilm', take);
  mkdirSync(dir, { recursive: true });
  const made = [];
  for (const f of films) {
    // (the raw recording one folder up: the server takes names two folders deep at most)
    const rawName = `studio/feelfilm/${take}-${f.name}-raw`;
    const raw = path.join(OUT, `${rawName}.webm`);
    rmSync(raw, { force: true });
    console.log(`Feel film: ${take}: ${f.name}...`);
    const { out } = await run(electron, ['tools/studio/pagerun.cjs', `tools/feelfilm.html?${f.query}&name=${encodeURIComponent(rawName)}`, '--secs=400']);
    let res;
    try {
      res = JSON.parse(out.trim().split(/\r?\n/).pop());
    } catch {
      res = { error: out.trim().split(/\r?\n/).pop() ?? 'no answer' };
    }
    if (res.error) {
      console.error(`No film: ${res.error}`);
      return 1;
    }
    if (f.name === 'perf') {
      const laps = Object.entries(res.perf ?? {}).map(([k, v]) => `${k} ${v.avg.toFixed(2)} ms (p99 ${v.p99.toFixed(1)})`);
      console.log(`Frame times on this PC, ${res.seconds.toFixed(1)} s:\n  ${laps.join('\n  ')}`);
      if (res.probe) console.log(`Probe: ${res.probe.n} ellipses in those colours, the last at ${JSON.stringify(res.probe.at)}`);
      writeFileSync(path.join(dir, 'perf.json'), JSON.stringify(res, null, 2));
      return 0;
    }
    const film = path.join(dir, `${f.name}.mp4`);
    const vf = `${res.sound ? '' : 'setpts=0.25*PTS,'}fps=60,${LOOK},format=yuv420p`;
    const conv = await run(ffmpegPath(), ['-y', '-loglevel', 'error', '-i', raw, '-vf', vf, '-c:v', 'libx264', '-crf', '20', ...(res.sound ? ['-c:a', 'aac', '-b:a', '160k', '-ar', '48000'] : ['-an']), film]);
    if (conv.code !== 0) {
      console.error(`No film: ffmpeg: ${conv.out.trim().slice(0, 300)}`);
      return 1;
    }
    rmSync(raw, { force: true });
    made.push({ film, res });
  }
  let last = made[made.length - 1].film;
  if (made.length === 2) {
    const [a, b] = made.map((m) => m.film);
    const cmp = path.join(dir, 'compare.mp4');
    // (Silent: before on top of after, side by side in time. With sound: one after the other, so each can be heard.)
    const r = T.sound
      ? await run(ffmpegPath(), ['-y', '-loglevel', 'error', '-i', a, '-i', b, '-filter_complex', '[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][au]', '-map', '[v]', '-map', '[au]', '-c:v', 'libx264', '-crf', '20', '-c:a', 'aac', '-b:a', '160k', cmp])
      : await run(ffmpegPath(), ['-y', '-loglevel', 'error', '-i', a, '-i', b, '-filter_complex', '[0:v]scale=1280:-2[x];[1:v]scale=1280:-2[y];[x][y]vstack=shortest=1,format=yuv420p', '-c:v', 'libx264', '-crf', '20', cmp]);
    if (r.code !== 0) {
      console.error(`No compare film: ffmpeg: ${r.out.trim().slice(0, 300)}`);
      return 1;
    }
    last = cmp;
  }
  await finishFilm(last).catch(() => null);
  const mb = (f) => (statSync(f).size / 1e6).toFixed(1) + ' MB';
  console.log(`Saved in studio/feelfilm/${take}/: ${[...made.map((m) => m.film), ...(made.length === 2 ? [last] : [])].map((f) => `${path.basename(f)} (${mb(f)})`).join(', ')}`);
  console.log('Now watch it yourself (and look at its sheet) before sending it.');
  return 0;
}

// Several takes' compare films, one after another, as one film (720 wide, a phone-friendly size; with sound if any of
// them has it: the silent ones get silence). -> exit code
async function joinFilms(name, takes) {
  const films = takes.map((k) => path.join(OUT, 'studio', 'feelfilm', k, 'compare.mp4'));
  const missing = films.filter((f) => !existsSync(f));
  if (!takes.length || missing.length) {
    console.error(missing.length ? `Not filmed yet: ${missing.map((f) => path.basename(path.dirname(f))).join(', ')} (--compare first)` : 'Which takes? --join=<file.mp4> <take> [take...]');
    return 2;
  }
  const out = path.isAbsolute(name) ? name : path.join(OUT, name);
  mkdirSync(path.dirname(out), { recursive: true });
  const sound = takes.some((k) => TAKES[k]?.sound);
  const inputs = films.flatMap((f) => ['-i', f]);
  // (each scaled to 720 wide)
  const parts = films.map((f, i) => `[${i}:v]scale=720:-2,setsar=1,fps=60[v${i}]`);
  let graph;
  if (!sound) graph = `${parts.join(';')};${films.map((f, i) => `[v${i}]`).join('')}concat=n=${films.length}:v=1:a=0[v]`;
  else {
    // (sound: the silent films' length is needed for their silence)
    const { duration } = await import('./filmkit.mjs');
    const lens = await Promise.all(films.map((f) => duration(f)));
    const seg = films.map((f, i) => `[${i}:v]scale=720:-2,setsar=1,fps=60[v${i}];` + (TAKES[takes[i]]?.sound ? `[${i}:a]aresample=48000[a${i}]` : `anullsrc=r=48000:cl=stereo,atrim=0:${lens[i].toFixed(3)}[a${i}]`));
    graph = `${seg.join(';')};${films.map((f, i) => `[v${i}][a${i}]`).join('')}concat=n=${films.length}:v=1:a=1[v][a]`;
  }
  const r = await run(ffmpegPath(), ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', graph, '-map', '[v]', ...(sound ? ['-map', '[a]', '-c:a', 'aac', '-b:a', '160k'] : []), '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', out]);
  if (r.code !== 0) {
    console.error(`No film: ffmpeg: ${r.out.trim().slice(0, 400)}`);
    return 1;
  }
  await finishFilm(out, { phone: false }).catch(() => null);
  console.log(`Saved ${path.relative(OUT, out)} (${(statSync(out).size / 1e6).toFixed(1)} MB): ${takes.join(', ')}`);
  return 0;
}

// Any two films, before over after (each 720 wide, the shorter one ends it), for films made by other studio tools.
// Paths are taken as given, or in the outbox. -> exit code
async function stackFilms(name, films) {
  const inOut = (f) => (path.isAbsolute(f) || existsSync(f) ? f : path.join(OUT, f));
  const pair = films.map(inOut);
  const missing = pair.filter((f) => !existsSync(f));
  if (pair.length !== 2 || missing.length) {
    console.error(missing.length ? `No such film: ${missing.join(', ')}` : 'Two films: --stack=<file.mp4> <before.mp4> <after.mp4>');
    return 2;
  }
  const out = inOut(name);
  mkdirSync(path.dirname(out), { recursive: true });
  const r = await run(ffmpegPath(), ['-y', '-loglevel', 'error', '-i', pair[0], '-i', pair[1], '-filter_complex', '[0:v]scale=720:-2,setsar=1,fps=60[x];[1:v]scale=720:-2,setsar=1,fps=60[y];[x][y]vstack=shortest=1,format=yuv420p[v]', '-map', '[v]', '-c:v', 'libx264', '-crf', '21', '-an', out]);
  if (r.code !== 0) {
    console.error(`No film: ffmpeg: ${r.out.trim().slice(0, 400)}`);
    return 1;
  }
  await finishFilm(out, { phone: false }).catch(() => null);
  console.log(`Saved ${path.relative(OUT, out)} (${(statSync(out).size / 1e6).toFixed(1)} MB): ${films.join(' over ')}`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(await main(process.argv.slice(2)));
