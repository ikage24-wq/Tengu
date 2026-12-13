// Where things stand, in one short read at the start of a session (docs/studio.md, "Status"):
//   node tools/studio/status.mjs [--tests]
// First what's waiting on me (the player's answers and picks on the Review board, their open notes, rules they made,
// errors from their own play), then where things stand: the branch and last commit, what's changed and not committed
// (by area), saved-aside changes, and only the fresh results (map checks, boss checks and runner jobs of the last few
// days; an old one is not news). --tests also runs the whole test suite (slow: only when asked).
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
// (what's waiting on me: printed first, whatever order it was found in)
const first = [];
const todo = (s) => first.push(s);
const DAY = 864e5;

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
  if (Date.now() - alarms.t > 3 * DAY) add(`Nightly alarms: last run ${ago(Date.now() - alarms.t)}, too old to mean much (npx electron tools/studio/runner.cjs nightly)`);
  else add(`Newest alarms (${ago(Date.now() - alarms.t)}): ${text.slice(0, 3).join(' / ').slice(0, 200) || 'none'}`);
} else add('Alarms: no nightly run yet (npx electron tools/studio/runner.cjs nightly)');
const sums = newest('studio/summaries', (n) => n.endsWith('.txt') && n !== 'latest.txt' && n !== 'status.txt');
const freshSums = (sums?.all ?? []).filter((f) => Date.now() - f.t < DAY).slice(0, 4);
if (freshSums.length) {
  add('Runner jobs in the last day:');
  for (const f of freshSums) add(`  ${ago(Date.now() - f.t)}: ${readFileSync(path.join(sums.dir, f.n), 'utf8').split(/\r?\n/)[0].slice(0, 120)}`);
}
// Map checks (tools/studio/mapcheck.mjs) and boss checks of the last three days: each one's verdict line.
const studioDir = path.join(OUT, 'studio');
const mapChecks = (existsSync(studioDir) ? readdirSync(studioDir) : [])
  .map((d) => path.join(studioDir, d, 'selfcheck', 'report.txt'))
  .filter((f) => existsSync(f))
  .map((f) => ({ f, t: statSync(f).mtimeMs }))
  .filter((x) => Date.now() - x.t < 3 * DAY)
  .sort((a, b) => b.t - a.t);
for (const x of mapChecks.slice(0, 5)) {
  const rows = readFileSync(x.f, 'utf8').trim().split(/\r?\n/);
  add(`${rows[0].split(',')[0]} (${ago(Date.now() - x.t)}): ${rows.pop().slice(0, 100)}`);
  for (const r of rows.filter((l) => l.startsWith('FAIL')).slice(0, 4)) add('  ' + r.slice(0, 150));
}
const boss = newest('studio/bosscheck', (n) => n.endsWith('.txt'));
if (boss) for (const f of boss.all.filter((b) => Date.now() - b.t < 3 * DAY).slice(0, 3)) add(`Boss check ${f.n.replace('.txt', '')} (${ago(Date.now() - f.t)}): ${readFileSync(path.join(boss.dir, f.n), 'utf8').trim().split(/\r?\n/).pop().slice(0, 100)}`);
const notes = newest('studio/notes', (n) => n.endsWith('.json'));
if (notes) {
  const open = notes.all.filter((f) => {
    try {
      return !JSON.parse(readFileSync(path.join(notes.dir, f.n), 'utf8')).done;
    } catch {
      return false;
    }
  });
  if (open.length) todo(`Player's pinned notes: ${open.length} open of ${notes.all.length} (node tools/studio/review.mjs notes)`);
  for (const f of open.slice(0, 5)) {
    const j = JSON.parse(readFileSync(path.join(notes.dir, f.n), 'utf8'));
    todo(`  ${j.map} @${Math.round(j.x)},${Math.round(j.y)}: ${String(j.text).slice(0, 110)}`);
  }
}

// The review board: the player's answers not read yet, and what's still waiting for them.
const rv = path.join(OUT, 'studio', 'reviews');
if (existsSync(rv)) {
  const cards = readdirSync(rv).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(rv, f), 'utf8')));
  const fresh = cards.filter((c) => c.verdict && !c.seen);
  const waiting = cards.filter((c) => !c.verdict).length;
  if (fresh.length) todo(`Review board: ${fresh.length} new answer(s) from the player (node tools/studio/review.mjs answers marks them read)`);
  for (const c of fresh.slice(0, 5)) todo(`  ${c.verdict === 'yes' ? '👍' : c.verdict === 'pick' ? '✔ picked ' + c.pick + ':' : '👎'} ${c.title}${c.comment ? ': "' + String(c.comment).slice(0, 100) + '"' : ''}`);
  if (waiting) add(`Review board: ${waiting} card(s) waiting for the player (if they answered in chat: node tools/studio/review.mjs approved "<title>")`);
}
// Rules the player made in the studio ("Make this a rule"), waiting to be written into CLAUDE.md.
const nr = path.join(ROOT, 'docs', 'studio', 'new-rules.md');
if (existsSync(nr)) {
  const open = readFileSync(nr, 'utf8').split(/\r?\n/).filter((l) => l.startsWith('- [ ]'));
  if (open.length) todo(`New rules from the player to write into CLAUDE.md: ${open.length} (docs/studio/new-rules.md)`);
  for (const l of open.slice(0, 5)) todo('  ' + l.slice(6, 160));
}
// Notes from the player's own play in the desktop app (F9 there): <app data>/tengu-notes/*.json
const appData0 = process.env.APPDATA ?? (process.env.HOME ? path.join(process.env.HOME, '.config') : null);
const playDir = appData0 ? ['tengu', 'Tengu'].map((d) => path.join(appData0, d, 'tengu-notes')).find((f) => existsSync(f)) : null;
if (playDir) {
  const pn = readdirSync(playDir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(playDir, f), 'utf8'))).filter((j) => (j.state ?? 'open') !== 'done');
  if (pn.length) todo(`Notes from the player's own play (F9): ${pn.length} open (${playDir})`);
  for (const j of pn.slice(0, 5)) todo(`  ${j.mapName ?? j.map ?? '?'} @${j.x ?? '?'},${j.y ?? '?'}: ${String(j.text).slice(0, 110)}`);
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
  if (recent.length) todo(`Errors in the player's own play (last 7 days): ${recent.length}, ${kinds.size} kind(s) (${errLog})`);
  for (const [k, n] of [...kinds].sort((a, b) => b[1] - a[1]).slice(0, 5)) todo(`  ${n}x ${k.slice(0, 150)}`);
}
// The finish board (tools/studio/finish.mjs): how much of the game is finished, and the next area to finish. Its last
// board is used while it's newer than the last commit and a day; otherwise it's run again here (about 6 s).
{
  const bj = path.join(OUT, 'studio', 'finish', 'board.json');
  const last = Number(git('log', '-1', '--format=%ct')) * 1000 || 0;
  const t = existsSync(bj) ? statSync(bj).mtimeMs : 0;
  if (!t || t < last || Date.now() - t > DAY) spawnSync(process.execPath, [path.join(ROOT, 'tools/studio/finish.mjs')], { cwd: ROOT, stdio: 'ignore' });
  try {
    const b = JSON.parse(readFileSync(bj, 'utf8'));
    const o = b.overall;
    add(`Finish board: ${o.done} of ${o.total} finished (${Math.round((100 * o.done) / o.total)}%); next to finish: ${b.next ?? 'nothing'}${b.failed?.length ? `; READING FAILED: ${b.failed[0]}` : ''} (node tools/studio/finish.mjs)`);
  } catch {
    add('Finish board: could not be read (node tools/studio/finish.mjs)');
  }
}
// Old studio output piling up in the outbox (tools/studio/tidy.mjs moves it to the archive; it never deletes).
try {
  const { plan } = await import('./tidy.mjs');
  const p = plan();
  if (p.files.length >= 20) add(`Outbox: ${p.files.length} old studio files (${Math.round(p.bytes / 1048576)} MB) could go to the archive (node tools/studio/tidy.mjs --go)`);
} catch {
  // (no tidy script: nothing to say)
}

if (process.argv.includes('--tests')) {
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'tests/'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 << 20 });
  const n = (k) => Number((new RegExp('^# ' + k + ' (\\d+)', 'm').exec(r.stdout ?? '') ?? [])[1] ?? 0);
  add(`Tests: ${n('pass')} passed, ${n('fail')} failed`);
  for (const m of [...(r.stdout ?? '').matchAll(/^not ok \d+ - (.+)$/gm)].slice(0, 6)) add(`  failed: ${m[1].slice(0, 140)}`);
}

// What's waiting on me goes right under the first line.
lines.splice(1, 0, ...(first.length ? ['WAITING ON ME:', ...first.map((s) => '  ' + s), ''] : ['Nothing waiting on me: no new answers, open notes, new rules or play errors.']));
const text = lines.join('\n') + '\n';
console.log(text);
mkdirSync(path.join(OUT, 'studio', 'summaries'), { recursive: true });
writeFileSync(path.join(OUT, 'studio', 'summaries', 'status.txt'), text);
