// Tengu Studio's server (dev only, on this machine only: it listens on 127.0.0.1). It serves the game's folder
// fresh every time, with no caching, so an edited module is never stale in the studio (the old stage pages ran
// on a plain Python server and kept showing old code). And it lets the studio save:
//   POST /api/save?path=<file>   an edit, into the game's own data, only under SAVE_ROOTS (never code)
//   POST /api/remove?path=<file> one of those saved files, gone (a layout put back to the map's own)
//   POST /api/out?name=<file>    a picture, clip or report, into the outbox (the player's tv folder)
//   GET  /api/ls?dir=<folder>    a folder's files, for the asset browser
//   GET  /api/outls?dir=<folder> an outbox folder's files (saved playtests)
//   GET  /api/ping               who's serving what
//   GET  /api/finish[?fresh=1]   the finish board (finish.mjs): the last one read, or read now by a child process
//   GET  /api/health             the last health check (health.mjs), and whether one is running
//   POST /api/health/run[?quick=1] starts one, hidden (never on a dry server)
//   GET  /out/<file>             what's in the outbox (the studio previews what it saved)
//   POST /api/library/save?path=   the Library tool (docs/library.md): a kept draft into a built theme's own folder
//   POST /api/library/remove?path= (props/, backgrounds/, fx/ and its index), a background set added to the game
//                                  (src/data/backdrops); never a theme's generators or the shared theme list (libPath)
// Start it from the launch config "studio", or: node tools/studio/server.mjs --port 8790 --out C:/Users/admin/tv
// (docs/studio.md has the whole studio: its parts, its plugins and how to add one.)

import http from 'node:http';
import { execFile, spawn } from 'node:child_process';
import { readFile, writeFile, mkdir, readdir, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { finishFilm, isMade } from './filmkit.mjs';

export const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
// Where an edit may be saved (the studio's own data; code is only ever changed by hand).
export const SAVE_ROOTS = ['src/data/rooms', 'src/data/layouts', 'src/data/pieces', 'src/data/moves', 'src/data/fx', 'src/data/scenes', 'src/data/fights', 'src/data/edits', 'src/data/studio', 'docs/studio'];
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.cjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

// A path inside `base`, or null if it tries to leave it.
export function inside(base, rel) {
  const p = path.resolve(base, '.' + path.sep + String(rel ?? '').replace(/^[/\\]+/, ''));
  return p === base || p.startsWith(base + path.sep) ? p : null;
}
// May the studio save to this game path? (a file under one of SAVE_ROOTS, with a sensible name)
export function savable(rel) {
  const clean = String(rel ?? '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!/^[\w./-]+$/.test(clean) || clean.includes('..')) return null;
  if (!SAVE_ROOTS.some((r) => clean.startsWith(r + '/'))) return null;
  if (!/\.(js|json|md)$/.test(clean)) return null;
  return inside(ROOT, clean);
}
// May the Library tool write this path? A built theme's items and its index (src/data/library/<theme>/index.js,
// props/<id>.js, backgrounds/<id>.js, fx/<id>.js: data the game never loads), or a background set added to the
// game (src/data/backdrops/<id>.js and its index). Never a theme's gen.js (code), never the shared theme list
// (src/data/library/index.js), never a theme folder that isn't there yet. -> { file, theme } or null
export function libPath(rel) {
  const clean = String(rel ?? '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (clean.includes('..')) return null;
  const m = /^src\/data\/library\/(_?[a-z][a-z0-9_]*)\/(index\.js|(props|backgrounds|fx)\/[A-Za-z_$][\w$]*\.js)$/.exec(clean);
  if (m) {
    const file = inside(ROOT, clean);
    return file ? { file, theme: m[1], index: m[2] === 'index.js' } : null;
  }
  if (/^src\/data\/backdrops\/[A-Za-z_$][\w$]*\.js$/.test(clean)) {
    const file = inside(ROOT, clean);
    return file ? { file, theme: null, index: clean.endsWith('/index.js') } : null;
  }
  return null;
}
// A file name for the outbox: a plain name, in up to two plain folders (studio/hollow4/close-01.jpg).
export function outName(name) {
  const clean = String(name ?? '').replace(/\\/g, '/');
  // (three folders deep: studio/<map>/selfcheck/<tile>)
  return /^([\w-]+\/){0,3}[\w.() -]+\.(png|jpg|jpeg|webp|mp4|webm|json|txt|md|html)$/i.test(clean) && !clean.includes('..') ? clean : null;
}

// The game's source files (src/), read once and kept while they don't change, for /api/find.
const SRC = new Map(); // file -> { t, text }
async function walk(dir, out = []) {
  for (const d of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const f = path.join(dir, d.name);
    if (d.isDirectory()) await walk(f, out);
    else if (/\.(js|mjs)$/.test(d.name)) out.push(f);
  }
  return out;
}
export async function findFiles(q, max = 14) {
  const files = await walk(path.join(ROOT, 'src'));
  const quoted = new RegExp(`['"\`]${q}['"\`]|\\b${q}\\s*:`);
  const hits = [];
  for (const f of files) {
    const st = await stat(f).catch(() => null);
    if (!st) continue;
    let e = SRC.get(f);
    if (!e || e.t !== st.mtimeMs) SRC.set(f, (e = { t: st.mtimeMs, text: await readFile(f, 'utf8').catch(() => '') }));
    const rel = path.relative(ROOT, f).replace(/\\/g, '/');
    // (its own folder first: src/render/<q>/...)
    const own = rel.split('/').includes(q);
    const m = quoted.exec(e.text);
    if (own || m) hits.push({ file: rel, own, line: m ? e.text.slice(0, m.index).split('\n').length : 1 });
  }
  hits.sort((a, b) => Number(b.own) - Number(a.own) || Number(b.file.startsWith('src/render')) - Number(a.file.startsWith('src/render')));
  return hits.slice(0, max);
}

// A file as it was at a commit (null if it wasn't there); kept, since a commit's files never change.
const GIT = new Map();
export function gitShow(ref, rel) {
  const key = ref + ':' + rel;
  if (!GIT.has(key))
    GIT.set(
      key,
      new Promise((resolve) => {
        execFile('git', ['show', `${ref}:${rel}`], { cwd: ROOT, encoding: 'buffer', maxBuffer: 64 << 20 }, (err, out) => resolve(err ? null : out));
      }),
    );
  return GIT.get(key);
}

const body = (req) =>
  new Promise((res, rej) => {
    const parts = [];
    req.on('data', (d) => parts.push(d));
    req.on('end', () => res(Buffer.concat(parts)));
    req.on('error', rej);
  });
const send = (res, code, data, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Document-Policy': 'js-profiling', 'Access-Control-Allow-Origin': '*' });
  res.end(typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data));
};

// dry: the studio as a try-out. Every save into the game's own data (rooms, pieces, moves, the Library's items,
// removals too) is answered "saved" and written nowhere; `server.dry` lists what would have been. The outbox is
// written as ever (hand it a throwaway folder). For the smoke run (runner.cjs smoke: every button of every tool
// pressed) and for trying a tool without fear: node tools/studio/server.mjs --dry. (2026-12-13)
export function createStudioServer({ out, dry = false }) {
  const OUT = path.resolve(out);
  const dryLog = [];
  // (the request is read to its end either way, so the page's fetch completes)
  const dryRun = async (req, res, what, file) => {
    const data = req.method === 'POST' ? await body(req) : Buffer.alloc(0);
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    dryLog.push({ what, path: rel, bytes: data.length });
    return send(res, 200, { ok: true, dry: true, path: rel, bytes: data.length, removed: false });
  };
  // The finish board, read by a child process each time (this server lives for days: its own copy of the game's
  // data would go stale). One reading at a time; the child also leaves board.json in the outbox.
  let boardRun = null;
  const readBoard = () =>
    (boardRun ??= new Promise((resolve) => {
      execFile(process.execPath, ['tools/studio/finish.mjs', '--json'], { cwd: ROOT, env: { ...process.env, TENGU_OUT: OUT }, maxBuffer: 64 << 20, windowsHide: true }, (err, stdout) => {
        boardRun = null;
        try {
          resolve(JSON.stringify(JSON.parse(stdout)));
        } catch {
          resolve({ ok: false, why: String(err?.message ?? 'the finish board gave no answer') });
        }
      });
    }));
  // The health check started from the studio (tools/studio/health.mjs): one at a time.
  let healthKid = null;
  // (films being finished: a frame sheet and phone copy made beside each saved clip; `settle()` waits for them)
  const films = new Set();
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const p = decodeURIComponent(url.pathname);
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Headers': '*' });
        return res.end();
      }
      if (p === '/api/ping') return send(res, 200, { ok: true, root: ROOT, out: OUT, saveRoots: SAVE_ROOTS, dry });
      if (p === '/api/save' && req.method === 'POST') {
        const file = savable(url.searchParams.get('path'));
        if (!file) return send(res, 403, { ok: false, why: 'the studio only saves its own data (' + SAVE_ROOTS.join(', ') + ')' });
        if (dry) return dryRun(req, res, 'save', file);
        const data = await body(req);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, data);
        return send(res, 200, { ok: true, path: path.relative(ROOT, file).replace(/\\/g, '/'), bytes: data.length });
      }
      if (p === '/api/remove' && req.method === 'POST') {
        const file = savable(url.searchParams.get('path'));
        if (!file) return send(res, 403, { ok: false, why: 'the studio only removes its own data (' + SAVE_ROOTS.join(', ') + ')' });
        if (dry) return dryRun(req, res, 'remove', file);
        const had = await stat(file).catch(() => null);
        if (had) await unlink(file);
        return send(res, 200, { ok: true, path: path.relative(ROOT, file).replace(/\\/g, '/'), removed: Boolean(had) });
      }
      if ((p === '/api/library/save' || p === '/api/library/remove') && req.method === 'POST') {
        const lp = libPath(url.searchParams.get('path'));
        if (!lp) return send(res, 403, { ok: false, why: "the Library tool only writes a theme's items and index, and backgrounds added to the game (src/data/backdrops)" });
        // (a theme's folder must be there already: the tool fills built themes, it never starts one)
        if (lp.theme && !(await stat(path.join(ROOT, 'src/data/library', lp.theme, 'index.js')).catch(() => null))) return send(res, 403, { ok: false, why: `there's no built theme ${lp.theme}` });
        if (p === '/api/library/remove') {
          if (lp.index && lp.theme) return send(res, 403, { ok: false, why: "a theme's index is never removed" });
          if (dry) return dryRun(req, res, 'library remove', lp.file);
          const had = await stat(lp.file).catch(() => null);
          if (had) await unlink(lp.file);
          return send(res, 200, { ok: true, path: path.relative(ROOT, lp.file).replace(/\\/g, '/'), removed: Boolean(had) });
        }
        if (dry) return dryRun(req, res, 'library save', lp.file);
        const data = await body(req);
        await mkdir(path.dirname(lp.file), { recursive: true });
        await writeFile(lp.file, data);
        return send(res, 200, { ok: true, path: path.relative(ROOT, lp.file).replace(/\\/g, '/'), bytes: data.length });
      }
      if (p === '/api/out' && req.method === 'POST') {
        const name = outName(url.searchParams.get('name'));
        if (!name) return send(res, 400, { ok: false, why: 'a plain file name ending in a picture, clip or report type' });
        const data = await body(req);
        const file = inside(OUT, name);
        if (!file) return send(res, 400, { ok: false });
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, data);
        if (/\.mp4$/i.test(name) && !isMade(name)) {
          const job = finishFilm(file).catch(() => null).finally(() => films.delete(job));
          films.add(job);
        }
        return send(res, 200, { ok: true, name, bytes: data.length });
      }
      if (p.startsWith('/git/')) {
        // The game as it was at a commit: /git/<ref>/<path> is that file from git (`git show <ref>:<path>`), so a
        // module imported from there pulls the rest of that old version with it (the "old vs new" pictures).
        const m = /^\/git\/([\w.~^-]{1,60})\/(.+)$/.exec(p);
        const relp = m && m[2].replace(/\\/g, '/');
        if (!m || relp.includes('..') || !/^[\w./-]+$/.test(relp)) return send(res, 400, 'a commit and a game path', 'text/plain');
        const data = await gitShow(m[1], relp);
        if (!data) return send(res, 404, `not in ${m[1]}: ${relp}`, 'text/plain');
        return send(res, 200, data, TYPES[path.extname(relp).toLowerCase()] ?? 'application/octet-stream');
      }
      if (p === '/api/finish') {
        const kept = url.searchParams.get('fresh') ? null : await readFile(path.join(OUT, 'studio', 'finish', 'board.json'), 'utf8').catch(() => null);
        return send(res, 200, kept ?? (await readBoard()));
      }
      if (p === '/api/health') {
        const last = await readFile(path.join(OUT, 'studio', 'health', 'latest.json'), 'utf8').then(JSON.parse).catch(() => null);
        return send(res, 200, { ok: true, running: Boolean(healthKid), since: healthKid?.since ?? null, quick: healthKid?.quick ?? null, last });
      }
      if (p === '/api/health/run' && req.method === 'POST') {
        await body(req);
        if (dry) return send(res, 200, { ok: false, why: 'A try-out studio starts no checks.' });
        if (healthKid) return send(res, 200, { ok: true, running: true, already: true, since: healthKid.since });
        const quick = Boolean(url.searchParams.get('quick'));
        const kid = spawn(process.execPath, ['tools/studio/health.mjs', ...(quick ? ['--quick'] : [])], { cwd: ROOT, env: { ...process.env, TENGU_OUT: OUT }, stdio: 'ignore', windowsHide: true });
        healthKid = { kid, since: new Date().toISOString(), quick };
        const over = () => (healthKid?.kid === kid ? (healthKid = null) : null);
        kid.on('exit', over);
        kid.on('error', over);
        return send(res, 200, { ok: true, running: true, since: healthKid.since });
      }
      if (p === '/api/find') {
        // Which game files name this thing ('id' or "id" in quotes, or a folder of that name): what draws it.
        const q = String(url.searchParams.get('q') ?? '');
        if (!/^[\w-]{2,60}$/.test(q)) return send(res, 400, { ok: false, why: 'a plain id' });
        return send(res, 200, { ok: true, q, files: await findFiles(q) });
      }
      if (p === '/api/ls') {
        const dir = inside(ROOT, url.searchParams.get('dir') ?? '');
        if (!dir) return send(res, 403, { ok: false });
        const names = await readdir(dir, { withFileTypes: true });
        return send(res, 200, { ok: true, files: names.filter((d) => !d.name.startsWith('.')).map((d) => ({ name: d.name, dir: d.isDirectory() })) });
      }
      if (p === '/api/outls') {
        const dir = inside(OUT, url.searchParams.get('dir') ?? '');
        if (!dir) return send(res, 403, { ok: false });
        const names = await readdir(dir, { withFileTypes: true }).catch(() => []);
        return send(res, 200, { ok: true, files: names.filter((d) => !d.name.startsWith('.')).map((d) => ({ name: d.name, dir: d.isDirectory() })) });
      }
      if (p.startsWith('/out/')) {
        const name = outName(p.slice(5));
        const file = name && inside(OUT, name);
        if (!file) return send(res, 404, 'not found', 'text/plain');
        const data = await readFile(file);
        return send(res, 200, data, TYPES[path.extname(name).toLowerCase()] ?? 'application/octet-stream');
      }
      if (p === '/' || p === '/studio' || p === '/studio/') {
        res.writeHead(302, { Location: '/tools/studio/' });
        return res.end();
      }
      let file = inside(ROOT, p);
      if (!file) return send(res, 403, 'no', 'text/plain');
      let st = await stat(file).catch(() => null);
      if (st?.isDirectory()) {
        file = path.join(file, 'index.html');
        st = await stat(file).catch(() => null);
      }
      if (!st) return send(res, 404, 'not found: ' + p, 'text/plain');
      return send(res, 200, await readFile(file), TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
    } catch (e) {
      return send(res, 500, { ok: false, why: String(e?.message ?? e) });
    }
  });
  server.settle = () => Promise.all([...films]);
  server.dry = dryLog;
  return server;
}

// Run directly: node tools/studio/server.mjs --port 8790 --out <outbox folder> [--dry]
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (k, d) => {
    const i = process.argv.indexOf('--' + k);
    return i > 0 ? process.argv[i + 1] : d;
  };
  const port = Number(arg('port', 8790));
  const out = arg('out', path.join(ROOT, 'out'));
  const dry = process.argv.includes('--dry');
  createStudioServer({ out, dry }).listen(port, '127.0.0.1', () => {
    console.log(`Tengu Studio on http://localhost:${port}/tools/studio/  (game: ${ROOT}, outbox: ${path.resolve(out)})${dry ? '  DRY: nothing is saved into the game' : ''}`);
  });
}
