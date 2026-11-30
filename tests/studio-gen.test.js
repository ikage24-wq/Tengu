// Tengu Studio's generators (docs/studio.md, "Generators"): the shared kit (tools/studio/core/gen.js) gives the
// same result for the same seed, keeps the best options, spreads things apart, and grows shapes; the room dresser
// (tools/studio/core/dress.js) builds frames that hold together (a knee brace always under a beam, anything hung
// always from a beam), never puts two wall pieces on top of each other, keeps off the room's own floor art, and
// in rooms whose own walls are drawn over the back layer puts nothing where it can't be seen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rngOf, pickW, search, anneal, spread, noise1, grow, turtle } from '../tools/studio/core/gen.js';
import { dressRoom, dressScore } from '../tools/studio/core/dress.js';
import { itemBounds } from '../src/render/roomsheet.js';

test('the same seed gives the same numbers, and different seeds different ones', () => {
  const a = rngOf(7);
  const b = rngOf(7);
  const c = rngOf(8);
  const xs = Array.from({ length: 20 }, () => a());
  assert.deepEqual(xs, Array.from({ length: 20 }, () => b()));
  assert.notDeepEqual(xs, Array.from({ length: 20 }, () => c()));
  for (const x of xs) assert.ok(x >= 0 && x < 1);
  const r = rngOf(3);
  for (let i = 0; i < 200; i++) {
    const n = r.int(2, 5);
    assert.ok(Number.isInteger(n) && n >= 2 && n <= 5);
  }
  assert.equal(pickW(rngOf(1), ['a', 'b'], [0, 1]), 'b');
});

test('search keeps the best options, best first', () => {
  const best = search(30, (s) => s, (o) => -Math.abs(o - 12), { keep: 3 });
  assert.equal(best.length, 3);
  assert.equal(best[0].o, 12);
  assert.ok(best[0].score >= best[1].score && best[1].score >= best[2].score);
  // (a draft that fails is skipped, not fatal)
  assert.equal(search(5, (s) => (s === 2 ? null : s), (o) => o, { keep: 9 }).length, 4);
  const polished = anneal(0, (x, r) => x + r.int(-3, 3), (x) => -Math.abs(x - 40), { steps: 600 });
  assert.ok(Math.abs(polished.o - 40) <= 3);
});

test('spread keeps its gap, and noise and growth stay in bounds', () => {
  const xs = spread(rngOf(5), { x0: 0, x1: 1000, gap: 90 });
  assert.ok(xs.length >= 5);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] >= 90);
  const pts = spread(rngOf(5), { x0: 0, x1: 400, y0: 0, y1: 300, gap: 60 });
  for (const [x, y] of pts) for (const [u, v] of pts) if (x !== u || y !== v) assert.ok(Math.hypot(x - u, y - v) >= 60);
  const f = noise1(4, 100);
  for (let x = 0; x < 2000; x += 7) {
    assert.ok(Math.abs(f(x)) <= 1);
    assert.ok(Math.abs(f(x + 1) - f(x)) < 0.1);
  }
  const s = grow('F', { F: 'F[+F]F[-F]' }, 3, 2);
  assert.equal(s, grow('F', { F: 'F[+F]F[-F]' }, 3, 2));
  const segs = turtle(s, { step: 6 });
  assert.equal(segs.length, [...s].filter((ch) => ch === 'F').length);
});

// A plain room: a 900 wide hall with its floor at 300 and nothing of its own on the walls.
const HALL = { id: 'test_hall', width: 900, groundY: 300, portals: [{ x: 60 }, { x: 840 }] };
const FLOOR = [{ x0: 0, x1: 900, y: 300 }];
const overlap = ([a, b, c, d], [e, f, g, h]) => a < g && c > e && b < h && d > f;
const WALL_STORIES = new Set(['note', 'picture', 'tally', 'keys', 'peg', 'shelf', 'sign', 'lavender', 'mobile']);

test('the dresser builds frames that hold together, with nothing on top of anything else', () => {
  let framed = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const sh = dressRoom(HALL, FLOOR, seed, { full: 0.7 });
    assert.deepEqual(sh, dressRoom(HALL, FLOOR, seed, { full: 0.7 }), 'the same seed, the same room');
    const all = ['back', 'mid', 'front'].flatMap((L) => sh.layers[L]);
    const beams = all.filter((it) => it.piece === 'beam');
    if (beams.length) framed++;
    const under = (x) => beams.some((b) => Math.abs(b.x - x) <= (b.p?.w ?? 400) / 2);
    for (const it of all) {
      if (it.piece === 'brace') {
        const reach = 11 + (it.p?.len ?? 70) * 0.71;
        assert.ok(under(it.flip ? it.x - reach + 11 : it.x + reach - 11), `seed ${seed}: a knee brace with no beam above it`);
      }
      if (['sign', 'lavender', 'mobile'].includes(it.piece)) assert.ok(under(it.x), `seed ${seed}: ${it.piece} hung where there's no beam`);
    }
    const stories = all.filter((it) => WALL_STORIES.has(it.piece) && !['candle', 'clay_pot', 'logbooks'].includes(it.piece));
    for (let i = 0; i < stories.length; i++) {
      for (let j = i + 1; j < stories.length; j++) {
        const A = stories[i];
        const B = stories[j];
        assert.ok(!overlap(itemBounds(A), itemBounds(B)), `seed ${seed}: ${A.id} on top of ${B.id}`);
      }
    }
    // (no two hung signs say the same thing)
    const words = all.filter((it) => it.p?.text).map((it) => it.p.text);
    assert.equal(new Set(words).size, words.length, `seed ${seed}: the same words twice`);
    assert.ok(Number.isFinite(dressScore(HALL, sh, { surfaces: FLOOR })));
  }
  assert.ok(framed >= 20, 'a plain hall gets its timber frame most times');
});

test('the dresser keeps off the floor art and out of a layer that would be hidden', () => {
  // the whole floor already has something on it: no rug, ever
  const busyFloor = Array.from({ length: 23 }, (_, i) => ({ x: i * 40, y: 300 }));
  for (let seed = 1; seed <= 20; seed++) {
    const sh = dressRoom(HALL, FLOOR, seed, { full: 1, busyFloor });
    assert.ok(!sh.layers.mid.some((it) => it.piece === 'rug'), `seed ${seed}: a rug over the room's own floor art`);
  }
  // the room's own walls drawn over the back layer: nothing goes there, and no wall-foot shadow is painted over it
  for (let seed = 1; seed <= 20; seed++) {
    const sh = dressRoom(HALL, FLOOR, seed, { full: 0.7, wallLayer: 'mid' });
    assert.equal(sh.layers.back.length, 0, `seed ${seed}: pieces in a hidden layer`);
    assert.ok(!sh.layers.mid.some((it) => it.piece === 'ao'));
  }
  // walls with almost no plain spots (the checker's bare cells): almost nothing is added, and no light changed
  const bare = [{ x: 400, y: 120 }];
  for (let seed = 1; seed <= 10; seed++) {
    const sh = dressRoom(HALL, FLOOR, seed, { full: 0.7, bare });
    assert.ok(!sh.layers.back.some((it) => ['post', 'beam', 'brace'].includes(it.piece)), `seed ${seed}: a frame over busy walls`);
    assert.equal(sh.lights.length, 0, `seed ${seed}: the room's own light changed`);
  }
});
