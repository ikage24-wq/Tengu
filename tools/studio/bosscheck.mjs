// The Boss check (docs/studio.md, "Boss check"; CLAUDE.md "Boss build rules" 15): everything a boss's final
// art must pass before the player sees it, in one go, with one short report.
//   node tools/studio/bosscheck.mjs <boss> [--quick] [--refs=chanterelle,nightquill,marigold]
// It runs the boss's own tests (held props point the right way, the whole rig acts, what's behind the head
// hangs behind the body, super armor), the jitter probe at 60 fps, and the runner's pictures: the boss beside the
// approved ones at the game's size and at 3x, her head and hands close. --quick skips the slow ones (armor, jitter).
// Report: <outbox>/studio/bosscheck/<boss>.txt (and studio/summaries/latest.txt).
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const args = process.argv.slice(2);
const boss = args.find((a) => !a.startsWith('--'));
const quick = args.includes('--quick');
const refs = (args.find((a) => a.startsWith('--refs=')) ?? '--refs=chanterelle,nightquill,marigold').slice(7);
if (!boss) {
  console.error('node tools/studio/bosscheck.mjs <boss> [--quick] [--refs=a,b,c]');
  process.exit(2);
}

const run = (cmd, argv, ms = 300000) =>
  new Promise((resolve) => {
    let out = '';
    const p = spawn(cmd, argv, { cwd: ROOT, windowsHide: true });
    const t = setTimeout(() => p.kill(), ms);
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('error', (e) => (out += String(e)));
    p.on('close', (code) => (clearTimeout(t), resolve({ code, out })));
  });

// A test file's result for this boss: passed, failed (with the first reasons), or "not listed" (no test matched).
async function testFile(file, pattern) {
  const argv = ['--test', '--test-reporter=tap', ...(pattern ? ['--test-name-pattern=' + pattern] : []), file];
  const { out } = await run(process.execPath, argv);
  const n = (k) => Number((new RegExp('^# ' + k + ' (\\d+)', 'm').exec(out) ?? [])[1] ?? 0);
  const pass = n('pass');
  const fail = n('fail');
  if (!pass && !fail) return { file, state: 'not listed', why: [] };
  const why = [...out.matchAll(/^\s+(?:error|AssertionError[^:]*):\s*'?(.+?)'?$/gm)].map((m) => m[1]).slice(0, 4);
  return { file, state: fail ? 'FAILED' : 'passed', pass, fail, why };
}

const lines = [`Boss check: ${boss}${quick ? ' (quick)' : ''}, ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`];
const add = (s) => (lines.push(s), console.log(s));
let bad = 0;

const esc = boss.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tests = [
  ['tests/held-props.test.js', `^${esc}:`, 'held props point the right way (boss rule 16)'],
  ['tests/rig-use.test.js', `^${esc} `, 'acts with the whole rig (boss rule 17)'],
  ['tests/boss-layers.test.js', null, "what's behind the head hangs behind the body (every dressed rig)"],
  ...(quick ? [] : [['tests/boss-armor.test.js', null, 'super armor (every rigged boss)']]),
];
for (const [file, pattern, what] of tests) {
  const r = await testFile(file, pattern);
  if (r.state === 'FAILED') bad++;
  add(`${r.state === 'passed' ? 'ok  ' : r.state === 'FAILED' ? 'FAIL' : 'gap '} ${what}: ${r.state}${r.state === 'not listed' ? ' (add her to ' + file + ')' : ''}`);
  for (const w of r.why) add('       ' + w.slice(0, 200));
}

if (!quick) {
  const { out } = await run(process.execPath, ['tools/jitter-probe.mjs', boss, '--sched=60', '--fast', '--json']);
  let row = null;
  try {
    row = JSON.parse(out.trim().split(/\r?\n/).pop())[0]?.['60'];
  } catch {
    row = null;
  }
  if (!row) add('gap  jitter probe at 60 fps: could not run (' + out.trim().split(/\r?\n/).pop()?.slice(0, 120) + ')');
  else {
    const ok = row.own === 0 && row.flicker === 0;
    if (!ok) bad++;
    add(`${ok ? 'ok  ' : 'FAIL'} jitter probe at 60 fps: ${row.own} jumps of its own, ${row.flicker} layer flickers`);
    for (const w of (row.worst ?? []).slice(0, 3)) add('       ' + JSON.stringify(w).slice(0, 200));
  }
}

const require = createRequire(import.meta.url);
let electron = null;
try {
  electron = require('electron');
} catch {
  electron = null;
}
if (!electron) add('gap  pictures: electron not found');
else {
  rmSync(path.join(OUT, 'studio', 'summaries', 'last-bosspics.json'), { force: true });
  const { out } = await run(electron, ['tools/studio/runner.cjs', 'bosspics', boss, refs, '--out', OUT]);
  // (the runner leaves its whole result in studio/summaries/last-bosspics.json)
  let res = null;
  try {
    res = JSON.parse(readFileSync(path.join(OUT, 'studio', 'summaries', 'last-bosspics.json'), 'utf8')).result;
  } catch {
    res = null;
  }
  const saved = res?.saved ?? [];
  if (!saved.length) add('gap  pictures: the runner made none (' + out.trim().split(/\r?\n/).pop()?.slice(0, 160) + ')');
  else add(`pics ${saved.length} pictures (line-ups 1x and 3x, head, hands, faces, values) in studio/bosscheck/`);
  if (res?.parts) add('       close-ups of: ' + Object.entries(res.parts).map(([k, v]) => `${k}: ${v}`).join('; '));
  if (res?.values) {
    const v = res.values;
    add(`${v.gap < 15 ? 'look' : 'ok  '} values: ${v.groups.map((g) => g.lightness + ' (' + g.share + '%)').join(', ')}: ${v.note}`);
  }
  if (res?.cost?.length) {
    const mine = res.cost.find((c) => c.id === boss);
    const others = res.cost.filter((c) => c.id !== boss);
    const most = Math.max(...others.map((c) => c.ms), 0);
    const heavy = mine && most && mine.ms > most * 1.5;
    add(`${heavy ? 'look' : 'ok  '} drawing cost: ${res.cost.map((c) => `${c.name} ${c.ms} ms`).join(', ')}${heavy ? ' (over 1.5x the heaviest reference: boss rule 18)' : ''}`);
  }
}

add(bad ? `${bad} check(s) FAILED: fix before showing her.` : 'All checks passed. Now look at the pictures side by side (boss rule 15): plainer, busier or flatter than the others is not done.');
const dir = path.join(OUT, 'studio', 'bosscheck');
mkdirSync(dir, { recursive: true });
const text = lines.join('\n') + '\n';
writeFileSync(path.join(dir, `${boss}.txt`), text);
mkdirSync(path.join(OUT, 'studio', 'summaries'), { recursive: true });
writeFileSync(path.join(OUT, 'studio', 'summaries', 'latest.txt'), text);
process.exit(bad ? 1 : 0);
