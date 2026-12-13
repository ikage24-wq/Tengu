// The release routine (tools/release.mjs, engine upgrade 25): the next version, the plain-words notes, and that it
// can never publish or push by itself (the player runs the printed steps).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextVersion, notesFrom, publishSteps, parse, lastRelease } from '../tools/release.mjs';

test('the next version: patch by default, minor on request, never a 1.0 by itself', () => {
  assert.equal(nextVersion('0.1.11'), '0.1.12');
  assert.equal(nextVersion('0.1.11', 'minor'), '0.2.0');
  assert.throws(() => nextVersion('0.1.11', 'major'));
  assert.throws(() => nextVersion('soon'));
});

test('the notes: grouped by area, behind-the-scenes work left out, no repeats', () => {
  const notes = notesFrom([
    'Sky Garden: the Marimo moves in',
    'Rule book: decide and report',
    'Studio: no tool can raise an error box',
    'Sky Garden: the Glass Snail moves in',
    'sky garden repeat',
    'Sky Garden: the Marimo moves in',
    'Version 0.1.11',
    'Gamepad and touch controls',
  ], '0.1.12', '2026-12-13');
  assert.match(notes, /^# Tengu 0\.1\.12 \(2026-12-13\)/);
  assert.match(notes, /## Sky Garden\n- The Marimo moves in\n- The Glass Snail moves in\n/);
  assert.match(notes, /## Also\n- Sky garden repeat\n- Gamepad and touch controls/);
  assert.ok(notes.indexOf('## Also') > notes.indexOf('## Sky Garden'), 'the named areas come first');
  assert.doesNotMatch(notes, /Rule book|error box|Version 0/);
  assert.match(notesFrom(['Rule book: x'], '0.1.12'), /Small fixes\./);
});

test('it never publishes or pushes by itself', () => {
  assert.throws(() => parse(['--dry-run', '--publish']), /never publishes/);
  assert.throws(() => parse(['--push']), /never publishes/);
  const src = readFileSync(new URL('../tools/release.mjs', import.meta.url), 'utf8');
  // (the only places publish and push appear in what it runs are the printed steps)
  const runs = [...src.matchAll(/(?:go|step|spawnSync|git)\([^\n]*\)/g)].map((m) => m[0]).join('\n');
  assert.doesNotMatch(runs, /'push'|--publish', 'always'|'always'|'tag'/);
  assert.match(src, /'--publish', 'never'/);
  const steps = publishSteps('0.1.12');
  assert.deepEqual(steps.slice(2, 4), ['git tag v0.1.12', 'git push && git push --tags']);
  assert.match(steps.at(-1), /^npm run release/);
});

test('the last release is the version in package.json', () => {
  const last = lastRelease();
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(last.version, version);
  assert.ok(last.ref, 'its tag or version commit is found');
  assert.ok(Array.isArray(last.commits));
});
