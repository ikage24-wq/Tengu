// Which tool does this? (docs/studio.md, "Find a tool from the command line"). The studio's finder (Ctrl+K) for the
// command line: every runner job and every script in tools/ and tools/studio/, searched by a word or two.
//   node tools/studio/find.mjs picture         jobs and scripts about pictures, each with how to run it
//   node tools/studio/find.mjs map check       several words: all must match
//   node tools/studio/find.mjs                 the whole list, one line each
//   node tools/studio/find.mjs --parked        the parked tools, each with why
// It reads what the tools say about themselves (the runner's list of jobs at its top, each script's first comment),
// so a new job or script shows up here as soon as it's written. Made so a tool that already exists gets used and not
// rebuilt by hand (2026-12-07: a whole-map picture hand-rolled while the runner's `picture <map>` sat there).
// A script parks itself with a header line "Parked (date): why" (2026-12-13, the studio audit: the duel tools while
// the duel is paused, the job-number tools still laid out for the retired paths). A parked tool stays in its place
// and is still found by a word, marked with its reason; the whole list leaves it out and says how many there are.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const flags = process.argv.slice(2).filter((w) => w.startsWith('--'));
const words = process.argv.slice(2).filter((w) => !w.startsWith('--')).map((w) => w.toLowerCase());
const PARKED = /^\s*Parked\b[^:]*:\s*(.+)$/;

// [{ run, what, kind, parked? }]
export function tools(root = ROOT) {
  const out = [];
  // The runner's jobs: "//   npx electron tools/studio/runner.cjs <job> <args>   what it does", carried over lines.
  const runner = readFileSync(path.join(root, 'tools/studio/runner.cjs'), 'utf8').split(/\r?\n/);
  let cur = null;
  for (const l of runner) {
    if (!l.startsWith('//')) break;
    const m = /^\/\/\s+(npx electron tools\/studio\/runner\.cjs \S.*?)(?:\s{2,}(.*))?$/.exec(l);
    if (m) {
      cur = { run: m[1].trim(), what: (m[2] ?? '').trim(), kind: 'runner job' };
      out.push(cur);
    } else if (cur && /^\/\/\s{20,}\S/.test(l)) cur.what += ' ' + l.replace(/^\/\/\s+/, '');
    else cur = null;
  }
  // Scripts: the first comment block says what it is; a line with "node tools/..." in it says how to run it.
  for (const dir of ['tools/studio', 'tools']) {
    for (const f of readdirSync(path.join(root, dir)).sort()) {
      if (!/\.(mjs|cjs)$/.test(f) || f.startsWith('zz-') || f === 'runner.cjs' || f === 'server.mjs') continue;
      const head = [];
      for (const l of readFileSync(path.join(root, dir, f), 'utf8').split(/\r?\n/)) {
        if (!l.startsWith('//')) break;
        head.push(l.replace(/^\/\/ ?/, ''));
      }
      if (!head.length) continue;
      const parked = head.map((l) => PARKED.exec(l)?.[1].trim()).find(Boolean);
      const runs = head.filter((l) => /^\s*(node|npx|npm) /.test(l)).map((l) => l.trim());
      const said = head.filter((l) => !/^\s*(node|npx|npm) /.test(l) && !PARKED.test(l)).join(' ').replace(/\s+/g, ' ').trim();
      out.push({ run: runs[0]?.split(/\s{2,}/)[0] ?? `node ${dir}/${f}`, what: said, more: runs.slice(1), kind: 'script', ...(parked ? { parked } : {}) });
    }
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const all = tools();
  const onlyParked = flags.includes('--parked');
  const parkedCount = all.filter((t) => t.parked).length;
  // (the whole list leaves the parked ones out; a word still finds them; --parked lists only them)
  const hits = all.filter((t) => (onlyParked ? t.parked : words.length || !t.parked) && words.every((w) => `${t.run} ${t.what} ${(t.more ?? []).join(' ')}`.toLowerCase().includes(w)));
  // (a word in the command itself beats one only in the description)
  const rank = (t) => (words.some((w) => t.run.toLowerCase().includes(w)) ? 0 : 1);
  hits.sort((a, b) => rank(a) - rank(b));
  if (!hits.length) console.log(`Nothing matches "${words.join(' ')}". (${all.length} tools known; run with no words for the list.)`);
  for (const t of hits) {
    const cut = words.length ? 300 : 110;
    console.log(t.run + (t.parked && !onlyParked ? '   (parked)' : ''));
    if (t.parked) console.log('    PARKED: ' + t.parked);
    if (t.what) console.log('    ' + (t.what.length > cut ? t.what.slice(0, cut).replace(/\s\S*$/, '') + ' ...' : t.what));
    if (words.length) for (const m of (t.more ?? []).slice(0, 6)) console.log('    ' + m);
  }
  if (hits.length && words.length) console.log(`\n${hits.length} of ${all.length} tools. In the studio itself: Ctrl+K.`);
  if (!words.length && !onlyParked && parkedCount) console.log(`\n(${parkedCount} parked tools are left out: node tools/studio/find.mjs --parked)`);
}
