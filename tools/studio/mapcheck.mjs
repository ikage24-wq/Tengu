// The Map check (docs/studio.md, "Map check"; CLAUDE.md, the map remake recipe's step 6, the self-check): everything
// about a map that a machine can check before the player sees it, in one go, with one short report.
//   node tools/studio/mapcheck.mjs <map> [--quick] [--nolife]
//   node tools/studio/mapcheck.mjs <map> --accept ["what the player said"]
// It runs the map's own test and the shared map tests (crowding, planted, lock, placement, life, habits, terrain,
// routes ...), the speed check on this map, the studio's check (its score and findings), and the field stage's
// self-check in a hidden window: every tile at 2x saved for the look-over, the tips check, the crop check (strips that
// meet on purpose left out) and the life probe on every screen of every floor. --quick: only the tests and the speed
// check (a few seconds). --nolife: skips the life probe (the slowest part).
// --accept: the player has approved the map as it stands, so what the studio's check still says about it (a calm far
// wall the plain-patch rule dislikes) is kept in tools/studio/accepted.json; from then on the check only fails this
// map for what got worse since, and says "none new" for the rest. Only ever after the player's own yes.
// Report: <outbox>/studio/<map>/selfcheck/report.txt (and studio/summaries/latest.txt). Exit code 1 when anything failed.
// What it can't do is listed at the end of every report: looking at the tiles, the other moods, a real walk.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const accept = args.includes('--accept');
const quick = args.includes('--quick') && !accept;
const nolife = args.includes('--nolife');
const words = accept ? args.filter((a) => !a.startsWith('--'))[1] ?? '' : '';
const ACCEPTED = path.join(ROOT, 'tools', 'studio', 'accepted.json');
const accepted = existsSync(ACCEPTED) ? JSON.parse(readFileSync(ACCEPTED, 'utf8')) : {};
if (!id) {
  console.error('node tools/studio/mapcheck.mjs <map> [--quick] [--nolife]');
  process.exit(2);
}
// (the speed check first: it brings the game's own setup with it, so the maps can be read after)
const { checkMaps, LIMITS } = await import('../perf-check.mjs');
const { MAPS } = await import('../../src/data/maps.js');
const map = MAPS[id];
if (!map) {
  const near = Object.keys(MAPS).filter((k) => k.includes(id) || (MAPS[k].name ?? '').toLowerCase().includes(id.toLowerCase())).slice(0, 8);
  console.error(`No map called "${id}".${near.length ? ' Did you mean: ' + near.join(', ') + '?' : ''}`);
  process.exit(2);
}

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
async function testFiles(files) {
  if (!files.length) return { pass: 0, fail: 0, why: [] };
  const { out } = await run(process.execPath, ['--test', '--test-reporter=tap', ...files.map((f) => `tests/${f}.test.js`)]);
  const n = (k) => Number((new RegExp('^# ' + k + ' (\\d+)', 'm').exec(out) ?? [])[1] ?? 0);
  const why = [...out.matchAll(/^not ok \d+ - (.+)$/gm)].map((m) => m[1]).filter((s) => !s.endsWith('.test.js')).slice(0, 6);
  return { pass: n('pass'), fail: n('fail'), why };
}

const started = Date.now();
const lines = [`Map check: ${map.name ?? id} (${id})${quick ? ', quick' : ''}, ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`];
const add = (s) => (lines.push(s), accept || console.log(s));
let bad = 0;
let look = 0;

// The map's own test: a test file named after it (crystalcave for the Crystal Cave, glade for the Whispering Glade)
// that also names its id.
const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const all = readdirSync(path.join(ROOT, 'tests')).filter((f) => f.endsWith('.test.js')).map((f) => f.slice(0, -8));
const own = all.filter((t) => {
  const n = squash(t);
  if (n.length < 5 || !(squash(map.name ?? '').includes(n) || n === squash(id))) return false;
  const text = readFileSync(path.join(ROOT, 'tests', `${t}.test.js`), 'utf8');
  return text.includes(`'${id}'`) || text.includes(`MAPS.${id}`) || text.includes(`"${id}"`);
});
const SHARED = ['crowding', 'planted', 'lock', 'placement', 'lifespots', 'life', 'habits', 'terrain', 'routes', 'layouts', 'gathering-fit', 'townsfolk-floors'].filter((t) => all.includes(t));

// The tests run beside the hidden window (they don't share anything).
// (a failure is run once more: a test that fails one run in five says so, as "look", and isn't taken for the map's own
// fault; one that fails twice is a FAIL)
const twice = async (files) => {
  const r = await testFiles(files);
  if (!r.fail) return r;
  const again = await testFiles(files);
  return again.fail || !again.pass ? again : { ...again, flaky: r.why };
};
const said = (r) => (r.flaky ? `look` : r.fail || !r.pass ? 'FAIL' : 'ok  ');
const flakyNote = (r) => (r.flaky ? ` on a second run; the first run failed (${r.flaky.join('; ').slice(0, 160)}): a test that only sometimes fails is a bug of its own` : '');
const ownRun = accept ? null : twice(own);
const sharedRun = accept ? null : twice(SHARED);

if (!accept) {
  const r = await ownRun;
  if (!own.length) add('gap  its own test: none found (a remade map gets a test named after it)');
  else {
    if (r.fail || !r.pass) bad++;
    else if (r.flaky) look++;
    add(`${said(r)} its own test (${own.join(', ')}): ${r.pass} pass, ${r.fail} fail${flakyNote(r)}`);
    for (const w of r.why) add('       ' + w.slice(0, 200));
  }
}
if (!accept) {
  const r = await sharedRun;
  if (r.fail || !r.pass) bad++;
  else if (r.flaky) look++;
  add(`${said(r)} shared map tests (${SHARED.join(', ')}): ${r.pass} pass, ${r.fail} fail${flakyNote(r)}`);
  for (const w of r.why) add('       ' + w.slice(0, 200));
}
if (!accept) {
  let row = null;
  try {
    row = checkMaps([id])[0];
  } catch (e) {
    row = { error: String(e?.message ?? e), bad: true };
  }
  if (!row) add('gap  speed: the speed check gave nothing back');
  else {
    if (row.bad) bad++;
    const said = row.error ? `error: ${row.error}` : `repaints a frame once warm: characters ${row.characters}/${LIMITS.characters}, other ${row.other}/${LIMITS.other}, canvases ${row.canvases}/${LIMITS.canvases}, tints ${row.tints}/${LIMITS.tints}, reads ${row.reads}/${LIMITS.reads}`;
    add(`${row.bad ? 'FAIL' : 'ok  '} speed: ${said}`);
  }
}

if (!quick) {
  const require = createRequire(import.meta.url);
  let electron = null;
  try {
    electron = require('electron');
  } catch {
    electron = null;
  }
  const job = async (name, extra = []) => {
    const file = path.join(OUT, 'studio', 'summaries', `last-${name}.json`);
    rmSync(file, { force: true });
    const { out } = await run(electron, ['tools/studio/runner.cjs', name, id, ...extra, '--out', OUT]);
    try {
      return { res: JSON.parse(readFileSync(file, 'utf8')).result };
    } catch {
      return { res: null, said: out.trim().split(/\r?\n/).pop()?.slice(0, 200) ?? '' };
    }
  };
  if (!electron) add('gap  the hidden window: electron not found, so no studio check, tips, crop or life');
  else {
    // The studio's own check: the score and what it found.
    const c = await job('check');
    if (!c.res) add(`gap  studio check: could not run (${c.said})`);
    else {
      const list = c.res.list ?? [];
      const by = c.res.byCheck ?? {};
      if (accept) {
        accepted[id] = { at: new Date().toISOString().slice(0, 10), said: words, score: c.res.score, checks: Object.fromEntries(Object.entries(by).filter(([, v]) => v.bad || v.warn)) };
        writeFileSync(ACCEPTED, JSON.stringify(Object.fromEntries(Object.entries(accepted).sort(([a], [b]) => a.localeCompare(b))), null, 2) + '\n');
      }
      // The same finding many times over is one line with a count (a far wall's plain patches came as 48 lines).
      const grouped = (rows) => {
        const g = new Map();
        for (const f of rows) {
          const k = `${f.sev}|${f.check}|${f.msg.replace(/\d+(\.\d+)?/g, '#')}`;
          g.set(k, { n: (g.get(k)?.n ?? 0) + 1, f: g.get(k)?.f ?? f });
        }
        return [...g.values()].sort((a, b) => (a.f.sev === b.f.sev ? b.n - a.n : a.f.sev === 'bad' ? -1 : 1)).map(({ n, f }) => `${f.sev === 'bad' ? 'wrong' : 'look '} ${n > 1 ? n + '× ' : ''}${f.name}: ${f.msg}${n > 1 ? ' (the first of them)' : ''}`);
      };
      const base = accepted[id];
      if (base) {
        // Worse than when the player approved it: the plain-patch rule by how much of the wall is plain (its patches
        // split and join from one frame to the next, so their count wobbles), every other check by its count.
        const worse = [];
        for (const [k, v] of Object.entries(by)) {
          const a = base.checks?.[k] ?? { bad: 0, warn: 0 };
          if (k === 'bare-walls' && a.value != null && v.value != null) {
            if (v.value > a.value + 0.03) worse.push([k, `${Math.round(v.value * 100)}% of the wall is plain (${Math.round(a.value * 100)}% when approved)`]);
          } else if (v.bad > a.bad || v.bad + v.warn > a.bad + a.warn) worse.push([k, `${v.bad} wrong and ${v.warn} to look at (${a.bad} and ${a.warn} when approved)`]);
        }
        if (worse.length) bad++;
        add(`${worse.length ? 'FAIL' : 'ok  '} studio check: ${c.res.score}/100 (${c.res.grade}), ${list.length} findings, ${worse.length ? 'WORSE than when the player approved it' : 'none new since the player approved it'} (${base.at}${accept ? ', just now' : ''})`);
        for (const [k, s] of worse) {
          add(`       ${list.find((f) => f.check === k)?.name ?? k}: ${s}`);
          for (const s2 of grouped(list.filter((f) => f.check === k)).slice(0, 4)) add('         ' + s2.slice(0, 220));
        }
      } else {
        const worst = list.some((f) => f.sev === 'bad');
        if (worst) bad++;
        else if (list.length) look++;
        add(`${worst ? 'FAIL' : list.length ? 'look' : 'ok  '} studio check: ${c.res.score}/100 (${c.res.grade})${list.length ? `, ${list.length} findings` : ', nothing found'}`);
        const g = grouped(list);
        for (const s of g.slice(0, 12)) add('       ' + s.slice(0, 220));
        if (g.length > 12) add(`       ... and ${g.length - 12} more kinds (studio/${id}/ has the full report)`);
      }
    }
    if (accept) {
      add(`kept the studio check's findings as approved${words ? ' ("' + words + '")' : ''}: tools/studio/accepted.json`);
      console.log(lines.join('\n'));
      process.exit(0);
    }
    // The field stage's self-check.
    const fc = await job('fieldcheck', nolife ? ['nolife'] : []);
    const r = fc.res;
    if (!r) add(`gap  field self-check: could not run (${fc.said})`);
    else {
      const tips = [...(r.tips?.placed ?? []), ...(r.tips?.inner ?? [])];
      if (tips.length) bad++;
      add(`${tips.length ? 'FAIL' : 'ok  '} tips (thin points, crossings, stuck-on, half-buried, set-down, sunk): ${tips.length ? tips.length + ' found, close-ups in studio/' + id + '/selfcheck/tips*' : 'nothing found'}`);
      for (const t of tips.slice(0, 10)) add('       ' + (typeof t === 'string' ? t : JSON.stringify(t)).slice(0, 220));
      if (r.crop?.length) bad++;
      add(`${r.crop?.length ? 'FAIL' : 'ok  '} cut-off props: ${r.crop?.length ? r.crop.length + ' painted past their own box' : 'none'}${r.cropSeams ? ` (${r.cropSeams} strip edges meet their neighbour or the map's edge, as meant)` : ''}`);
      for (const t of (r.crop ?? []).slice(0, 10)) add('       ' + t.slice(0, 220));
      if (r.life) {
        if (r.life.low.length) bad++;
        add(`${r.life.low.length ? 'FAIL' : 'ok  '} life: ${r.life.screens} screens on every floor, the quietest ${r.life.min} (the bar is 0.28)${r.life.low.length ? ', ' + r.life.low.length + ' under it' : ''}`);
        for (const t of r.life.low) add('       ' + t);
      } else add('skip life: not measured (--nolife)');
      add(`eyes ${r.tiles} tiles at 2x to look at, every one: ${r.tilesAt}`);
    }
  }
}
add('');
add("Not checked here, still mine to do: look at every tile; night and every story state; a real walk with real keys through every door and climb; a Before & after against the old map; the review card.");
const secs = Math.round((Date.now() - started) / 1000);
add(`${bad ? bad + ' FAILED' : 'Nothing failed'}${look ? ', ' + look + ' to look at' : ''}. Took ${secs >= 60 ? Math.floor(secs / 60) + ' min ' : ''}${secs % 60} s.`);

const dir = path.join(OUT, 'studio', id, 'selfcheck');
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, 'report.txt'), lines.join('\n') + '\n');
mkdirSync(path.join(OUT, 'studio', 'summaries'), { recursive: true });
writeFileSync(path.join(OUT, 'studio', 'summaries', 'latest.txt'), lines.join('\n') + '\n');
process.exit(bad ? 1 : 0);
