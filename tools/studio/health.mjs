// The health check: every whole-game check in one go, one report. Made 2026-12-13 (the studio audit found a tool
// broken since the day it was made because nothing ran all of this together). Everything runs hidden.
//   node tools/studio/health.mjs            everything, about 5 minutes:
//                                             the buttons   every studio tool opened, every button pressed (smoke)
//                                             the nightly   whole-game audit, stuck finder, picture guard, each
//                                                           against its last run (new alarms only)
//                                             the board     how much of the game is finished, what is next
//                                             unused        pages and scripts in tools/ that nothing names
//   node tools/studio/health.mjs --quick    about 2 minutes: the buttons, the whole-game audit, the board, unused
// Report: <outbox>/studio/health/latest.md and latest.json (and a dated copy). Exits 1 when something is broken
// (a button that errors, a broken map, a step that didn't run); things only "to look at" exit 0.
// The studio's Finish board has a button for it (the server starts this script: /api/health/run).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));

// One hidden runner job; its result, or { failed } when it left none.
function job(name, args = [], { secs = 900 } = {}) {
  return new Promise((resolve) => {
    const electron = createRequire(import.meta.url)('electron');
    const file = path.join(OUT, 'studio', 'summaries', `last-${name}.json`);
    const before = existsSync(file) ? readFileSync(file, 'utf8') : null;
    const kid = spawn(electron, ['tools/studio/runner.cjs', name, ...args, '--out', OUT], { cwd: ROOT, stdio: 'ignore', windowsHide: true });
    const timer = setTimeout(() => kid.kill(), secs * 1000);
    kid.on('error', (e) => (clearTimeout(timer), resolve({ failed: String(e.message ?? e) })));
    kid.on('exit', (code) => {
      clearTimeout(timer);
      const now = existsSync(file) ? readFileSync(file, 'utf8') : null;
      if (!now || now === before) return resolve({ failed: `the ${name} run left no result (it ended with ${code})` });
      resolve({ code, ...JSON.parse(now) });
    });
  });
}

// The "New:" lines of an alarms report, by its sections.
function newAlarms(file) {
  const out = [];
  let section = '';
  let on = false;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (line.startsWith('## ')) {
      section = line.slice(3).replace(/ \(against.*$/, '');
      on = false;
    } else if (line.startsWith('**')) on = line.startsWith('**New');
    else if (on && line.startsWith('- ')) out.push(`${section}: ${line.slice(2)}`);
  }
  return out;
}

export async function health({ quick = false, say = () => {} } = {}) {
  const t0 = Date.now();
  const steps = [];
  const step = (name, state, line, more = []) => (steps.push({ name, state, line, more }), say(`${name}: ${line}`));

  say('Pressing every button of every studio tool...');
  const smoke = await job('smoke', ['--secs', '300'], { secs: 420 });
  if (smoke.failed) step('The buttons', 'broken', smoke.failed);
  else {
    const r = smoke.result;
    const errs = Object.entries(r.byTool ?? {}).flatMap(([tool, list]) => list.map((e) => `${tool}: ${e}`));
    step('The buttons', r.errors ? 'broken' : 'fine', r.errors ? `${r.errors} button${r.errors > 1 ? 's' : ''} ended in an error (${r.presses} pressed in ${r.tools} tools)` : `${r.presses} buttons pressed in ${r.tools} tools, no error`, errs);
  }

  if (quick) {
    say('Checking every map...');
    const audit = await job('audit', [], { secs: 300 });
    if (audit.failed) step('Every map', 'broken', audit.failed);
    else step('Every map', audit.result.broken ? 'broken' : audit.result.warnings ? 'look' : 'fine', `${audit.result.maps} maps: ${audit.result.broken} broken, ${audit.result.warnings} to look at`, [`the report: ${audit.result.report}`]);
  } else {
    say('The nightly checks: every map, the stuck finder, the picture guard (about 3 minutes)...');
    const n = await job('nightly', [], { secs: 1500 });
    if (n.failed) step('The nightly checks', 'broken', n.failed);
    else {
      const r = n.result;
      const a = r.audit;
      if (a) step('Every map', a.broken ? 'broken' : a.warnings ? 'look' : 'fine', `${a.maps} maps: ${a.broken} broken, ${a.warnings} to look at`);
      const alarms = existsSync(path.join(OUT, r.alarms)) ? newAlarms(path.join(OUT, r.alarms)) : [];
      const count = (v) => (typeof v === 'number' ? v : 0);
      const fresh = count(r.newSince.audit) + count(r.newSince.stuck) + count(r.newSince.pictures);
      step('New since the last run', fresh ? 'look' : 'fine', fresh ? `${count(r.newSince.audit)} in the audit, ${count(r.newSince.stuck)} stuck spots, ${count(r.newSince.pictures)} pictures changed` : 'nothing new in the audit, the stuck finder or the pictures', [...alarms, `the report: ${r.alarms}`]);
    }
  }

  try {
    const { board } = await import('./finish.mjs');
    const b = await board();
    const pct = Math.round((100 * b.overall.done) / Math.max(1, b.overall.total));
    step('The finish board', b.failed.length ? 'broken' : 'fine', b.failed.length ? `a reading failed: ${b.failed.join('; ')}` : `${b.overall.done} of ${b.overall.total} finished (${pct}%); next: ${b.next ?? 'nothing, the board is empty'}`);
  } catch (e) {
    step('The finish board', 'broken', String(e.message ?? e));
  }

  try {
    const { unused } = await import('./unused.mjs');
    const u = unused();
    const all = [...u.saved, ...u.scratch];
    step('Unused tools', all.length ? 'look' : 'fine', all.length ? `${all.length} page${all.length > 1 ? 's' : ''} or script${all.length > 1 ? 's' : ''} in tools/ named nowhere` : 'every page and script in tools/ is named somewhere', all.map((r) => `${r.file} (last changed ${r.changed})`));
  } catch (e) {
    step('Unused tools', 'broken', String(e.message ?? e));
  }

  const broken = steps.filter((s) => s.state === 'broken').length;
  const look = steps.filter((s) => s.state === 'look').length;
  return { when: new Date().toISOString(), quick, took: Math.round((Date.now() - t0) / 1000), ok: !broken, verdict: broken ? `${broken} broken` : look ? `fine, ${look} to look at` : 'all fine', steps };
}

const MARK = { fine: 'fine', look: 'LOOK', broken: 'BROKEN' };
export function healthText(h) {
  const L = [`# Health check, ${h.when.slice(0, 16).replace('T', ' ')}${h.quick ? ' (the quick one)' : ''}`, '', `**${h.verdict}** (took ${h.took} s; node tools/studio/health.mjs)`, ''];
  for (const s of h.steps) {
    L.push(`- ${MARK[s.state]}  ${s.name}: ${s.line}`);
    for (const m of s.more) L.push(`    - ${m}`);
  }
  return L.join('\n');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const h = await health({ quick: process.argv.includes('--quick'), say: (m) => console.log(m) });
  const dir = path.join(OUT, 'studio', 'health');
  mkdirSync(dir, { recursive: true });
  const text = healthText(h) + '\n';
  writeFileSync(path.join(dir, 'latest.json'), JSON.stringify(h, null, 1));
  writeFileSync(path.join(dir, 'latest.md'), text);
  writeFileSync(path.join(dir, `health-${h.when.slice(0, 16).replace(/[:T]/g, '-')}.md`), text);
  console.log('\n' + text + `\nWritten to ${path.join(dir, 'latest.md')}`);
  process.exit(h.ok ? 0 : 1);
}
