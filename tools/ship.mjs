// What ships (2026-12-13): the files the desktop installer packs and the files the web version keeps for playing with
// no internet, with their sizes. The installer's list is worked out by electron-builder's own file matcher from its
// settings (tools/builder.config.cjs: package.json's, minus the effect pictures nothing draws), so it is what a real
// build packs, without building anything. The web list is everything the game can read: the code reached from
// index.html (imports, workers, the few loaded later), the fonts, the sounds, the effect pictures it draws and the
// home-screen icons; it is written to webapp-files.js with the version (src/version.js), and the web app's helper
// (sw.js) keeps exactly those files, one whole copy per version.
//   node tools/ship.mjs                 both lists' sizes, and what is left out
//   node tools/ship.mjs --write         write webapp-files.js (`npm version` does this, after tools/sync-version.mjs)
//   node tools/ship.mjs --copy <dir>    copy the installer's files to a folder (to run and check the packed game)
//   node tools/ship.mjs --check         fail if webapp-files.js is missing, not for this version, or names a lost file
//   node tools/ship.mjs --check --exact also fail if it is not exactly the list made now (a release: `npm run dist` and
//                                       `npm run release` refuse to build without this, tools/builder.config.cjs)
//   node tools/ship.mjs --write --committed [--with <file> ...]
//                                       write it from what the last commit holds (plus the files named), not the
//                                       folder: other sessions' files not yet committed stay out
// The stored list is a release's: between releases it is allowed to be behind the folder (a new game file is not in
// it until the next `npm version`). On the site, the helper then still plays from the last release's whole copy, and
// any file not in it comes from the internet and is kept; a file on the list that is gone is left out of the copy.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
export const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
export const WEB_LIST = 'webapp-files.js';
const HEAD = "// The web version's files for this version, which its helper (sw.js) keeps for playing offline. Written by\n// node tools/ship.mjs --write (`npm version` runs it); never edit by hand.\nself.TENGU_WEBAPP = ";
export const readList = (text) => JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
const rel = (f) => path.relative(ROOT, f).replace(/\\/g, '/');

// Where the web list's files are read from: a folder (the game's, or a stand-in), or what a commit holds (plus some
// files named from the folder, such as new ones about to be committed). Paths are the game's own, like src/main.js.
export function folderSource(root = ROOT) {
  const at = (f) => path.join(root, f);
  return {
    root,
    isFile: (f) => existsSync(at(f)) && statSync(at(f)).isFile(),
    read: (f) => readFileSync(at(f), 'utf8'),
    size: (f) => statSync(at(f)).size,
    list: (dir) => (existsSync(at(dir)) ? walk(at(dir)).map((p) => path.relative(root, p).replace(/\\/g, '/')) : []),
  };
}
export function commitSource(root = ROOT, ref = 'HEAD', withFiles = []) {
  const git = (...a) => execFileSync('git', a, { cwd: root, maxBuffer: 1 << 28 });
  const sizes = new Map();
  for (const line of git('ls-tree', '-r', '-l', ref).toString().split('\n')) {
    const m = /^\S+ blob \S+\s+(\d+)\t(.+)$/.exec(line);
    if (m) sizes.set(m[2], Number(m[1]));
  }
  const own = new Set(withFiles.map((f) => f.replace(/\\/g, '/')));
  for (const f of own) if (existsSync(path.join(root, f))) sizes.set(f, statSync(path.join(root, f)).size);
  return {
    root,
    isFile: (f) => sizes.has(f),
    read: (f) => (own.has(f) ? readFileSync(path.join(root, f), 'utf8') : git('show', `${ref}:${f}`).toString('utf8')),
    size: (f) => sizes.get(f),
    list: (dir) => [...sizes.keys()].filter((f) => f.startsWith(`${dir}/`)),
  };
}

function walk(dir, out = [], keep = () => true) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (!keep(p, e.isDirectory())) continue;
    if (e.isDirectory()) walk(p, out, keep);
    else out.push(p);
  }
  return out;
}

// The installer's files, by electron-builder's own matcher and its settings.
export function installerFiles() {
  const { FileMatcher } = require('app-builder-lib/out/fileMatcher');
  const config = require('./builder.config.cjs').settings();
  const filter = new FileMatcher(ROOT, 'app', (s) => s, config.files).createFilter();
  const top = ['index.html', 'src', 'assets', 'electron', 'package.json'].map((f) => path.join(ROOT, f));
  const out = [];
  for (const t of top) {
    if (!existsSync(t)) continue;
    const st = statSync(t);
    if (!st.isDirectory()) { if (filter(t, st)) out.push(t); continue; }
    walk(t, out, (p, isDir) => filter(p, statSync(p)) || isDir);
  }
  return out.filter((f) => filter(f, statSync(f))).map(rel).sort();
}

// The code the game can reach from index.html: its scripts and style sheets, every import, every worker, the
// modules loaded later by name, and the font files the style sheet names.
export function reachedCode(src = folderSource()) {
  const seen = new Set();
  const queue = ['index.html'];
  const add = (from, ref) => {
    if (/^(https?:|data:|blob:|#)/.test(ref)) return;
    const f = path.posix.normalize(path.posix.join(path.posix.dirname(from), ref.split(/[?#]/)[0]));
    if (f.startsWith('..') || seen.has(f) || !src.isFile(f)) return;
    queue.push(f);
  };
  while (queue.length) {
    const f = queue.shift();
    if (seen.has(f)) continue;
    seen.add(f);
    const text = src.read(f);
    if (f.endsWith('.html')) for (const [, r] of text.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)) add(f, r);
    else if (f.endsWith('.css')) for (const [, r] of text.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) add(f, r);
    else if (f.endsWith('.js')) {
      for (const re of [/\b(?:import|export)\s[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g, /\bimport\s*['"]([^'"]+)['"]/g, /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g, /new URL\(\s*['"]([^'"]+)['"]\s*,\s*import\.meta\.url\s*\)/g]) {
        for (const [, r] of text.matchAll(re)) if (/^\.{1,2}\//.test(r)) add(f, r);
      }
    }
  }
  return [...seen];
}

// Everything the web version keeps for playing offline.
export function webFiles(src = folderSource()) {
  // (the effect pictures nothing draws: those the generated list src/render/fx-groups.js doesn't name)
  const drawn = src.isFile('src/render/fx-groups.js') ? new Set([...src.read('src/render/fx-groups.js').matchAll(/'(cel[a-z0-9]+)'/g)].map((m) => `assets/fx/${m[1]}.png`)) : new Set();
  const unused = (f) => /^assets\/fx\/[^/]+\.png$/.test(f) && !drawn.has(f);
  // (notes and licences beside the sounds and fonts are for people, not the game)
  const assets = src.list('assets').filter((f) => !unused(f) && !/\.(md|txt)$/i.test(f));
  const extra = ['manifest.webmanifest'].filter((f) => src.isFile(f));
  return [...new Set([...reachedCode(src), ...assets, ...extra])].sort();
}

const size = (files) => files.reduce((a, f) => a + statSync(path.join(ROOT, f)).size, 0);
const mb = (b) => `${(b / 1e6).toFixed(1)} MB`;
// (the version always from the folder: at a release, `npm version` has just written it there)
const version = (root = ROOT) => /VERSION = '([^']+)'/.exec(readFileSync(path.join(root, 'src/version.js'), 'utf8'))[1];

export function webList(src = folderSource()) {
  const files = webFiles(src);
  return { version: version(src.root), bytes: files.reduce((a, f) => a + src.size(f), 0), files };
}

export function writeList(src = folderSource()) {
  const list = webList(src);
  writeFileSync(path.join(src.root, WEB_LIST), `${HEAD}${JSON.stringify(list, null, 1)};\n`);
  return list;
}

// `exact`: also that it is exactly the list made now (a release); otherwise only that it is whole and this version's.
export function check({ root = ROOT, exact = false } = {}) {
  const problems = [];
  const file = path.join(root, WEB_LIST);
  if (!existsSync(file)) return [`${WEB_LIST} is missing: run node tools/ship.mjs --write`];
  const list = readList(readFileSync(file, 'utf8'));
  if (list.version !== version(root)) problems.push(`${WEB_LIST} is for version ${list.version}, the game is ${version(root)}: run node tools/ship.mjs --write`);
  for (const f of list.files) if (!existsSync(path.join(root, f))) problems.push(`${WEB_LIST} names ${f}, which is gone: run node tools/ship.mjs --write`);
  if (exact) {
    const now = webFiles(folderSource(root));
    const had = new Set(list.files);
    const lacks = now.filter((f) => !had.has(f));
    if (lacks.length) problems.push(`${WEB_LIST} lacks ${lacks.length} file${lacks.length > 1 ? 's' : ''} the game reads now (${lacks.slice(0, 3).join(', ')}${lacks.length > 3 ? ', ...' : ''}): run node tools/ship.mjs --write`);
  }
  for (const f of ['index.html', 'src/main.js', 'src/version.js', 'assets/fonts/fonts.css']) if (!list.files.includes(f)) problems.push(`${WEB_LIST} leaves out ${f}`);
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--check')) {
    const p = check({ exact: args.includes('--exact') });
    for (const l of p) console.log(l);
    process.exit(p.length ? 1 : 0);
  }
  if (args.includes('--write')) {
    const withFiles = args.flatMap((a, i) => (args[i - 1] === '--with' ? [a] : []));
    const list = writeList(args.includes('--committed') ? commitSource(ROOT, 'HEAD', withFiles) : folderSource());
    console.log(`${WEB_LIST}: version ${list.version}, ${list.files.length} files, ${mb(list.bytes)}${args.includes('--committed') ? ' (the last commit\'s files, and the ones named)' : ''}`);
    process.exit(0);
  }
  const copyTo = args.includes('--copy') ? path.resolve(args[args.indexOf('--copy') + 1]) : null;
  const inst = installerFiles();
  if (copyTo) {
    for (const f of inst) {
      mkdirSync(path.dirname(path.join(copyTo, f)), { recursive: true });
      copyFileSync(path.join(ROOT, f), path.join(copyTo, f));
    }
    console.log(`copied the installer's ${inst.length} files to ${copyTo}`);
    process.exit(0);
  }
  const { unusedFx } = require('./builder.config.cjs');
  const left = unusedFx();
  const all = ['index.html', 'package.json', ...['src', 'assets', 'electron'].flatMap((d) => walk(path.join(ROOT, d)).map(rel))];
  const allFiles = all.filter((f) => existsSync(path.join(ROOT, f)));
  const byTop = (files) => Object.entries(files.reduce((a, f) => { const k = f.split('/').slice(0, 2).join('/'); a[k] = (a[k] ?? 0) + statSync(path.join(ROOT, f)).size; return a; }, {})).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, b]) => `${k} ${mb(b)}`).join(', ');
  console.log(`Installer: ${inst.length} files, ${mb(size(inst))} before packing (${byTop(inst)})`);
  console.log(`  left out: ${left.length} effect pictures nothing draws, ${mb(size(left.map((f) => `assets/fx/${f}`)))} (they stay in assets/fx/)`);
  console.log(`  without the change it would be ${mb(size(allFiles.filter((f) => !/^electron\/(?!main\.cjs|icon\.png)/.test(f))))}`);
  const web = webList();
  console.log(`Web version, kept for offline play: ${web.files.length} files, ${mb(web.bytes)} (${byTop(web.files)})`);
}
