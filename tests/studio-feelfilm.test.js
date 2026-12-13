// The Feel film (tools/studio/feelfilm.mjs, its takes tools/studio/feeltakes.js, its page tools/feelfilm.html): every
// take names a real map, real monsters, a script the page knows and real feel switches, and a before film turns off
// exactly the take's switches while the after film turns them on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { TAKES, PLAYS } from '../tools/studio/feeltakes.js';
import { plan } from '../tools/studio/feelfilm.mjs';
import { MAPS } from '../src/data/maps.js';
import { MOBS } from '../src/data/mobs.js';
import { TRY } from '../src/core/tryouts.js';
import { JOBS } from '../src/data/jobs.js';

const page = readFileSync(new URL('../tools/feelfilm.html', import.meta.url), 'utf8');

test('every take is a real moment: its map, its monsters, its script, its switches', () => {
  for (const [k, T] of Object.entries(TAKES)) {
    assert.ok(MAPS[T.map], `${k}: map ${T.map}`);
    for (const [id] of T.mobs ?? []) assert.ok(MOBS[id], `${k}: monster ${id}`);
    assert.ok(PLAYS.includes(T.play), `${k}: script ${T.play}`);
    assert.match(page, new RegExp(`async ${T.play}\\(\\)`), `${k}: the page plays ${T.play}`);
    for (const s of T.switches ?? []) assert.ok(s in TRY, `${k}: switch ${s}`);
    for (const [map, portal] of T.exits ?? []) assert.ok(MAPS[map]?.portals.some((p) => p.id === portal), `${k}: exit ${map}.${portal}`);
    if (T.job) assert.ok(JOBS[T.job], `${k}: job ${T.job} (a job's id, such as moonmoth for the Thief)`);
    assert.ok(T.what, `${k}: says what it shows`);
  }
});

test("a compare films the take's switches off, then on; other switches as asked in both", () => {
  const [before, after] = plan('face', ['--compare', '--on=bigSteps']);
  assert.match(before.query, /off=faceActs/);
  assert.match(before.query, /on=bigSteps/);
  assert.match(before.query, /label=BEFORE/);
  assert.match(after.query, /on=bigSteps,faceActs/);
  assert.doesNotMatch(after.query, /off=/);
  assert.throws(() => plan('fight', ['--compare']), /no feel switch/);
  assert.throws(() => plan('nosuch', []), /no take/);
  assert.match(plan('grass', ['--perf'])[0].query, /perf=1/);
});

test('joining films asks for takes that were filmed, and says which are missing', () => {
  const out = mkdtempSync(path.join(os.tmpdir(), 'tengu-feel-'));
  const r = spawnSync(process.execPath, ['tools/studio/feelfilm.mjs', '--join=x.mp4', 'face', 'grass'], { cwd: new URL('..', import.meta.url), env: { ...process.env, TENGU_OUT: out }, encoding: 'utf8' });
  rmSync(out, { recursive: true, force: true });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Not filmed yet: face, grass/);
});

test('stacking two films wants two that exist', () => {
  const out = mkdtempSync(path.join(os.tmpdir(), 'tengu-feel-'));
  const go = (...a) => spawnSync(process.execPath, ['tools/studio/feelfilm.mjs', '--stack=x.mp4', ...a], { cwd: new URL('..', import.meta.url), env: { ...process.env, TENGU_OUT: out }, encoding: 'utf8' });
  const one = go('a.mp4');
  const none = go('a.mp4', 'b.mp4');
  rmSync(out, { recursive: true, force: true });
  assert.equal(one.status, 2);
  assert.match(one.stderr, /No such film|Two films/);
  assert.equal(none.status, 2);
  assert.match(none.stderr, /No such film: .*a\.mp4, .*b\.mp4/);
});
