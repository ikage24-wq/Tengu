// What ships, and the web version as an app (2026-12-13): the installer leaves out only the effect pictures nothing
// draws (tools/builder.config.cjs, tools/ship.mjs); the web version's list (webapp-files.js) has every file the game
// can read, for this version; the helper (sw.js) and its starter (src/core/webapp.js) keep to their rules. The whole
// thing played through hidden: npx electron tools/webapp-check.cjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { FX_GROUPS } from '../src/render/fx-groups.js';
import { VERSION } from '../src/version.js';
import { ROOT, installerFiles, reachedCode, webFiles, check, readList, writeList, folderSource, commitSource } from '../tools/ship.mjs';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { tools } from '../tools/studio/find.mjs';

const require = createRequire(import.meta.url);
const builder = require('../tools/builder.config.cjs');
const { versionBefore, asVersion, typeOf } = require('../tools/webapp-check.cjs');
const loaded = new Set(Object.values(FX_GROUPS).flat());
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

test('the installer leaves out exactly the effect pictures nothing draws, and nothing else', () => {
  const all = readdirSync(path.join(ROOT, 'assets/fx')).filter((f) => f.endsWith('.png'));
  const unused = builder.unusedFx();
  assert.equal(unused.length, all.length - [...loaded].filter((n) => all.includes(`${n}.png`)).length);
  for (const f of unused) assert.ok(!loaded.has(f.slice(0, -4)), `${f} is drawn`);
  const { build } = JSON.parse(read('package.json'));
  const config = builder.settings();
  assert.deepEqual(config.files.slice(0, build.files.length), build.files, "package.json's settings come first, unchanged");
  assert.ok(config.files.slice(build.files.length).every((p) => /^!assets\/fx\/cel[a-z0-9]+\.png$/.test(p)));
  assert.ok(Object.keys(config).every((k) => k in build), 'no settings of its own');
  const pkg = JSON.parse(read('package.json')).scripts;
  for (const s of ['dist', 'release']) assert.match(pkg[s], /--config tools\/builder\.config\.cjs/, `npm run ${s} uses it`);
});

test("electron-builder's own matcher packs every file the game draws and none it doesn't", () => {
  const files = new Set(installerFiles());
  for (const n of loaded) assert.ok(files.has(`assets/fx/${n}.png`), `${n} ships`);
  for (const f of builder.unusedFx()) assert.ok(!files.has(`assets/fx/${f}`), `${f} is left out`);
  for (const f of ['index.html', 'package.json', 'electron/main.cjs', 'electron/icon.png', 'src/main.js', 'assets/fonts/fonts.css']) assert.ok(files.has(f), `${f} ships`);
  // (the home-screen settings are the web version's alone: the desktop game never asks for them, start-check --root)
  for (const f of reachedCode()) if (f !== 'manifest.webmanifest') assert.ok(files.has(f), `${f}, which the game reads, ships`);
});

test("the web version's list is for this version and has every file the game can read", () => {
  assert.deepEqual(check(), []);
  const list = readList(read('webapp-files.js'));
  assert.equal(list.version, VERSION);
  assert.ok(list.files.length > 1000);
  // (what the tool makes now: the saved list is the last release's)
  const files = new Set(webFiles());
  // the modules loaded later, the workers, the fonts, the icons, the sounds
  for (const f of ['index.html', 'manifest.webmanifest', 'src/core/webapp.js', 'src/render/sprite-worker.js', 'src/audio/worker.js', 'src/render/fawnelle/art.js', 'src/render/dryad/art.js', 'assets/fonts/nunito-normal-500-800-latin.woff2', 'assets/icons/icon-512.png', 'assets/icons/icon-maskable-512.png', 'assets/audio/sfx.mp3']) assert.ok(files.has(f), `${f} is kept`);
  for (const f of readdirSync(path.join(ROOT, 'src/data/maps'))) assert.ok(files.has(`src/data/maps/${f}`), `map ${f} is kept`);
  for (const f of readdirSync(path.join(ROOT, 'assets/audio/amb'))) if (f.endsWith('.mp3')) assert.ok(files.has(`assets/audio/amb/${f}`), `${f} is kept`);
  for (const n of loaded) assert.ok(files.has(`assets/fx/${n}.png`));
  for (const f of builder.unusedFx()) assert.ok(!files.has(`assets/fx/${f}`));
  assert.ok(!files.has('sw.js') && !files.has('webapp-files.js'), 'the helper and its list are the browser\'s, not the copy\'s');
  // (Not checked: that it names every file of today. A new code file makes it out of date until the next release, when
  // `npm version` writes it again; between releases the helper fetches and keeps any file the list lacks.)
});

test('the manifest names icons that are there, and the page links it all', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.start_url, './');
  assert.equal(m.scope, './');
  assert.ok(m.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));
  for (const i of m.icons) assert.ok(existsSync(path.join(ROOT, i.src)), `${i.src} is there`);
  const html = read('index.html');
  assert.match(html, /<link rel="manifest" href="manifest.webmanifest"/);
  assert.match(html, /<script src="src\/core\/webapp.js" type="module">/);
});

test('the helper keeps one copy per version and never starts in the desktop app or on localhost', () => {
  const sw = read('sw.js');
  assert.match(sw, /importScripts\('webapp-files\.js'\)/);
  assert.match(sw, /const CACHE = `tengu-\$\{LIST\.version\}`/);
  assert.match(sw, /cache: 'no-cache'/, 'every file checked with the server, never a stale short-term copy');
  assert.match(sw, /if \(res\.status === 404\) continue;/, 'a listed file the site no longer has never fails the copy');
  assert.match(sw, /const res = await fetch\(req\);/, 'a file not on the list comes from the internet');
  // (a new version never takes over a game being played: only the next start asks it to)
  assert.equal(sw.match(/skipWaiting\(\)/g).length, 1);
  assert.match(sw, /if \(e\.data === 'tengu-switch'\) self\.skipWaiting\(\);/);
  assert.doesNotMatch(sw, /localStorage|indexedDB/, 'the saves are never touched');
  const page = read('src/core/webapp.js');
  assert.match(page, /\['localhost', '127\.0\.0\.1', '\[::1\]'\]/);
  assert.match(page, /location\.protocol === 'https:'/);
  assert.match(page, /navigator\.storage\.persist\(\)/);
});

test("the web app check's own pieces", () => {
  assert.equal(versionBefore('0.1.11'), '0.1.10');
  assert.equal(versionBefore('1.0.0'), '1.0.0-before');
  assert.equal(asVersion('/src/version.js', "export const VERSION = '0.1.11';", '0.1.10'), "export const VERSION = '0.1.10';");
  assert.equal(asVersion('/webapp-files.js', 'x = {\n "version": "0.1.11",', '0.1.10'), 'x = {\n "version": "0.1.10",');
  assert.equal(asVersion('/src/main.js', 'x', '0'), null);
  assert.equal(typeOf('/sw.js'), 'text/javascript');
  assert.equal(typeOf('/manifest.webmanifest'), 'application/manifest+json');
});

test('the finder lists the new tools', () => {
  const all = tools(ROOT);
  for (const f of ['ship.mjs', 'webapp-check.cjs', 'webapp-icons.mjs']) {
    const t = all.find((x) => x.run.includes(f));
    assert.ok(t && t.what.length > 40, `${f} is found and says what it is`);
  }
});

// A stand-in game: a page, two code files, the version, a font sheet, the effect list and one drawn and one unused picture.
function standIn(version = '1.2.3') {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'tengu-ship-test-'));
  const put = (f, text) => { mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); writeFileSync(path.join(dir, f), text); };
  put('index.html', '<link href="assets/fonts/fonts.css" rel="stylesheet" /><script src="src/main.js" type="module"></script>');
  put('src/main.js', "import { VERSION } from './version.js';\n");
  put('src/version.js', `export const VERSION = '${version}';\n`);
  put('assets/fonts/fonts.css', "@font-face { src: url('a.woff2'); }");
  put('assets/fonts/a.woff2', 'x');
  put('src/render/fx-groups.js', "export const FX_GROUPS = { core: ['celdrawn'] };\n");
  put('assets/fx/celdrawn.png', 'x');
  put('assets/fx/celunused.png', 'x');
  return { dir, put };
}

test('the stored list is checked whole between releases, and exactly at a release', async () => {
  const { dir, put } = standIn();
  try {
    assert.match(check({ root: dir })[0], /missing/);
    const list = writeList(folderSource(dir));
    assert.deepEqual(list.files, ['assets/fonts/a.woff2', 'assets/fonts/fonts.css', 'assets/fx/celdrawn.png', 'index.html', 'src/main.js', 'src/version.js']);
    assert.deepEqual(check({ root: dir, exact: true }), []);
    // a new game file: fine between releases, refused at a release
    put('src/more.js', '');
    put('src/main.js', "import { VERSION } from './version.js';\nimport './more.js';\n");
    assert.deepEqual(check({ root: dir }), []);
    assert.match(check({ root: dir, exact: true })[0], /lacks 1 file the game reads now \(src\/more\.js\)/);
    // a new version without a new list: refused both ways
    put('src/version.js', "export const VERSION = '1.2.4';\n");
    assert.match(check({ root: dir })[0], /is for version 1\.2\.3, the game is 1\.2\.4/);
    // the build refuses, saying why and what to do
    await assert.rejects(builder.releaseCheck(dir), /Not building: the web version's list of files[\s\S]*npm version patch/);
    writeList(folderSource(dir));
    await builder.releaseCheck(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the list can be made from a commit's files, leaving out files not committed (other sessions' new ones)", () => {
  const { dir, put } = standIn();
  try {
    const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir });
    git('init', '-q');
    git('add', '-A');
    git('commit', '-q', '-m', 'stand-in');
    put('src/main.js', "import { VERSION } from './version.js';\nimport './theirs.js';\nimport './mine.js';\n");
    put('src/theirs.js', '');
    put('src/mine.js', '');
    assert.ok(webFiles(folderSource(dir)).includes('src/theirs.js'));
    const committed = webFiles(commitSource(dir, 'HEAD', []));
    assert.ok(!committed.includes('src/theirs.js') && !committed.includes('src/mine.js'), 'the commit\'s own main.js names neither');
    const mine = webFiles(commitSource(dir, 'HEAD', ['src/main.js', 'src/mine.js']));
    assert.ok(mine.includes('src/mine.js') && !mine.includes('src/theirs.js'), 'the files named come from the folder; the rest only if committed');
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
  }
});
