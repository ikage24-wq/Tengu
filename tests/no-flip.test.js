// Nothing small and alive is mirrored from one frame to the next, and no grass snaps from one side to the other (the
// player, 2026-12-16, of the crab on Dawnlight Beach: "some animated props need to be polished, I've seen some just
// flip"). Turns go through a front view and leans go through upright: render/turning.js.
// This scans the painted maps' drawing for the ways it was done wrong.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { drawTurn, leanOff } from '../src/render/turning.js';

const ROOT = new URL('../src/render/', import.meta.url);
const WRONG = [
  [/Math\.sign\([^()]*-\s*(?:you|map\.\w+You)\.x\)/, 'leans by the sign of where you are: use leanOff'],
  [/>= ?you\.x \? 1 : -1/, 'leans by which side of it you are: use leanOff'],
  [/\w+\(ctx,[^;]*(?:[<>]=? ?[\w.]+ \? -?1 : -?1), (?:v, )?time/, 'faces one way or the other with nothing between: use drawTurn'],
];
// waiting: Sky Garden's goldfish (2026-12-16: its remake on branch map/sky replaces that drawing; take it off then)
const KNOWN = new Set(['bottlegarden/index.js']);

test('no small animal or tuft on a painted map flips in one frame', () => {
  const bad = [];
  for (const d of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!d.isDirectory() || !fs.existsSync(new URL(`${d.name}/layout.js`, ROOT))) continue;
    for (const f of fs.readdirSync(new URL(`${d.name}/`, ROOT))) {
      if (!f.endsWith('.js')) continue;
      fs.readFileSync(new URL(`${d.name}/${f}`, ROOT), 'utf8').split('\n').forEach((line, i) => {
        for (const [re, why] of WRONG) if (re.test(line) && !KNOWN.has(`${d.name}/${f}`)) bad.push(`${path.posix.join(d.name, f)}:${i + 1} ${why}`);
      });
    }
  }
  assert.deepEqual(bad, []);
});

test('a turn passes through the front view, and a lean through upright', () => {
  const seen = [];
  const ctx = { save() {}, restore() {}, translate() {}, scale() {} };
  for (let t = -1; t <= 1.0001; t += 0.1) drawTurn(ctx, t, () => seen.push('side'), () => seen.push('front'));
  assert.equal(seen[0], 'side');
  assert.equal(seen.at(-1), 'side');
  assert.ok(seen.filter((s) => s === 'front').length >= 5);
  let last = leanOff(100, 70);
  for (let x = 70; x <= 130; x += 1) {
    const v = leanOff(100, x);
    assert.ok(Math.abs(v - last) < 0.2, 'a tuft snapped over');
    last = v;
  }
});
