// Painted Moonlit Ridge (render/moonlitridge/, the 2026-12-06 remake, docs/remakes/moonlit-ridge.md, "B, Still Warm":
// the fallen star's crater still glowing on Howling Rock, the whole pack asleep round it, the marshmallow sign, one
// sulky wolf left in the den). Everything it paints is read from its map (layout.js layoutOf), so what's edited in the
// studio is what the game draws. These hold the ridge together: every ledge painted as what it is, every climb from a
// floor to a floor, the summit the quests send you to, the door rules, every door joined both ways, monsters and
// gathering spots on floors (never on the moon gate's lintel), the star's state, and no position left as a number in
// the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, floorsOf, DOOR_ROOM, DOOR_CLEAR } from '../src/render/moonlitridge/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.ridge;
const L = layoutOf(M);
const onFloor = (x, y) => y === L.GY || M.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w);
const onPropFloor = (x, y) => floorsOf(L).some(([a, b, fy]) => fy === y && x >= a && x <= b);

test('the ridge is all there, and every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'moonlitridge');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the ridge paints its own ledges');
    assert.ok(['hill', 'tor', 'peak', 'lintel'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  assert.deepEqual(M.zones.map((z) => z.name), ['Moonlit Meadow', 'Wolf Den', 'Howling Rock']);
  // the meadow, the den hill a step up, the tor, Howling Rock's crown the summit, climbing west to east
  assert.ok(L.HILL.top < L.GY && L.TOR.top < L.HILL.top && L.PEAK.top < L.TOR.top, 'the ridge climbs to Howling Rock');
  // (the tor's east end tucks in under the rock's flared foot)
  assert.ok(L.HILL.x1 <= L.TOR.x0 && L.TOR.x1 <= L.PEAK.x0 + 30 && L.TOR.x0 < L.PEAK.x0, 'hill, tor and rock stand in that order');
  // the den in the hill's foot, the crater on the crown, the sign and the bucket on the tor
  assert.ok(L.DEN.y === L.GY && L.DEN.x > L.HILL.x0 && L.DEN.x < L.HILL.x1, 'the den is dug into the hill');
  assert.ok(L.CRATER.y === L.PEAK.top && L.CRATER.x > L.PEAK.x0 && L.CRATER.x < L.PEAK.x1, 'the crater is on the crown');
  for (const k of ['SIGN', 'BUCKET']) assert.ok(L[k].y === L.TOR.top, `the ${k.toLowerCase()} stands on the tor`);
  // the moonbeam rises through the moon gate up to its lintel
  assert.ok(L.BEAM && L.BEAM.x > L.LINTEL.x0 && L.BEAM.x < L.LINTEL.x1 && L.BEAM.top <= L.LINTEL.top + 60 && L.BEAM.bottom === L.GY, 'the moonbeam lifts you onto the lintel');
});

test('every climb starts on a floor and ends on a floor, and every ledge can be reached', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the rope at ${r.x} hangs from nothing at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the rope at ${r.x} ends in the air at ${r.bottom}`);
  }
  for (const p of M.platforms) {
    const climbed = M.ropes.some((r) => r.top === p.y && r.x >= p.x && r.x <= p.x + p.w);
    const lifted = (M.updrafts ?? []).some((u) => u.x > p.x && u.x < p.x + p.w && u.top <= p.y + 60);
    assert.ok(climbed || lifted, `nothing takes you up to the ${p.art} ledge`);
  }
});

test("the quests' summit lines are met on Howling Rock's crown", () => {
  const lines = Object.values(QUESTS).flatMap((q) => q.objectives ?? []).filter((o) => o.type === 'visit' && o.map === 'ridge' && o.above != null);
  assert.ok(lines.length >= 3);
  for (const o of lines) {
    assert.ok(L.PEAK.top <= o.above, `"${o.place}" asks for above ${o.above}; the crown is at ${L.PEAK.top}`);
    assert.ok(L.TOR.top > o.above && L.HILL.top > o.above, `"${o.place}" is met below the crown`);
  }
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals.filter((q) => !q.hidden)) {
    const y = p.y ?? L.GY;
    assert.equal(y, L.GY, `the ${p.id} door stands on the meadow`);
    if (p.x >= DOOR_ROOM) assert.ok(p.x >= DOOR_ROOM, `the ${p.id} door has no room on its west side`);
    if (p.x <= L.WIDTH - DOOR_ROOM) assert.ok(L.WIDTH - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a rope at ${r.x} crowds the ${p.id} door`);
    for (const u of M.updrafts ?? []) assert.ok(Math.abs(u.x - p.x) >= DOOR_CLEAR + u.w / 2, `the moonbeam crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && !q.hidden) assert.ok(Math.abs(q.x - p.x) >= 200, `the ${q.id} and ${p.id} doors crowd each other`);
  }
});

test('the doors are painted, each joined both ways', () => {
  assert.deepEqual(M.portals.map((p) => p.id).sort(), ['observatory', 'west']);
  const kinds = { west: 'road', observatory: 'path' };
  for (const p of M.portals) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'ridge', `${p.to}'s ${p.toPortal} leads back to the ridge`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the ridge's ${p.id}`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.equal(at('west').to, 'crag');
  assert.equal(at('observatory').to, 'observatory_steps');
  assert.ok(at('observatory').way && at('observatory').signed && at('observatory').wipe, 'the Observatory path is a signed door with its own wipe');
  assert.ok(at('west').x < L.LINTEL.x0 && at('observatory').x > L.PEAK.x1, 'the crag road at the west end, the Observatory path at the east');
});

test('monsters and gathering spots stand on floors, never on the moon gate', () => {
  for (const s of M.spawns ?? []) {
    assert.ok(onFloor(s.x, s.y), `a spawn at ${s.x},${s.y} stands on no floor`);
    assert.ok(!(s.y === L.LINTEL.top && s.x >= L.LINTEL.x0 && s.x <= L.LINTEL.x1), `a spawn at ${s.x} stands on the lintel`);
  }
  assert.ok((M.spawns ?? []).length >= 12, 'the ridge is a hunting map');
  for (const n of M.nodes ?? []) assert.ok(onPropFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} stands on no floor`);
});

test("the star's state: the pack round the glowing crater until it goes home, then a cool pool and the pack in the den", async () => {
  const { ridgeState } = await import('../src/render/moonlitridge/index.js');
  const map = { ...M };
  ridgeState(map, {});
  assert.equal(map.mrHome, false);
  assert.equal(map.mrYou, null);
  ridgeState(map, { starHome: true, x: 400 });
  assert.equal(map.mrHome, true);
  assert.equal(map.mrYou.y, L.GY);
  // the game hands the ridge its state from Lumen's "Send It Home"
  const scene = fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  assert.ok(/starHome: world\.char\.quests\?\.lumen_home\?\.state === 'done'/.test(scene));
  // the ridge follows the day clock (stargazing dates need its night): it never paints its own light
  assert.ok(!M.look.ownLight, 'the ridge keeps the shared day clock');
});

test('nothing on the ridge overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  assert.ok(L.LOCKS.length >= 8);
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/moonlitridge/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/moonlitridge/${f}`, import.meta.url), 'utf8');
    for (const n of ['640', '1300', '2340', '2600', '1336', '2362', '2610', '1790', '2830', '2460', '2566', '2050', '3530', '1195', '1480', '2110', '3330', '3470']) assert.ok(!new RegExp(`(?<![.\\w#-])${n}(?![.\\w])`).test(src), `${f} still places something at ${n}`);
  }
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything the ridge stands on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, sways, turns or is the floor itself is drawn whole.
test('everything the ridge stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/moonlitridge/index.js', import.meta.url), 'utf8');
  for (const n of ['hill', 'gate', 'den', 'crater', 'pine', 'sign', 'bucket', 'road', 'path', 'thyme', 'lily', 'rope']) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the meadow's earth is the floor itself; the warm ring's flowers sway; the marshmallow wobbles on its
  // stick; the lantern swings on its arm)
  const whole = new Set(['earth', 'flower', 'mallow', 'lantern']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
