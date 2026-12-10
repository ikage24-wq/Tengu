// The outbox tidied (docs/studio.md, "Tidy"): the studio's own old output moved out of the way. It never deletes: what
// it moves goes to the archive beside the outbox (<outbox>-archive/studio-<today>/, the same paths kept), where the
// player can look at it or bin it.
//   node tools/studio/tidy.mjs          what would move, and how much (nothing is touched)
//   node tools/studio/tidy.mjs --go     move it
// What counts as old:
//   - a map's check reports (studio/<map>/check-<time>.png, .md, -tips.png; 6 MB a run) except its newest;
//   - runner summaries (studio/summaries/<job>-<map>-<time>.txt) older than three days, except each job's newest.
// Everything else in the outbox is left alone: pictures sent to the player, review cards, notes, baselines.
import { existsSync, mkdirSync, readdirSync, renameSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));

// { files: [path from the outbox], bytes }
export function plan(out = OUT, now = Date.now()) {
  const files = [];
  const studio = path.join(out, 'studio');
  if (!existsSync(studio)) return { files, bytes: 0 };
  for (const d of readdirSync(studio)) {
    const dir = path.join(studio, d);
    if (!statSync(dir).isDirectory()) continue;
    // (a check's files share its time stamp: check-20261207-140554.png, .md, -tips.png)
    const stamps = [...new Set(readdirSync(dir).map((f) => /^check-(\d{8}-\d{6})/.exec(f)?.[1]).filter(Boolean))].sort();
    const old = new Set(stamps.slice(0, -1));
    for (const f of readdirSync(dir)) {
      const s = /^check-(\d{8}-\d{6})/.exec(f)?.[1];
      if (s && old.has(s)) files.push(path.join('studio', d, f));
    }
  }
  const sums = path.join(studio, 'summaries');
  if (existsSync(sums)) {
    const rows = readdirSync(sums)
      .map((f) => ({ f, m: /^(.+)-\d{4}-\d\d-\d\d-\d\d-\d\d\.txt$/.exec(f), t: statSync(path.join(sums, f)).mtimeMs }))
      .filter((r) => r.m)
      .sort((a, b) => b.t - a.t);
    const kept = new Set();
    for (const r of rows) {
      // (each job-and-map's newest stays, however old)
      if (!kept.has(r.m[1])) kept.add(r.m[1]);
      else if (now - r.t > 3 * 864e5) files.push(path.join('studio', 'summaries', r.f));
    }
  }
  const bytes = files.reduce((a, f) => a + statSync(path.join(out, f)).size, 0);
  return { files, bytes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const p = plan();
  const mb = (p.bytes / 1048576).toFixed(1);
  if (!p.files.length) console.log('Nothing old to move.');
  else if (!process.argv.includes('--go')) {
    const by = new Map();
    for (const f of p.files) by.set(path.dirname(f), (by.get(path.dirname(f)) ?? 0) + 1);
    console.log(`${p.files.length} old studio files, ${mb} MB, could move to the archive:`);
    for (const [d, n] of [...by].sort((a, b) => b[1] - a[1])) console.log(`  ${n} in ${d.replace(/\\/g, '/')}`);
    console.log('Nothing moved. To move them: node tools/studio/tidy.mjs --go');
  } else {
    const dest = path.join(OUT + '-archive', 'studio-' + new Date().toISOString().slice(0, 10));
    for (const f of p.files) {
      mkdirSync(path.dirname(path.join(dest, f)), { recursive: true });
      renameSync(path.join(OUT, f), path.join(dest, f));
    }
    console.log(`Moved ${p.files.length} old studio files (${mb} MB) to ${dest}. Nothing was deleted.`);
  }
}
