// Every source module parses, including the browser-only ones (HUD, windows, screens) that the
// other suites never import, so a broken edit there is caught before it ships.
//
// KEEP IT FAST (2026-12-13): this used to start one `node --check` per file, one after another. With 5,113 files
// that took 4.5 minutes and set the length of the whole suite (318 s). Now ONE helper program reads every file and
// parses each as a module (the same parser, nothing run, nothing imported): a few seconds. Never go back to a
// program per file, and never narrow the folder to make it quicker: every file under src/ is checked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const CHECKER = `
import vm from 'node:vm';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const files = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? files(p) : n.endsWith('.js') ? [p] : [];
});
const all = files(process.argv[1]);
const bad = [];
for (const f of all) {
  try {
    new vm.SourceTextModule(readFileSync(f, 'utf8'), { identifier: f });
  } catch (e) {
    const at = /:(\\d+)\\s*$/m.exec(String(e.stack).split('\\n')[0]);
    bad.push(f + (at ? ':' + at[1] : '') + ': ' + e.name + ': ' + e.message);
  }
}
console.log(JSON.stringify({ count: all.length, bad }));
`;

export function checkFolder(dir) {
  const out = execFileSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', '--input-type=module', '-e', CHECKER, dir], {
    stdio: 'pipe',
    maxBuffer: 64 * 1024 * 1024,
  });
  return JSON.parse(String(out).trim().split(/\r?\n/).pop());
}

test('every source file parses', () => {
  const { count, bad } = checkFolder('src');
  // (a guard on the check itself: if the helper ever stops finding the files, an empty list must not read as a pass)
  assert.ok(count > 1000, `only ${count} source files were looked at: the check is not seeing src/`);
  assert.deepEqual(bad, []);
});
