// Tengu Studio's smoke run (tools/studio/runner.cjs smoke; docs/studio.md, "The audit"): the studio in its hidden
// window, every tool opened and every button in it pressed once, on a dry server so nothing is saved. No press may
// end in an error, and the game's own data must be exactly as it was. (2026-12-13: the Playtests tool had crashed on
// its first line since the day it was made; pressing "Forget the before" during a film crashed Before & after.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAVE_ROOTS } from '../tools/studio/server.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

// Every file the studio could save over, with its size and when it was last written.
function saved() {
  const out = new Map();
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else {
        const s = statSync(p);
        out.set(path.relative(ROOT, p).replace(/\\/g, '/'), `${s.size} ${s.mtimeMs}`);
      }
    }
  };
  for (const r of new Set([...SAVE_ROOTS, 'src/data/library', 'src/data/backdrops'])) if (existsSync(path.join(ROOT, r))) walk(path.join(ROOT, r));
  return out;
}

test('every studio tool opens and every button in it can be pressed: no error, nothing saved (hidden window)', { timeout: 540_000 }, async () => {
  const electron = createRequire(import.meta.url)('electron');
  assert.equal(typeof electron, 'string', 'Electron is missing: npm install');
  const out = mkdtempSync(path.join(os.tmpdir(), 'tengu-smoke-out-'));
  const before = saved();
  try {
    const code = await new Promise((resolve, reject) => {
      // (--secs: the run's own time box, set long, since the test suite runs many files at once)
      const kid = spawn(electron, ['tools/studio/runner.cjs', 'smoke', '--out', out, '--secs', '420'], { cwd: ROOT, stdio: 'ignore', windowsHide: true });
      kid.on('error', reject);
      kid.on('exit', resolve);
    });
    const file = path.join(out, 'studio', 'summaries', 'last-smoke.json');
    assert.ok(existsSync(file), `the smoke run wrote no result (it ended with ${code})`);
    const { result } = JSON.parse(readFileSync(file, 'utf8'));
    const said = Object.entries(result.byTool).map(([tool, list]) => `\n  ${tool}:\n    ${list.join('\n    ')}`).join('');
    assert.equal(result.errors, 0, `pressing the studio's buttons ended in ${result.errors} error(s):${said}`);
    assert.equal(code, 0);
    // (every tool with a panel, and the studio's own two bars)
    const registry = readFileSync(path.join(ROOT, 'tools/studio/plugins/index.js'), 'utf8');
    const listed = [...registry.matchAll(/from '\.\/([\w-]+)\.js'/g)].length;
    assert.ok(result.tools >= listed - 4, `${result.tools} of about ${listed} tools were reached`);
    assert.ok(result.pressed['(the workshop bar)'] > 5 && result.pressed['(the easy studio)'] > 5, "the studio's own bars were pressed");
    assert.ok(result.presses >= 250, `only ${result.presses} buttons were pressed`);
    for (const id of ['playtests', 'compare', 'screens', 'check', 'fightmaker', 'room', 'library', 'anim']) assert.ok(result.pressed[id] > 0, `${id} was pressed`);
    // (the dry server turned the saves away, and the game's data is as it was)
    assert.ok(result.wouldHaveSaved > 0, 'the presses did try to save');
    // (a try-out studio says so where the Saved sign is, so nobody believes a room built in one was kept)
    assert.equal(result.sign, 'Try-out: nothing is saved');
    const after = saved();
    const changed = [...new Set([...before.keys(), ...after.keys()])].filter((f) => before.get(f) !== after.get(f));
    assert.deepEqual(changed, [], 'the smoke run changed files in the game');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
