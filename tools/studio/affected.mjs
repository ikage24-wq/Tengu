// Which tests matter for what changed (docs/studio.md, "Tests that matter"): instead of the whole suite (slow),
// only the test files whose imports reach a changed file, or that name it.
//   node tools/studio/affected.mjs [--run] [--since=<ref>] [file ...]
// Changed files: those given, else everything uncommitted (and, with --since, changed since that commit).
// --run runs them and prints a short result (also into <outbox>/studio/summaries/latest.txt).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const rel = (f) => path.relative(ROOT, f).replace(/\\/g, '/');
const argv = process.argv.slice(2);
const run = argv.includes('--run');
const since = (argv.find((a) => a.startsWith('--since=')) ?? '').slice(8);
const git = (...a) => {
  try {
    return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd();
  } catch {
    return '';
  }
};

let changed = argv.filter((a) => !a.startsWith('--')).map((f) => rel(path.resolve(f)));
if (!changed.length) {
  const st = git('status', '--porcelain', '--untracked-files=all').split(/\r?\n/).filter(Boolean).map((l) => l.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
  const diff = since ? git('diff', '--name-only', since).split(/\r?\n/).filter(Boolean) : [];
  changed = [...new Set([...st, ...diff])].filter((f) => /\.(js|mjs|cjs|json)$/.test(f) && !f.startsWith('tools/zz-'));
}
if (!changed.length) {
  console.log('Nothing changed: no tests to run.');
  process.exit(0);
}

// Each module's imports (static and dynamic with a plain string), resolved to files; memoised.
const deps = new Map();
const IMPORT = /(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)/g;
function importsOf(file) {
  if (deps.has(file)) return deps.get(file);
  const out = [];
  deps.set(file, out);
  let text = '';
  try {
    text = readFileSync(path.join(ROOT, file), 'utf8');
  } catch {
    return out;
  }
  for (const m of text.matchAll(IMPORT)) {
    const spec = m[1] ?? m[2] ?? m[3] ?? m[4];
    if (!spec || !spec.startsWith('.')) continue;
    const abs = rel(path.resolve(path.dirname(path.join(ROOT, file)), spec));
    for (const c of [abs, abs + '.js', abs + '/index.js']) if (existsSync(path.join(ROOT, c)) && !c.endsWith('/')) {
      out.push(c);
      break;
    }
  }
  return out;
}
// Every file a test reaches, with how many imports away it is (most of the game reaches most of the game, so
// nearness is what tells a test that's about a file from one that merely loads it).
const reach = new Map();
function reaches(file) {
  if (reach.has(file)) return reach.get(file);
  const depth = new Map([[file, 0]]);
  let level = [file];
  while (level.length) {
    const next = [];
    for (const f of level) for (const d of importsOf(f)) if (!depth.has(d)) (depth.set(d, depth.get(f) + 1), next.push(d));
    level = next;
  }
  reach.set(file, depth);
  return depth;
}
const NEAR = Number((argv.find((a) => a.startsWith('--near=')) ?? '--near=2').slice(7));
const wide = argv.includes('--wide');

const tests = readdirSync(path.join(ROOT, 'tests')).filter((f) => f.endsWith('.test.js')).map((f) => 'tests/' + f);
const picked = [];
const farOnly = [];
for (const t of tests) {
  const r = reaches(t);
  let text = '';
  try {
    text = readFileSync(path.join(ROOT, t), 'utf8');
  } catch {
    // (unreadable)
  }
  // (close: imported within NEAR steps, or the test names the file, its folder (src/render/<x>/) or is it; a test
  // can also reach a file by running it or reading it)
  const named = (c) => {
    const parts = c.split('/');
    const folder = parts.length > 3 && parts[1] === 'render' ? parts[2] : null;
    // (the file's own name, whole: "anim.js" isn't "mochi-anim.js")
    const own = new RegExp(`(^|[/'"\`\\s])${path.basename(c).replace(/[.]/g, '\\.')}`).test(text);
    return own ||(folder && new RegExp(`['"/]${folder}['"/]|\\b${folder}\\s*:`).test(text));
  };
  const near = changed.filter((c) => c === t || (r.has(c) && r.get(c) <= NEAR) || named(c));
  const far = changed.filter((c) => !near.includes(c) && r.has(c));
  if (near.length) picked.push({ t, why: near });
  else if (far.length) farOnly.push(t);
}

const lines = [`Tests that matter for ${changed.length} changed file(s): ${picked.length} close${wide ? ' + ' + farOnly.length + ' that only load it' : ''} (of ${tests.length})`];
for (const p of picked.slice(0, 40)) lines.push(`  ${p.t}  (${p.why.slice(0, 2).join(', ')}${p.why.length > 2 ? ', +' + (p.why.length - 2) : ''})`);
if (picked.length > 40) lines.push(`  (+${picked.length - 40} more)`);
if (!wide && farOnly.length) lines.push(`  (${farOnly.length} more only load it through the game: --wide runs them too)`);
if (wide) for (const t of farOnly) picked.push({ t, why: [] });
let failed = 0;
if (run && picked.length) {
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...picked.map((p) => p.t)], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 << 20 });
  const n = (k) => Number((new RegExp('^# ' + k + ' (\\d+)', 'm').exec(r.stdout ?? '') ?? [])[1] ?? 0);
  failed = n('fail');
  lines.push(`Ran them: ${n('pass')} passed, ${failed} failed`);
  for (const m of [...(r.stdout ?? '').matchAll(/^not ok \d+ - (.+)$/gm)].slice(0, 8)) lines.push(`  failed: ${m[1].slice(0, 150)}`);
}
const text = lines.join('\n') + '\n';
console.log(text);
if (run) {
  mkdirSync(path.join(OUT, 'studio', 'summaries'), { recursive: true });
  writeFileSync(path.join(OUT, 'studio', 'summaries', 'latest.txt'), text);
  process.exit(failed ? 1 : 0);
}
