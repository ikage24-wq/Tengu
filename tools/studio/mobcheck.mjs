// The Monster check: everything a new or remade monster must pass before the player sees it, in one go, with one
// short report (the Boss check's sister, tools/studio/bosscheck.mjs). Made 2026-12-09 after the Snow Girl, whose
// checks were run one by one by hand and took longer than the fixes: "can't you just build something for it, so it
// doesn't take forever every time?"
//   node tools/studio/mobcheck.mjs <mob> [--quick] [--tests=more,test,files]
// All at once, side by side:
//   tests   the rules every new monster is held to: turning round through a front view (turns), humanoid heads,
//           what's behind the head hangs behind the body, its walk's pace and stride, never popping, no clock times a
//           changing speed; and any more named with --tests (a map's own, say frozenpeak). Its own lines from them
//           (its turn's numbers, its head card) are shown.
//   parts   the part check (tools/partcheck.html, in a hidden window): every part shows where it should, joins
//           seamless; its worst moments saved to the outbox as partcheck-<mob>-<n>.png
//   jitter  the jitter probe, at a steady 60 fps (must be clean) and at mixed frame times with dropped frames (shown
//           only, to look at: a dropped frame mid-swing can't be smooth)
// --quick: the tests only. Needs the studio's server (port 8790) for the part check.
// Report: <outbox>/studio/mobcheck/<mob>.txt (and studio/summaries/latest.txt). Exits 1 if anything failed.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const args = process.argv.slice(2);
const mob = args.find((a) => !a.startsWith('--'));
const quick = args.includes('--quick');
const more = (args.find((a) => a.startsWith('--tests=')) ?? '--tests=').slice(8).split(',').filter(Boolean);
if (!mob) {
  console.error('node tools/studio/mobcheck.mjs <mob> [--quick] [--tests=more,test,files]');
  process.exit(2);
}
const t0 = Date.now();

const run = (cmd, argv, ms = 600000) =>
  new Promise((resolve) => {
    let out = '';
    const p = spawn(cmd, argv, { cwd: ROOT, windowsHide: true });
    const t = setTimeout(() => p.kill(), ms);
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('error', (e) => (out += String(e)));
    p.on('close', (code) => (clearTimeout(t), resolve({ code, out })));
  });

const RULES = ['turns', 'human-heads', 'boss-layers', 'walk-pace', 'pops', 'clock-speed', ...more];
const files = RULES.map((n) => `tests/${n.replace(/\.test\.js$/, '')}.test.js`).filter((f) => existsSync(path.join(ROOT, f)));
const missing = RULES.filter((n) => !existsSync(path.join(ROOT, `tests/${n.replace(/\.test\.js$/, '')}.test.js`)));

async function tests() {
  const { out } = await run(process.execPath, ['--test', '--test-reporter=tap', ...files]);
  const n = (k) => Number((new RegExp('^# ' + k + ' (\\d+)', 'm').exec(out) ?? [])[1] ?? 0);
  // (its own lines: what the tests print about it, `# <mob> ...`, which the tap reporter shows as `# \# <mob> ...`)
  const own = [...out.matchAll(new RegExp(`^\\s*#(?: \\\\#)? ${mob}\\b(.*)$`, 'gm'))].map((m) => mob + m[1]);
  const why = [...out.matchAll(/^\s+(?:error|AssertionError[^:]*):\s*'?(.+?)'?$/gm)].map((m) => m[1]);
  const fails = [...out.matchAll(/^not ok \d+ - (.+)$/gm)].map((m) => m[1]);
  return { pass: n('pass'), fail: n('fail'), own, why, fails };
}
async function parts() {
  const require = createRequire(import.meta.url);
  let electron = null;
  try {
    electron = require('electron');
  } catch {
    return { gap: 'electron not found' };
  }
  const { code, out } = await run(electron, ['tools/studio/partcheck.cjs', mob]);
  // (the hidden window's own log lines, "[1234:1212/113650.314:ERROR:gpu_disk_cache...", are not findings: on
  // 2026-12-12 they filled the Honeypaw's report and hid what the part check really said. Keep them out.)
  const lines = out.trim().split(/\r?\n/).filter((l) => l.trim() && !/^\[\d+:\d+\/[\d.]+:[A-Z]+:/.test(l.trim()));
  if (code === 2 || !lines.length) return { gap: lines.pop() ?? 'no answer' };
  return { ok: code === 0, lines };
}
async function jitter() {
  const { out } = await run(process.execPath, ['tools/jitter-probe.mjs', mob, '--sched=60,mixed', '--json']);
  try {
    const row = JSON.parse(out.trim().split(/\r?\n/).pop())[0];
    return { steady: row['60'], mixed: row.mixed };
  } catch {
    return { gap: out.trim().split(/\r?\n/).pop()?.slice(0, 160) ?? 'no answer' };
  }
}

console.log(`Monster check: ${mob}${quick ? ' (quick)' : ''}: ${quick ? 'tests' : 'tests, part check and jitter probe side by side'}...`);
const [T, P, J] = await Promise.all([tests(), quick ? null : parts(), quick ? null : jitter()]);

const lines = [`Monster check: ${mob}${quick ? ' (quick)' : ''}, ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`];
const add = (s) => (lines.push(s), console.log(s));
let bad = 0;

// the tests
if (T.fail) bad++;
add(`${T.fail ? 'FAIL' : 'ok  '} rule tests (${files.map((f) => path.basename(f, '.test.js')).join(', ')}): ${T.pass} passed, ${T.fail} failed`);
for (const f of T.fails.slice(0, 6)) add('       failed: ' + f.slice(0, 200));
for (const w of T.why.slice(0, 6)) add('       ' + w.slice(0, 240));
for (const o of T.own) add('       ' + o.slice(0, 200));
if (!T.own.length) add(`gap  no test printed a line about ${mob}: is it listed where the rules look for new monsters?`);
if (missing.length) add(`gap  no such test: ${missing.join(', ')}`);

// the part check
if (P) {
  if (P.gap) {
    bad++;
    add(`FAIL part check could not run: ${P.gap} (is the studio's server up on 8790?)`);
  } else {
    if (!P.ok) bad++;
    add(`${P.ok ? 'ok  ' : 'FAIL'} part check: ${P.ok ? 'every part check passes' : 'see the lines below and partcheck-' + mob + '-<n>.png in the outbox'}`);
    if (!P.ok) for (const l of P.lines.slice(0, 8)) add('       ' + l.trim().slice(0, 240));
  }
}

// the jitter probe
if (J) {
  if (J.gap) {
    bad++;
    add(`FAIL jitter probe could not run: ${J.gap}`);
  } else {
    const s = J.steady ?? {};
    const ok = s.own === 0 && !s.flicker;
    if (!ok) bad++;
    add(`${ok ? 'ok  ' : 'FAIL'} jitter probe at a steady 60 fps: ${s.own} jumps of its own, ${s.flicker ?? 0} layer flickers${s.worstKey ? ', worst ' + s.worstKey : ''}`);
    if (!ok) for (const w of (s.worst ?? []).slice(0, 3)) add('       ' + (typeof w === 'string' ? w : JSON.stringify(w)).slice(0, 200));
    const m = J.mixed ?? {};
    add(`${m.own ? 'look' : 'ok  '} jitter probe with dropped frames: ${m.own ?? '?'} jumps${m.worstKey ? ', worst ' + m.worstKey : ''}${m.own ? ' (only a worry if it shows at a steady rate too, or is big)' : ''}`);
  }
}

const secs = Math.round((Date.now() - t0) / 1000);
add(bad ? `${bad} check(s) FAILED (${secs} s): fix before showing it.` : `All checks passed (${secs} s). Now look at it yourself: the film frame by frame, joins up close, its rest pose and face.`);
const dir = path.join(OUT, 'studio', 'mobcheck');
mkdirSync(dir, { recursive: true });
const text = lines.join('\n') + '\n';
writeFileSync(path.join(dir, `${mob}.txt`), text);
mkdirSync(path.join(OUT, 'studio', 'summaries'), { recursive: true });
writeFileSync(path.join(OUT, 'studio', 'summaries', 'latest.txt'), text);
process.exit(bad ? 1 : 0);
