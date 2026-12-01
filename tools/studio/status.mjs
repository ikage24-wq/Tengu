// Where things stand, in one short read at the start of a session (docs/studio.md, "Status"):
//   node tools/studio/status.mjs [--tests]
// The branch and last commit, what's changed and not committed (by area), saved-aside changes, the newest alarms
// and runner summaries, boss checks. --tests also runs the whole test suite (slow: only when asked).
// Written to <outbox>/studio/summaries/status.txt too.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const git = (...a) => {
  try {
    return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd();
  } catch {
    return '';
  }
};
const ago = (ms) => {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${m} min ago` : m < 48 * 60 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
};
const lines = [];
const add = (s) => lines.push(s);

add(`Tengu status, ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`);
add(`Branch ${git('rev-parse', '--abbrev-ref', 'HEAD') || '?'}; last commit ${git('log', '-1', '--format=%h %cr: %s').slice(0, 110)}`);
const ahead = git('rev-list', '--count', '@{u}..HEAD');
if (ahead && ahead !== '0') add(`  ${ahead} commit(s) not pushed`);

// What's changed and not committed, by area (src/render/<x>, src/data, tools/studio, docs...).
const st = git('status', '--porcelain', '--untracked-files=all').split(/\r?\n/).filter(Boolean);
const area = (f) => {
  const p = f.split('/');
  if (p[0] === 'src' && p.length > 2) return p.slice(0, Math.min(3, p.length - 1)).join('/');
  if (p[0] === 'tools' && p[1] === 'studio') return 'tools/studio';
  return p.length > 1 ? p[0] : '(top)';
};
const groups = new Map();
// (the kept tools/zz-* test pages were never committed: counted apart so they don't hide real changes)
const zz = st.filter((l) => /^\?\? tools\/zz-/.test(l)).length;
for (const l of st) {
  if (/^\?\? tools\/zz-/.test(l)) continue;
  const f = l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop();
  const a = area(f);
  const g = groups.get(a) ?? { changed: 0, added: 0 };
  if (l.startsWith('??')) g.added++;
  else g.changed++;
  groups.set(a, g);
}
if (st.length === zz) add('Nothing uncommitted.');
else {
  add(`Uncommitted: ${st.length - zz} file(s) in ${groups.size} area(s)`);
  for (const [a, g] of [...groups].sort((x, y) => y[1].changed + y[1].added - (x[1].changed + x[1].added)).slice(0, 10))
    add(`  ${a}: ${g.changed ? g.changed + ' changed' : ''}${g.changed && g.added ? ', ' : ''}${g.added ? g.added + ' new' : ''}`);
  if (groups.size > 10) add(`  (+${groups.size - 10} more areas)`);
}
if (zz) add(`(${zz} old tools/zz-* test pages sit untracked, as always)`);
const stashes = git('stash', 'list').split(/\r?\n/).filter(Boolean);
if (stashes.length) add(`Saved aside (git stash): ${stashes.length}: ${stashes.map((s) => s.replace(/^stash@\{\d+\}: (On [^:]+: )?/, '')).join(' | ').slice(0, 140)}`);

// The newest file in an outbox folder (name, age, first lines).
const newest = (dir, filter = () => true) => {
  const d = path.join(OUT, dir);
  if (!existsSync(d)) return null;
  const files = readdirSync(d).filter(filter).map((n) => ({ n, t: statSync(path.join(d, n)).mtimeMs })).sort((a, b) => b.t - a.t);
  return files.length ? { ...files[0], all: files, dir: d } : null;
};
const alarms = newest('studio/alarms', (n) => n.endsWith('.md'));
if (alarms) {
  const text = readFileSync(path.join(alarms.dir, alarms.n), 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
  add(`Newest alarms (${ago(Date.now() - alarms.t)}): ${text.slice(0, 3).join(' / ').slice(0, 200) || 'none'}`);
} else add('Alarms: no nightly run yet (npx electron tools/studio/runner.cjs nightly)');
const sums = newest('studio/summaries', (n) => n.endsWith('.txt') && n !== 'latest.txt' && n !== 'status.txt');
if (sums) {
  add('Newest runner summaries:');
  for (const f of sums.all.slice(0, 4)) add(`  ${ago(Date.now() - f.t)}: ${readFileSync(path.join(sums.dir, f.n), 'utf8').split(/\r?\n/)[0].slice(0, 120)}`);
}
const boss = newest('studio/bosscheck', (n) => n.endsWith('.txt'));
if (boss) for (const f of boss.all.slice(0, 3)) add(`Boss check ${f.n.replace('.txt', '')} (${ago(Date.now() - f.t)}): ${readFileSync(path.join(boss.dir, f.n), 'utf8').trim().split(/\r?\n/).pop().slice(0, 100)}`);
const notes = newest('studio/notes', (n) => n.endsWith('.json'));
if (notes) {
  const open = notes.all.filter((f) => {
    try {
      return !JSON.parse(readFileSync(path.join(notes.dir, f.n), 'utf8')).done;
    } catch {
      return false;
    }
  });
  add(`Player's pinned notes: ${open.length} open of ${notes.all.length} (studio/notes/)`);
  for (const f of open.slice(0, 5)) {
    const j = JSON.parse(readFileSync(path.join(notes.dir, f.n), 'utf8'));
    add(`  ${j.map} @${Math.round(j.x)},${Math.round(j.y)}: ${String(j.text).slice(0, 110)}`);
  }
}

// The review board: the player's answers not read yet, and what's still waiting for them.
const rv = path.join(OUT, 'studio', 'reviews');
if (existsSync(rv)) {
  const cards = readdirSync(rv).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(rv, f), 'utf8')));
  const fresh = cards.filter((c) => c.verdict && !c.seen);
  const waiting = cards.filter((c) => !c.verdict).length;
  if (fresh.length || waiting) add(`Review board: ${fresh.length} new answer(s), ${waiting} waiting for the player (node tools/studio/review.mjs answers)`);
  for (const c of fresh.slice(0, 5)) add(`  ${c.verdict === 'yes' ? '👍' : '👎'} ${c.title}${c.comment ? ': "' + String(c.comment).slice(0, 100) + '"' : ''}`);
}
// Rules the player made in the studio ("Make this a rule"), waiting to be written into CLAUDE.md.
const nr = path.join(ROOT, 'docs', 'studio', 'new-rules.md');
if (existsSync(nr)) {
  const open = readFileSync(nr, 'utf8').split(/\r?\n/).filter((l) => l.startsWith('- [ ]'));
  if (open.length) add(`New rules from the player to write into CLAUDE.md: ${open.length} (docs/studio/new-rules.md)`);
  for (const l of open.slice(0, 5)) add('  ' + l.slice(6, 160));
}
// Notes from the player's own play in the desktop app (F9 there): <app data>/tengu-notes/*.json
const appData0 = process.env.APPDATA ?? (process.env.HOME ? path.join(process.env.HOME, '.config') : null);
const playDir = appData0 ? ['tengu', 'Tengu'].map((d) => path.join(appData0, d, 'tengu-notes')).find((f) => existsSync(f)) : null;
if (playDir) {
  const pn = readdirSync(playDir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(playDir, f), 'utf8'))).filter((j) => (j.state ?? 'open') !== 'done');
  if (pn.length) add(`Notes from the player's own play (F9): ${pn.length} open (${playDir})`);
  for (const j of pn.slice(0, 5)) add(`  ${j.mapName ?? j.map ?? '?'} @${j.x ?? '?'},${j.y ?? '?'}: ${String(j.text).slice(0, 110)}`);
}
// Errors from the player's own play in the desktop app (electron/main.cjs writes them: errors only).
const appData = process.env.APPDATA ?? (process.env.HOME ? path.join(process.env.HOME, '.config') : null);
const errLog = appData ? ['tengu', 'Tengu'].map((d) => path.join(appData, d, 'tengu-errors.log')).find((f) => existsSync(f)) : null;
if (errLog) {
  const rowsE = readFileSync(errLog, 'utf8').split(/\r?\n/).filter(Boolean);
  const day = Date.now() - 7 * 864e5;
  const recent = rowsE.filter((l) => Date.parse(l.slice(0, 24)) > day);
  const kinds = new Map();
  for (const l of recent) {
    const k = l.slice(25).replace(/^v\S+ /, '').replace(/:\d+\)$/, ')');
    kinds.set(k, (kinds.get(k) ?? 0) + 1);
  }
  add(`Errors in your play (last 7 days): ${recent.length}${recent.length ? ', ' + kinds.size + ' kind(s)' : ''} (${errLog})`);
  for (const [k, n] of [...kinds].sort((a, b) => b[1] - a[1]).slice(0, 5)) add(`  ${n}x ${k.slice(0, 150)}`);
} else add('Errors in your play: no log yet (the desktop app writes one once it has an error to keep)');

if (process.argv.includes('--tests')) {
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'tests/'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 << 20 });
  const n = (k) => Number((new RegExp('^# ' + k + ' (\\d+)', 'm').exec(r.stdout ?? '') ?? [])[1] ?? 0);
  add(`Tests: ${n('pass')} passed, ${n('fail')} failed`);
  for (const m of [...(r.stdout ?? '').matchAll(/^not ok \d+ - (.+)$/gm)].slice(0, 6)) add(`  failed: ${m[1].slice(0, 140)}`);
} else add('Tests: not run (add --tests; slow)');

const text = lines.join('\n') + '\n';
console.log(text);
mkdirSync(path.join(OUT, 'studio', 'summaries'), { recursive: true });
writeFileSync(path.join(OUT, 'studio', 'summaries', 'status.txt'), text);
