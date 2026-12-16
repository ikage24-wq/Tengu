// Painted Pastel Harbor (render/harbor/, remade from scratch 2026-12-16, docs/remakes/pastel-harbor.md): a town on a
// moored pirate fleet. Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is
// what the game draws. These hold the town together: every ledge painted as what it is, every climb, ride and bounce from
// a floor to a floor, every metre of street a ship, a gangplank, the boardwalk or stone, the doors painted, what the game
// needs still there, nobody in a doorway, and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { SPOTS } from '../src/data/fishing.js';
import { NODES } from '../src/data/gathering.js';
import { layoutOf } from '../src/render/harbor/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.harbor;
const L = layoutOf(M);
const onFloor = (x, y) => L.groundY(x) === y || M.platforms.some((p) => x >= p.x && x <= p.x + p.w && (p.pts ? true : p.y === y));
const ARTS = ['boatroof', 'balcony', 'lootnet', 'yard', 'nest', 'poop', 'flagbridge', 'shedroof', 'mothyard', 'boom', 'deck', 'gallery', 'keel', 'lightgallery'];

test('every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'harbor');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the harbour paints its own ledges');
    assert.ok(ARTS.includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
    assert.ok(L.GY - p.y >= 44, `the ledge at ${p.x},${p.y} is too low to walk under`);
  }
});

test('every climb, bounce and ride starts on a floor and ends on a floor', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`);
  }
  for (const s of M.springs) assert.ok(onFloor(s.x, s.y), `the spring at ${s.x} has no floor under it`);
  const z = L.ZIP;
  assert.ok(L.NESTS.some((n) => z.x1 >= n.x && z.x1 <= n.x + n.w && n.y === z.y1 + z.hang), "you take the rope from the crow's nest");
  assert.ok(z.x2 >= L.KEEL.x && z.x2 <= L.KEEL.x + L.KEEL.w && L.KEEL.y === z.y2 + z.hang, "it sets you down on the warehouse's keel");
});

test('no gap in the street: it is all ship, gangplank, boardwalk or stone', () => {
  const spans = [...L.SHIPS.map((s) => [s.x0, s.x1]), ...L.STONE, ...L.GANGS.map(([a, b]) => [a, b]), [L.BAY.x0, L.BAY.x1]].sort((a, b) => a[0] - b[0]);
  let x = 0;
  for (const [a, b] of spans) {
    assert.ok(Math.abs(a - x) <= 1, `the street has a hole or an overlap at ${x}`);
    x = b;
  }
  assert.equal(x, L.WIDTH);
  // a ship's deck is level from end to end
  for (const s of L.SHIPS) for (const q of [s.x0, (s.x0 + s.x1) / 2, s.x1]) assert.equal(L.groundY(q), s.y, `${s.name} has a step in her deck`);
});

test('the doors are painted doorways, and every way the game needs is still here', () => {
  for (const p of M.portals) {
    if (p.hidden || p.door) continue;
    assert.ok(p.way && p.signed && p.wipe && p.art?.kind, `${p.id} is a painted doorway`);
  }
  const by = (id) => M.portals.find((p) => p.id === id);
  for (const id of ['west', 'east', 'pier', 'ferry', 'start', 'swh_marlowe']) assert.ok(by(id), `the ${id} door is here`);
  assert.equal(by('pier').to, 'tidepool_pier');
  assert.equal(by('ferry').to, 'lagoon');
  assert.ok(Math.abs(by('ferry').x - L.BERTH.x) < 20, "the ferry sails from Bobbin's berth");
  assert.ok(Math.abs(L.PEOPLE.bobbin - L.BERTH.x) < 30, 'Bobbin stands at his berth');
  assert.ok(Math.abs(by('swh_marlowe').x - L.MARLOWE.x) < 2, "Marlowe's door is his house's");
});

test('what the town needs here survived the remake', () => {
  for (const k of ['stove', 'bench', 'gacha']) assert.ok(M[k] != null && onFloor(M[k], L.groundY(M[k])), `the ${k} stands on the street`);
  for (const id of ['marlo', 'rook', 'posy', 'vex', 'bobbin', 'marlowe']) assert.ok(L.PEOPLE[id] != null, `${id} lives here`);
  const f = SPOTS.harbor[0];
  assert.ok(Math.abs(f.x - L.FISHNOOK.x) <= 30 && f.y === L.GY, 'fishing from the nook on the boardwalk');
  for (const n of NODES.harbor) assert.ok(Math.abs(n.x - L.NETRACK.x) < 50 && n.y === L.GY, 'the sea kelp hangs on the net rack');
});

test('nothing in the town overlaps, floats or stands in a doorway (the crowding check)', () => {
  assert.deepEqual(crowdingOf(M).map((f) => f.what), []);
});

test('riding the rope or bouncing never lays the town out again', () => {
  const m = { ...M, ziplines: M.ziplines.map((z) => ({ ...z })), springs: M.springs.map((s) => ({ ...s })) };
  const a = layoutOf(m);
  m.ziplines[0].rideD = 40;
  m.springs[0].firedAt = 3;
  m.springs[0].firedX = 700;
  assert.equal(layoutOf(m), a);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of ['index.js', 'houses.js', 'fleet.js', 'docks.js', 'ships.js']) {
    const src = fs.readFileSync(new URL(`../src/render/harbor/${f}`, import.meta.url), 'utf8');
    for (const n of M.scenery.flatMap((s) => [s.x, s.x0, s.x1]).filter((n) => n > 1000)) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `${f} still places something at ${n}`);
  }
});
