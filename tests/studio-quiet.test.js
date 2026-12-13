// The studio's quiet guard (tools/studio/core/quiet.cjs): a studio tool whose caller goes away stops by itself, with
// no error box and nothing left running; uncaught errors go to its log; every studio Electron tool loads the guard.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const TOOL = new URL('./support/quiet-tool.cjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

// Start the stand-in tool, wait for its first line, then close its output pipe; resolve with how it ended.
function runAndHangUp(cmd, args, env = {}) {
  return new Promise((resolve, reject) => {
    const dir = mkdtempSync(path.join(tmpdir(), 'tengu-quiet-'));
    const log = path.join(dir, 'tool.log');
    const childEnv = { ...process.env, ...env, QUIET_LOG: log };
    delete childEnv.ELECTRON_RUN_AS_NODE;
    const child = spawn(cmd, args, { env: childEnv, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let first = null;
    let buf = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error('the tool did not stop by itself'));
    }, 30000);
    child.stdout.on('data', (d) => {
      buf += d;
      // (Electron on Windows may start with an empty line: the first line that is the tool's ready message counts)
      const line = buf.split(/\r?\n/).find((l) => l.startsWith('{"ready"') && l.endsWith('}'));
      if (first || !line) return;
      first = JSON.parse(line);
      if (!env.QUIET_THROW) {
        // (the caller goes away: its end of both pipes closes)
        child.stdout.destroy();
        child.stderr.destroy();
      }
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      const text = existsSync(log) ? readFileSync(log, 'utf8') : '';
      setTimeout(() => {
        resolve({ code, first, log: text, stillRunning: alive(child.pid) });
        rmSync(dir, { recursive: true, force: true });
      }, 200);
    });
  });
}

test('a tool whose caller has gone stops by itself (plain Node)', async () => {
  const r = await runAndHangUp(process.execPath, [TOOL]);
  assert.equal(r.first.ready, true);
  assert.equal(r.code, 3);
  assert.match(r.log, /has gone .*stopped/);
  assert.equal(r.stillRunning, false);
});

test('an uncaught error goes to the log and ends the tool', async () => {
  const r = await runAndHangUp(process.execPath, [TOOL], { QUIET_THROW: '1' });
  assert.notEqual(r.code, 0);
  assert.match(r.log, /uncaughtException: Error: a test error/);
});

test('in Electron: no error box, and the tool stops by itself when its pipe closes', async () => {
  const electron = require('electron');
  const r = await runAndHangUp(electron, [TOOL]);
  assert.ok(r.first.electron, 'ran in Electron');
  assert.equal(r.first.replacedErrorBox, true);
  // (the test's own call to the error box was kept off the screen and written to the log instead)
  assert.match(r.log, /error box kept off the screen\) Test: this must never be seen/);
  assert.equal(r.code, 3);
  assert.match(r.log, /has gone .*stopped/);
  assert.equal(r.stillRunning, false);
});

test('every studio Electron tool loads the quiet guard before anything else runs', () => {
  for (const f of ['speedtime', 'pagerun', 'shot', 'runner', 'controls', 'saveproof']) {
    const src = readFileSync(new URL(`../tools/studio/${f}.cjs`, import.meta.url), 'utf8');
    const guard = src.indexOf("require('./core/quiet.cjs')");
    assert.ok(guard > 0, `${f}.cjs loads the quiet guard`);
    assert.ok(guard < src.indexOf('app.whenReady'), `${f}.cjs loads it before the app starts`);
  }
});

test("the engine checks load the quiet guard too (tools/start-check, fx-check, webapp-check, studio/doorcheck)", () => {
  for (const [f, name] of [['../tools/start-check.cjs', 'start-check'], ['../tools/fx-check.cjs', 'fx-check'], ['../tools/webapp-check.cjs', 'webapp-check'], ['../tools/studio/doorcheck.cjs', 'doorcheck']]) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    const guard = src.indexOf(`quiet.cjs')('${name}')`);
    assert.ok(guard > 0, `${f} loads the quiet guard as ${name}`);
    assert.ok(guard < src.indexOf('app.whenReady'), `${f} loads it before the app starts`);
  }
});
