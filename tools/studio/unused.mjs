// What's unused: the pages and scripts in tools/ that nothing names any more, so dead tools can't pile up again.
// Made 2026-12-13 after the studio audit moved 37 old pages and scripts and 49 scratch pages out by hand.
//   node tools/studio/unused.mjs            the list: saved tools nothing names, then scratch (zz-) ones
//   node tools/studio/unused.mjs --json     the same as data
// Report: <outbox>/studio/unused/unused.txt. About 2 seconds. It only lists: nothing is moved or removed. To retire
// one, move it to tv-archive (and `git rm` it if it was saved with the game), as the audit did.
//
// A tool counts as named when its file name ("boss-room.html"), or its name without the ending when that is six
// letters or more ("mobcheck"), stands as a whole word in any other text: the game's code, the tests, the docs, the
// rule book, package.json, the other tools (studio included), the launch configs and the memory notes. A name found
// only inside a longer name ("set-gallery.html" inside "asset-gallery.html") is not a mention; it is shown, to look
// at. The studio's own folder (tools/studio/) is left out: its tools are held by the registry and the smoke run.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const TEXT = /\.(js|mjs|cjs|html|md|json|css|yml|yaml|ps1|bat|sh|txt|py)$/;
const TOOL = /\.(js|mjs|cjs|html|py|ps1|bat|sh)$/;
const WORD = /[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*/g;
const SKIP = new Set(['node_modules', '.audio-cache', '.git']);

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// { read, tools, saved: [{ file, changed, partOf? }], scratch: [...] }
export function unused({ root = ROOT, notes = true } = {}) {
  const rel = (p) => path.relative(root, p).replace(/\\/g, '/');
  const tracked = new Set(execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20, windowsHide: true }).split('\n').filter(Boolean));
  const texts = new Map();
  const add = (file, label) => {
    let t;
    try {
      t = readFileSync(file, 'utf8');
    } catch {
      return;
    }
    const full = new Set(t.match(WORD) ?? []);
    texts.set(label, { full, stems: new Set([...full].map((w) => w.split('.')[0])), raw: t });
  };
  for (const f of tracked) {
    if (f.startsWith('assets/') || f.startsWith('dist/') || f === 'package-lock.json' || !TEXT.test(f)) continue;
    add(path.join(root, f), f);
  }
  const toolFiles = existsSync(path.join(root, 'tools')) ? walk(path.join(root, 'tools')).map(rel) : [];
  for (const f of toolFiles) if (!tracked.has(f) && TEXT.test(f)) add(path.join(root, f), f);
  if (notes) {
    // (the memory notes and the working folder's own rule book and launch configs name tools too)
    const projects = path.join(os.homedir(), '.claude', 'projects');
    if (existsSync(projects)) {
      for (const d of readdirSync(projects)) {
        const mem = path.join(projects, d, 'memory');
        if (existsSync(mem)) for (const f of readdirSync(mem)) if (f.endsWith('.md')) add(path.join(mem, f), `notes/${d}/${f}`);
      }
    }
    const tv = path.resolve(root, '..', 'tv');
    add(path.join(tv, 'CLAUDE.md'), 'tv/CLAUDE.md');
    if (existsSync(path.join(tv, '.claude'))) for (const f of readdirSync(path.join(tv, '.claude'))) if (/\.(json|md|ps1)$/.test(f)) add(path.join(tv, '.claude', f), `tv/.claude/${f}`);
  }
  const cands = toolFiles.filter((f) => !f.startsWith('tools/studio/') && TOOL.test(f)).sort();
  const saved = [];
  const scratch = [];
  for (const f of cands) {
    const base = path.basename(f);
    const stem = base.split('.')[0];
    let named = false;
    let partOf = null;
    for (const [label, t] of texts) {
      if (label === f) continue;
      if (t.full.has(base) || (stem.length >= 6 && t.stems.has(stem))) {
        named = true;
        break;
      }
      if (!partOf && t.raw.includes(base)) partOf = label;
    }
    if (named) continue;
    const row = { file: f, changed: statSync(path.join(root, f)).mtime.toISOString().slice(0, 10), ...(partOf ? { partOf } : {}) };
    (tracked.has(f) ? saved : scratch).push(row);
  }
  return { read: texts.size, tools: cands.length, saved, scratch };
}

export function unusedText(u) {
  const L = [`What's unused in tools/ (node tools/studio/unused.mjs): ${u.tools} pages and scripts looked at, ${u.read} texts read`];
  const list = (title, rows) => {
    L.push('');
    L.push(`${title}: ${rows.length || 'none'}`);
    for (const r of rows) L.push(`  ${r.file}   (last changed ${r.changed})${r.partOf ? `   its name is only part of a longer name in ${r.partOf}` : ''}`);
  };
  list('Saved with the game, named nowhere', u.saved);
  list('Scratch, named nowhere', u.scratch);
  if (u.saved.length + u.scratch.length) L.push('\nNothing was moved. To retire one: move it to tv-archive (git rm it if it was saved with the game).');
  return L.join('\n');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const u = unused();
  const dir = path.join(OUT, 'studio', 'unused');
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'unused.txt'), unusedText(u) + '\n');
  console.log(process.argv.includes('--json') ? JSON.stringify(u, null, 1) : unusedText(u) + `\n\nWritten to ${path.join(dir, 'unused.txt')}`);
}
