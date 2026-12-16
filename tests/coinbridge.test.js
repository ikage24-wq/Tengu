// Painted Coinbridge (render/coinbridge/, remade from scratch 2026-12-16, docs/remakes/coinbridge.md): a town along one
// enormous bridge nobody finished. Everything it paints is read from its map (layout.js layoutOf). These hold the town
// together: every ledge painted as what it is, every climb, ride and bounce from a floor to a floor, the arches with no
// gap, the Great Scales' pans always moving opposite ways and carrying you through the street, what the game needs still
// there, and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { createBody, liftOffset, ropeTop, stepBody, surfacesOf } from '../src/world/physics.js';
import { layoutOf } from '../src/render/coinbridge/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.coinbridge;
const L = layoutOf(M);
const floorsAt = (x) => [L.groundY(x), ...M.platforms.filter((p) => !p.lift && x >= p.x && x <= p.x + p.w).map((p) => (p.pts ? null : p.y))];
const onFloor = (x, y) => floorsAt(x).some((f) => f != null && Math.abs(f - y) < 2);
const ARTS = ['gatetop', 'awning', 'shoproof', 'tilltop', 'gallery', 'towertop', 'pan', 'teasign', 'kettlelid', 'bunshelf', 'benchroof', 'plankway', 'guildtop', 'scaffold', 'deck'];

test('every ledge is painted as what it is, and high enough to walk under', () => {
  assert.equal(M.look.painted, 'coinbridge');
  for (const p of M.platforms) {
    assert.ok(p.bare && ARTS.includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
    if (p.art !== 'deck' && !p.lift) assert.ok(L.streetY(p.x + p.w / 2) - p.y >= 44, `the ledge at ${p.x},${p.y} is too low to walk under`);
    assert.ok(M.underfoot[p.art], `${p.art} has no footstep sound`);
  }
});

test('every climb, bounce and ride starts on a floor and ends on a floor', () => {
  for (const r of M.ropes) {
    assert.ok(ropeTop(M, r), `the climb at ${r.x} hangs from nothing`); // (or leans on the floor beside it)
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`);
  }
  for (const s of M.springs) assert.ok(onFloor(s.x, s.y), `the spring at ${s.x} has no floor under it`);
  const z = L.ZIP;
  assert.ok(onFloor(z.x1, z.y1 + z.hang) && onFloor(z.x2, z.y2 + z.hang), 'the long wire runs from a floor to a floor');
});

test('the arches stand side by side from the bank to the end, the two great ones over the landing', () => {
  const spans = [...L.ARCHES.map((a) => [a.x0, a.x1]), [L.DECK.x0, L.DECK.x1]].sort((a, b) => a[0] - b[0]);
  let x = L.BANK;
  for (const [a, b] of spans) {
    assert.ok(Math.abs(a - x) < 0.5, `a hole in the bridge at ${x}`);
    x = b;
  }
  assert.equal(x, L.ENDX);
  assert.ok(L.DECK.floor - L.DECK.y > 200, 'the landing is well under the street');
});

test("the Great Scales: what one pan goes down the other goes up, and they meet level at the street's height", () => {
  const { WEST, EAST } = L;
  const total = WEST.y + EAST.y + WEST.lift.dy;
  for (let t = 0; t <= WEST.lift.period; t += 0.25) assert.ok(Math.abs(WEST.y + liftOffset(WEST.p, t) + EAST.y + liftOffset(EAST.p, t) - total) < 1e-6, `the beam is bent at ${t} s`);
  assert.ok(WEST.lift.period <= 16, 'never a long wait for a pan');
});

test('the pans carry you: down past the street to the landing, up to the roofs', () => {
  for (const [pan, from, to] of [[L.WEST, 0, WEST_LOW()], [L.EAST, 0, L.EAST.y]]) {
    const map = { ...M, clock: from };
    const s = surfacesOf(map).find((q) => q.lift === pan.p);
    const body = createBody(pan.mid, s.yAt(pan.mid));
    Object.assign(body, { onGround: true, surface: s });
    while (map.clock < pan.lift.period / 2) {
      map.clock += 1 / 60;
      stepBody(body, map, {}, 1 / 60, { rider: true });
      assert.equal(body.surface?.lift, pan.p, `you fell off the ${pan.side} pan at ${map.clock.toFixed(2)} s`);
    }
    assert.ok(Math.abs(body.y - to) < 1, `the ${pan.side} pan left you at ${body.y}, not ${to}`);
  }
});
function WEST_LOW() {
  return L.WEST.y + L.WEST.lift.dy;
}

test('what the game needs here survived the remake', () => {
  const by = (id) => M.portals.find((p) => p.id === id);
  assert.equal(by('west').to, 'sprout');
  assert.ok(by('inn'), 'the Gilded Kettle has its door');
  assert.ok(Math.abs(by('inn').x - L.KETTLE.x) < 40, "the inn's door is the kettle's");
  for (const k of ['stove', 'bench', 'gacha']) assert.ok(M[k] != null, `the ${k} is in town`);
  for (const id of ['ledger', 'halvard', 'penny', 'moth']) assert.ok(L.PEOPLE[id] != null, `${id} lives here`);
  for (const k of ['kitchen', 'hall', 'yard']) assert.ok(M.guild[k], `the guild's ${k}`);
});

test('nobody stands on a slope, and nothing overlaps, floats or stands in a doorway', () => {
  for (const n of M.npcs) if (n.y == null) assert.equal(L.groundY(n.x - 8), L.groundY(n.x + 8), `${n.id} stands on a slope`);
  assert.deepEqual(crowdingOf(M).map((f) => f.what), []);
});

test('riding, ringing and bouncing never lay the town out again', () => {
  const m = { ...M, ziplines: M.ziplines.map((z) => ({ ...z })), springs: M.springs.map((s) => ({ ...s })) };
  const a = layoutOf(m);
  m.ziplines[0].rideD = 40;
  m.springs[0].firedAt = 3;
  m.clock = 22;
  assert.equal(layoutOf(m), a);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/coinbridge/', import.meta.url))) {
    const src = fs.readFileSync(new URL(`../src/render/coinbridge/${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '').replace(/#[0-9a-f]{6}/gi, '');
    const far = [...src.matchAll(/(?<![\w.#])\d{4,}(?![\w.])/g)].map((m) => m[0]).filter((n) => n !== '1000');
    assert.deepEqual(far, [], `${f} holds a position of its own`);
  }
});
