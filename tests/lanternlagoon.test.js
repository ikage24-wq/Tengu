// Painted Lantern Lagoon (render/lanternlagoon/, remade from scratch 2026-12-16, docs/remakes/lagoon.md): a town of
// paper fish on water as still as glass. Everything it paints is read from its map (layout.js layoutOf). These hold the
// town together: every ledge painted as what it is, every climb and bounce from a floor to a floor, the way from the jetty
// to the point with no gap in it, the ray and the jellyfish carrying you where they say, every bounce reaching the next
// roof, what the game needs still there, and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { createBody, driftOffset, liftOffset, ropeTop, stepBody, surfacesOf } from '../src/world/physics.js';
import { layoutOf } from '../src/render/lanternlagoon/layout.js';
import { reflect, keep } from '../src/render/lanternlagoon/mirror.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.lagoon;
const L = layoutOf(M);
const ARTS = ['conch', 'netloft', 'angler', 'ray', 'whale', 'rib', 'fluke', 'puffer', 'tray', 'octopus', 'hammock', 'nautilus', 'jelly', 'lampline', 'balcony', 'gallery'];
const still = M.platforms.filter((p) => !p.lift && !p.drift);
const onFloor = (x, y) => Math.abs(L.groundY(x) - y) < 2 || still.some((p) => !p.pts && x >= p.x && x <= p.x + p.w && Math.abs(p.y - y) < 2);

test('every ledge is painted as what it is, and high enough to walk under', () => {
  assert.equal(M.look.painted, 'lanternlagoon');
  for (const p of M.platforms) {
    assert.ok(p.bare && ARTS.includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
    assert.ok(M.underfoot[p.art], `${p.art} has no footstep sound`);
    if (p.lift) continue;
    const xs = p.pts ? p.pts : [[p.x, p.y], [p.x + p.w, p.y]];
    for (const [x, y] of xs) assert.ok(L.groundY(x) - y >= 44, `the ledge at ${x},${y} is too low to walk under`);
  }
});

test('every climb and bounce starts on a floor and ends on one', () => {
  for (const r of M.ropes) {
    assert.ok(ropeTop(M, r), `the climb at ${r.x} hangs from nothing`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`);
  }
  for (const s of M.springs) assert.ok(onFloor(s.x, s.y), `the spring at ${s.x} has no floor under it`);
});

test('the way from the jetty to the point is whole: boards, sand, lacquer, rock, and nothing between', () => {
  const spans = [...L.RUNS, [L.BEACH.x0, L.BEACH.x1], [L.MOON.x0, L.MOON.x1], [L.ROCK.x0, L.ROCK.x1]].sort((a, b) => a[0] - b[0]);
  let x = 0;
  for (const [a, b] of spans) {
    assert.equal(a, x, `a hole in the way at ${x}`);
    x = b;
  }
  assert.equal(x, M.width);
  for (const s of L.SLICES) for (const [x0, y] of s.prof) assert.equal(y, Math.round(L.groundY(s.x + x0) - L.WATER), 'the rock is drawn where you walk');
  for (let k = 0; k <= M.width; k += 10) assert.ok(L.groundY(k) < L.WATER - 8, `the way goes under the water at ${k}`);
});

// Off a bouncy thing, holding right the whole time: where do you come down?
function thrown(art, from) {
  const map = { ...M, clock: 0, springs: M.springs.map((s) => ({ ...s })) };
  const s = map.springs.find((q) => q.art === art);
  const body = createBody(from, s.y - 30);
  let up = false;
  for (let i = 0; i < 240; i++) {
    stepBody(body, map, { right: true }, 1 / 60, { rider: true });
    if (body.vy < -200) up = true;
    if (up && body.onGround) break;
  }
  return [Math.round(body.x), Math.round(body.y)];
}
test('every bounce reaches the next roof: clam to conch, puffer to octopus, hammock to nautilus', () => {
  const to = (art) => M.platforms.filter((p) => p.art === art).map((p) => p.y);
  assert.ok(to('conch').includes(thrown('clam', L.CLAM.x)[1]), `the clam threw you to ${thrown('clam', L.CLAM.x)}`);
  assert.equal(thrown('puffer', L.PUFFTOP.mid - 8)[1], to('octopus')[0], `the puffer threw you to ${thrown('puffer', L.PUFFTOP.mid - 8)}`);
  assert.equal(thrown('hammock', L.HAMMOCK.mid - 16)[1], to('nautilus')[0], `the hammock threw you to ${thrown('hammock', L.HAMMOCK.mid - 16)}`);
});

test('the ray swims from the angler to the whale, the jellyfish rises from the deck to the long bridge, and both keep you', () => {
  const gap = (a, b) => b.x - (a.x + a.w);
  assert.ok(gap(L.BACK, L.RAY) <= 44 && Math.abs(L.RAY.y - L.BACK.y) < 40);
  assert.ok(L.HEAD.x - (L.RAY.x + L.RAY.p.drift.dx + L.RAY.w) <= 44, 'and it comes in close at the whale');
  assert.ok(L.groundY(L.JELLY.mid) - (L.JELLY.y + L.JELLY.p.lift.dy) <= 40, 'you can step in from the deck');
  assert.ok(gap(L.JELLY, L.LAMPLINE) <= 44 && Math.abs(L.JELLY.y - L.LAMPLINE.y) < 30);
  for (const [ride, off] of [[L.RAY, (c) => [driftOffset(L.RAY.p, c), 0]], [L.JELLY, (c) => [0, liftOffset(L.JELLY.p, c)]]]) {
    const move = ride.p.lift ?? ride.p.drift;
    assert.ok(move.period <= 16, 'never a long wait');
    const map = { ...M, clock: 0 };
    const s = surfacesOf(map).find((q) => (q.lift ?? q.drift) === ride.p);
    assert.ok(s, 'it is a floor');
    const body = createBody(ride.mid + off(0)[0], ride.y + off(0)[1]);
    Object.assign(body, { onGround: true, surface: s });
    while (map.clock < move.period / 2) {
      map.clock += 1 / 60;
      stepBody(body, map, {}, 1 / 60, { rider: true });
      assert.ok(body.surface && (body.surface.lift ?? body.surface.drift) === ride.p, `you fell off at ${map.clock.toFixed(2)} s`);
    }
    const [dx, dy] = off(move.period / 2);
    assert.ok(Math.hypot(body.x - ride.mid - dx, body.y - ride.y - dy) < 2, `it left you at ${body.x},${body.y}`);
  }
});

test('what the game needs here survived the remake', () => {
  const by = (id) => M.portals.find((p) => p.id === id);
  assert.equal(by('pier').to, 'harbor');
  assert.ok(Math.abs(by('pier').x - L.STEAMER.x) < 120, 'the Sea Biscuit is tied up where you come ashore');
  for (const k of ['stove', 'gacha']) assert.ok(M[k] != null, `the ${k} is in town`);
  for (const id of ['bobbin', 'brine', 'nori', 'coral', 'kelp', 'lark']) assert.ok(L.PEOPLE[id] != null, `${id} lives here`);
  const door = M.portals.find((p) => /lark/.test(p.to ?? ''));
  assert.ok(door && Math.abs(door.x - L.LARKHOUSE.x) < 4, "Lark's door is Lark's house's");
});

test('nobody stands on a slope, and nothing overlaps, floats or stands in a doorway', () => {
  for (const n of M.npcs) if (n.y == null) assert.ok(Math.abs(L.groundY(n.x - 8) - L.groundY(n.x + 8)) < 1, `${n.id} stands on a slope`);
  assert.deepEqual(crowdingOf(M).map((f) => f.what), []);
});

test('riding and bouncing never lay the town out again', () => {
  const m = { ...M, springs: M.springs.map((s) => ({ ...s })) };
  const a = layoutOf(m);
  m.springs[0].firedAt = 3;
  m.clock = 22;
  assert.equal(layoutOf(m), a);
});

test('the water does without a picture where there is none to look at', () => {
  const ctx = { canvas: null };
  assert.doesNotThrow(() => {
    keep(ctx, M, L.WATER, 1);
    reflect(ctx, M, L.WATER, 1, {});
  });
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/lanternlagoon/', import.meta.url))) {
    const src = fs.readFileSync(new URL(`../src/render/lanternlagoon/${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '').replace(/#[0-9a-f]{6}/gi, '');
    const far = [...src.matchAll(/(?<![\w.#])\d{4,}(?![\w.])/g)].map((m) => m[0]).filter((n) => n !== '1000');
    assert.deepEqual(far, [], `${f} holds a position of its own`);
  }
});
