// Phase swap check (engine upgrade 24, 2026-12-13): proof that a clock-speed fix changes nothing else in a drawing.
// A fix swaps `time * (speed)` for `phase(owner, 'site', time, speed)` (render/phase.js), which is exactly
// `time * speed` while the speed is steady. This undoes every such swap in a drawing file on paper, drops the line
// that brings phase in, and compares what is left with the same file in a commit: any other difference is listed.
// No difference = the drawing is the same picture as before whenever its speed is steady. It also undoes the swap of
// Math.random() for drawRandom() (render/drawrand.js, the same kind of scatter, the same every run).
//   node tools/studio/phaseswap.mjs [file ...]   (files under src/; default: every src file changed since HEAD that
//                                                 uses phase)
//   node tools/studio/phaseswap.mjs --ref <commit> ...
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));

// Split a call's arguments at its top-level commas (brackets and strings kept whole).
function splitArgs(s) {
  const out = [];
  let depth = 0;
  let quote = null;
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      cur += c;
      if (c === '\\') cur += s[++i] ?? '';
      else if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') quote = c;
    if ('([{'.includes(c)) depth++;
    if (')]}'.includes(c)) depth--;
    if (c === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += c;
  }
  out.push(cur.trim());
  return out;
}

// Every `phase(owner, site, time, speed)` written back as `time * (speed)`; the import of phase dropped.
export function undoSwaps(src) {
  let out = '';
  let i = 0;
  let swaps = 0;
  const re = /\bphase\(/g;
  let m;
  while ((m = re.exec(src))) {
    if (/[\w$.]$/.test(src.slice(0, m.index))) continue;
    let j = m.index + m[0].length;
    let depth = 1;
    while (depth && j < src.length) {
      if (src[j] === '(') depth++;
      else if (src[j] === ')') depth--;
      j++;
    }
    const args = splitArgs(src.slice(m.index + m[0].length, j - 1));
    if (args.length !== 4) continue;
    out += src.slice(i, m.index) + `${args[2]} * (${args[3]})`;
    i = j;
    re.lastIndex = j;
    swaps++;
  }
  out += src.slice(i);
  out = out.replace(/^import \{ phase \} from '(\.\.\/)*\.?\/?phase\.js';\r?\n/m, '');
  // (and the seeded randomness, render/drawrand.js, written back as Math.random)
  swaps += (out.match(/\bdrawRandom\(\)/g) ?? []).length;
  out = out.replace(/\bdrawRandom\(\)/g, 'Math.random()').replace(/^import \{ drawRandom \} from '(\.\.\/)*\.?\/?drawrand\.js';\r?\n/m, '');
  return { text: out, swaps };
}

// The lines that differ, after undoing the swaps (a plain line-by-line walk with resync on equal lines).
export function otherChanges(before, after) {
  const a = before.split(/\r?\n/);
  const b = after.split(/\r?\n/);
  const diff = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    // (look a little ahead for the two to meet again)
    let found = null;
    for (let d = 1; d < 8 && !found; d++) {
      if (b.slice(j, j + d + 1).includes(a[i])) found = { bi: b.indexOf(a[i], j) };
      else if (a.slice(i, i + d + 1).includes(b[j])) found = { ai: a.indexOf(b[j], i) };
    }
    if (found?.bi != null) {
      while (j < found.bi) diff.push({ line: j + 1, now: b[j++] });
    } else if (found?.ai != null) {
      while (i < found.ai) diff.push({ line: j + 1, was: a[i++] });
    } else {
      diff.push({ line: j + 1, was: a[i], now: b[j] });
      i++;
      j++;
    }
  }
  return diff;
}

export function check(file, ref = 'HEAD', root = ROOT) {
  const rel = path.relative(root, path.resolve(root, file)).split(path.sep).join('/');
  const now = readFileSync(path.join(root, rel), 'utf8');
  const was = execFileSync('git', ['show', `${ref}:${rel}`], { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 });
  const { text, swaps } = undoSwaps(now);
  return { file: rel, swaps, other: otherChanges(was, text) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const ref = argv.includes('--ref') ? argv[argv.indexOf('--ref') + 1] : 'HEAD';
  let files = argv.filter((a, k) => !a.startsWith('--') && argv[k - 1] !== '--ref');
  if (!files.length) {
    files = execFileSync('git', ['diff', '--name-only', ref, '--', 'src'], { cwd: ROOT, encoding: 'utf8' })
      .split('\n')
      .filter((f) => f.endsWith('.js') && /(phase|drawrand)\.js'/.test(readFileSync(path.join(ROOT, f), 'utf8')));
  }
  let bad = 0;
  let total = 0;
  for (const f of files) {
    const r = check(f, ref);
    total += r.swaps;
    if (r.other.length) bad++;
    console.log(`${r.other.length ? 'DIFF' : 'same'} ${r.file}: ${r.swaps} swap(s)${r.other.length ? `, ${r.other.length} other line(s) changed:` : ''}`);
    for (const d of r.other.slice(0, 12)) console.log(`     ${d.line}: ${d.was != null ? `was  ${d.was.trim()}` : ''}${d.was != null && d.now != null ? '\n            ' : ''}${d.now != null ? `now  ${d.now.trim()}` : ''}`);
  }
  console.log(`${files.length} file(s), ${total} swap(s); ${bad ? `${bad} with other changes (look at them)` : 'nothing else changed: the same pictures at a steady speed'}`);
  process.exitCode = bad ? 1 : 0;
}
