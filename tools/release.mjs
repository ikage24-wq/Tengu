// The release routine (engine upgrade 25, 2026-12-13): a new desktop version every so often, the same way each time.
// It does everything up to the publish in a separate clean copy of the game (a git worktree with its own packages),
// checks it, and writes the release notes; the publish itself (commit the version, tag, push, `npm run release`) is
// printed for the player to run, never done here. The game folder is never changed: other sessions work in it.
//   node tools/release.mjs                     where things stand: the last release, how long ago, what's new since
//   node tools/release.mjs --dry-run [--in <copy>] [--bump patch|minor] [--save <keys.json>] [--skip-tests]
//                                              the whole routine in a copy, up to the publish:
//     1. the copy is a clean checkout of the last commit (--in: one you made, with `npm ci` done; otherwise a new
//        worktree is made in the temp folder, `npm ci` is run there, and it is kept for you to look at)
//     2. the full test suite passes there
//     3. the next version is written into the copy (package.json, src/version.js, the web list: tools/ship.mjs)
//     4. the shipping list is exact for that version (tools/ship.mjs --check --exact)
//     5. the installer is built there, never published (electron-builder --publish never)
//     6. the packed game starts, hidden, with nothing missing and no errors (tools/start-check.cjs --root)
//     7. (with --save) a real save loads, saves, backs up and exports in the packed game (tools/studio/savecarry.cjs)
//     8. the release notes, in plain words, from what was committed since the last release
//   Everything it found goes in <outbox>/release/<version>/ (notes.md, result.json).
// Every Electron it starts is hidden (the tools it runs say so in their own files); it shows nothing on the screen.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

// 0.1.11 + patch = 0.1.12; + minor = 0.2.0. (Never a 1.0: the game is in alpha, the rule book.)
export function nextVersion(version, bump = 'patch') {
  const [maj, min, pat] = version.split('.').map(Number);
  if ([maj, min, pat].some((n) => !Number.isInteger(n))) throw new Error(`not a version: ${version}`);
  if (bump === 'minor') return `${maj}.${min + 1}.0`;
  if (bump === 'patch') return `${maj}.${min}.${pat + 1}`;
  throw new Error(`bump is patch or minor, not ${bump}`);
}

// Commits that are about making the game, not about the game a player gets: kept out of the notes.
const BEHIND_THE_SCENES = /^(rule book|studio|tests?|docs?|tidy|merge|revert|version \d|finish board|companions test|walks:|knockdown:|bases:|speed check|tengu studio|the easy studio|more studio)/i;

// The release notes from commit subjects ("Sky Garden: the Marimo moves in"): grouped by what comes before the colon,
// in the order first met, behind-the-scenes work left out. Plain words, as the commits are already written.
export function notesFrom(subjects, version, date) {
  const groups = new Map();
  for (const s of subjects) {
    const subject = s.trim();
    if (!subject || BEHIND_THE_SCENES.test(subject)) continue;
    const m = /^([^:]{2,40}):\s*(.+)$/.exec(subject);
    const [head, body] = m ? [m[1].trim(), m[2].trim()] : ['Also', subject];
    if (!groups.has(head)) groups.set(head, []);
    const line = body.charAt(0).toUpperCase() + body.slice(1);
    if (!groups.get(head).includes(line)) groups.get(head).push(line);
  }
  const out = [`# Tengu ${version}${date ? ` (${date})` : ''}`, ''];
  // (the named areas first, the rest after)
  for (const [head, lines] of [...groups].sort(([a], [b]) => (a === 'Also') - (b === 'Also'))) {
    out.push(`## ${head}`);
    for (const l of lines) out.push(`- ${l}`);
    out.push('');
  }
  if (groups.size === 0) out.push('Small fixes.', '');
  return out.join('\n');
}

// The publish, for the player to run (never run here). Each line is one command, in order.
export function publishSteps(version) {
  return [
    `npm version ${version} --no-git-tag-version`,
    `git add package.json package-lock.json src/version.js webapp-files.js && git commit -m "Version ${version}"`,
    `git tag v${version}`,
    'git push && git push --tags',
    'npm run release   (needs GH_TOKEN, a GitHub token allowed to make releases)',
  ];
}

const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));

// The last release: the tag of the committed package.json's version (v0.1.11), or else the commit that set that
// version. (Read from the last commit, not the folder: a dry run writes the next version into its copy.)
export function lastRelease(root = ROOT) {
  const { version } = JSON.parse(git(root, 'show', 'HEAD:package.json'));
  let ref = null;
  try {
    ref = git(root, 'rev-list', '-n', '1', `v${version}`);
  } catch {
    ref = git(root, 'log', '-1', '--format=%H', `-SVERSION = '${version}'`, '--', 'src/version.js') || null;
  }
  if (!ref) return { version, ref: null, date: null, commits: [] };
  const date = git(root, 'log', '-1', '--format=%cI', ref);
  const commits = git(root, 'log', '--format=%s', `${ref}..HEAD`).split('\n').filter(Boolean);
  return { version, ref, date, commits };
}

// The outbox beside the game folder itself, also when this runs from a copy (a worktree shares the game's git folder).
function outbox() {
  if (process.env.TENGU_OUT) return process.env.TENGU_OUT;
  let game = ROOT;
  try {
    game = path.dirname(path.resolve(ROOT, git(ROOT, 'rev-parse', '--git-common-dir')));
  } catch {
    // (not a git checkout: the folder it runs from)
  }
  const tv = path.resolve(game, '..', 'tv');
  return existsSync(tv) ? tv : path.join(game, 'out');
}

const say = (s) => console.log(`[release] ${s}`);

// Run a step in the copy; its output goes to a log beside the result. Returns { ok, code, ms, log }.
function step(copy, logDir, name, cmd, args, env = {}) {
  const t = Date.now();
  const r = spawnSync(cmd, args, { cwd: copy, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28, env: { ...process.env, ...env }, shell: process.platform === 'win32' && /\.cmd$/.test(cmd) });
  const log = path.join(logDir, `${name}.log`);
  writeFileSync(log, `${cmd} ${args.join(' ')}\n\n${r.stdout ?? ''}\n${r.stderr ?? ''}\n${r.error ? String(r.error) : ''}`);
  const ok = r.status === 0;
  say(`${ok ? 'ok  ' : 'FAIL'} ${name} (${Math.round((Date.now() - t) / 1000)} s)${ok ? '' : `: see ${log}`}`);
  return { ok, code: r.status, ms: Date.now() - t, log, out: r.stdout ?? '' };
}

function status() {
  const last = lastRelease();
  const days = last.date ? Math.floor((Date.now() - Date.parse(last.date)) / 86400000) : null;
  say(`last release ${last.version}${last.date ? `, ${last.date.slice(0, 10)} (${days} days ago)` : ''}; ${last.commits.length} commits since`);
  say(`the next would be ${nextVersion(last.version)}; try it with: node tools/release.mjs --dry-run`);
  const notes = notesFrom(last.commits, nextVersion(last.version));
  console.log(notes.split('\n').slice(0, 30).join('\n'));
}

function dryRun(opts) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  let copy = opts.in ? path.resolve(opts.in) : null;
  if (!copy) {
    copy = mkdtempSync(path.join(tmpdir(), 'tengu-release-'));
    say(`making a clean copy of the last commit in ${copy}`);
    git(ROOT, 'worktree', 'add', '--detach', copy, 'HEAD');
    const ci = spawnSync(npm, ['ci', '--no-audit', '--no-fund'], { cwd: copy, encoding: 'utf8', windowsHide: true, shell: true });
    if (ci.status !== 0) throw new Error(`npm ci failed in the copy: ${ci.stderr}`);
  }
  // (never the game folder itself, where other sessions work: only a separate worktree, whose git folder is its own)
  const gitDir = path.resolve(copy, git(copy, 'rev-parse', '--git-dir'));
  const common = path.resolve(copy, git(copy, 'rev-parse', '--git-common-dir'));
  if (gitDir === common) throw new Error('the routine never runs in the game folder itself: give --in a separate copy (a git worktree)');
  const last = lastRelease(copy);
  const version = nextVersion(last.version, opts.bump);
  const dir = path.join(outbox(), 'release', version);
  mkdirSync(dir, { recursive: true });
  say(`${last.version} -> ${version}, ${last.commits.length} commits since the last release; results in ${dir}`);
  const result = { at: new Date().toISOString(), from: last.version, version, copy, head: git(copy, 'rev-parse', '--short', 'HEAD'), commits: last.commits.length, steps: {} };
  const electron = path.join(copy, 'node_modules', 'electron', 'dist', process.platform === 'win32' ? 'electron.exe' : 'electron');
  result.electron = readJson(path.join(copy, 'node_modules', 'electron', 'package.json')).version;
  result.builder = readJson(path.join(copy, 'node_modules', 'electron-builder', 'package.json')).version;
  const changed = git(copy, 'status', '--porcelain');
  result.copyClean = changed === '';
  if (!result.copyClean) say(`note: the copy has changes not committed (${changed.split('\n').length} files): this run checks those too`);

  const go = (name, cmd, args, env) => (result.steps[name] = step(copy, dir, name, cmd, args, env)).ok;
  let ok = true;
  if (!opts.skipTests) ok = go('tests', process.execPath, ['--test', ...git(copy, 'ls-files', '--others', '--cached', '--exclude-standard', 'tests').split('\n').filter((f) => /^tests\/[^/]+\.test\.js$/.test(f))]) && ok;
  // (the version, written into the copy only)
  const pkgFile = path.join(copy, 'package.json');
  const pkg = readJson(pkgFile);
  pkg.version = version;
  writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');
  ok = go('version', process.execPath, ['tools/sync-version.mjs']) && ok;
  const ship = existsSync(path.join(copy, 'tools', 'ship.mjs'));
  if (ship) {
    ok = go('web-list', process.execPath, ['tools/ship.mjs', '--write']) && ok;
    ok = go('ship-check', process.execPath, ['tools/ship.mjs', '--check', '--exact']) && ok;
  } else say('no tools/ship.mjs in this copy: the shipping list checks are skipped');
  const config = existsSync(path.join(copy, 'tools', 'builder.config.cjs')) ? ['--config', 'tools/builder.config.cjs'] : [];
  ok = go('installer', process.execPath, [path.join(copy, 'node_modules', 'electron-builder', 'cli.js'), '--win', '--publish', 'never', ...config]) && ok;
  const exe = path.join(copy, 'dist', `Tengu-Setup-${version}.exe`);
  result.installer = existsSync(exe) ? { file: exe, mb: +(statSync(exe).size / 1e6).toFixed(1), blockmap: existsSync(`${exe}.blockmap`), latestYml: existsSync(path.join(copy, 'dist', 'latest.yml')) } : null;
  if (result.installer && !result.installer.latestYml) say('note: no latest.yml beside the installer: the app’s updater needs it on the release');
  // (the packed game, from the files the installer packs)
  const packed = path.join(copy, 'dist', 'packed-check');
  if (ship) {
    ok = go('packed-copy', process.execPath, ['tools/ship.mjs', '--copy', packed]) && ok;
    ok = go('packed-start', electron, ['tools/start-check.cjs', '--root', packed, '--only', 'pc', '--runs', '1', '--out', path.join(dir, 'start-check.json')]) && ok;
  }
  if (opts.save) {
    const prof = path.join(copy, 'dist', 'save-check');
    ok = go('save-write', electron, ['tools/studio/savecarry.cjs', 'write', `--profile=${prof}`, `--save=${path.resolve(opts.save)}`]) && ok;
    ok = go('save-read', electron, ['tools/studio/savecarry.cjs', 'read', `--profile=${prof}`, `--out=${path.join(dir, 'save-check.json')}`]) && ok;
  }
  const notes = notesFrom(last.commits, version, new Date().toISOString().slice(0, 10));
  writeFileSync(path.join(dir, 'notes.md'), notes);
  result.ok = ok;
  result.publish = publishSteps(version);
  for (const s of Object.values(result.steps)) delete s.out;
  writeFileSync(path.join(dir, 'result.json'), JSON.stringify(result, null, 2));
  say(ok ? `READY: ${version} built and checked (nothing published)` : `NOT READY: a step failed (above)`);
  if (result.installer) say(`installer ${result.installer.file}, ${result.installer.mb} MB`);
  say(`notes ${path.join(dir, 'notes.md')}`);
  say('to publish, the player runs these in the game folder, in order (never done by this routine):');
  for (const s of result.publish) say(`  ${s}`);
  return ok;
}

function parse(argv) {
  const o = { dryRun: false, in: null, bump: 'patch', save: null, skipTests: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') o.dryRun = true;
    else if (a === '--skip-tests') o.skipTests = true;
    else if (a === '--in') o.in = argv[++i];
    else if (a === '--bump') o.bump = argv[++i];
    else if (a === '--save') o.save = argv[++i];
    else if (a === '--publish' || a === '--push') throw new Error('this routine never publishes or pushes: the player runs the printed steps');
  }
  return o;
}
export { parse };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const o = parse(process.argv.slice(2));
  if (!o.dryRun) status();
  else process.exitCode = dryRun(o) ? 0 : 1;
}
