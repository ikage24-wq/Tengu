// Painted Pastel Harbor (render/harbor/, the 2026-12-02 remake, docs/remakes/pastel-harbor.md, "B, Thieves' Honest
// Harbour"). Everything it paints is read from its map (layout.js layoutOf: scenery, platforms by `art`, ropes, lamps,
// doors, the town's own places), so what's edited in the studio is what the game draws. These hold the town's data
// together: every ledge painted as what it is, every climb from a floor to a floor, the doors painted, what the game
// needs still there (the ferry, the pier to Tidepool, Marlowe's house, the stove, bench and machine, fishing, kelp),
// nobody in a doorway, and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { SPOTS } from '../src/data/fishing.js';
import { NODES } from '../src/data/gathering.js';
import { layoutOf } from '../src/render/harbor/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';
import { galleonHull } from '../src/render/harbor/buildings.js';

const M = MAPS.harbor;
const L = layoutOf(M);
const floors = [...M.platforms.map((p) => ({ x: p.x, y: p.y, w: p.w })), { x: 0, y: L.GY, w: L.WIDTH }];
const onFloor = (x, y) => floors.some((f) => f.y === y && x >= f.x && x <= f.x + f.w);

test('every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'harbor');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the harbour paints its own ledges');
    assert.ok(['deck', 'nest', 'gallery'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  // the galleon's decks are on the galleon, in the bay; the warehouse gallery stands above its doors
  for (const [a, b] of L.DECKS) assert.ok(a > L.BAY.x0 && b < L.BAY.x1, `the deck at ${a} is over the bay`);
  for (const [a, b, y] of L.GALLERY) {
    assert.ok(a > L.WAREHOUSE.x - 120 && b < L.WAREHOUSE.x + 120, 'the gallery is on the warehouse');
    assert.ok(y <= L.GY - 80, 'the gallery stands above the warehouse doors (68 tall)');
  }
  assert.ok(L.FISHNOOK.x > L.BAY.x0 && L.FISHNOOK.x < L.BAY.x1, 'the fishing nook is on the boardwalk over the bay');
});

test('every climb starts on a floor and ends on a floor', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`);
  }
});

test('the doors are painted doorways, and every way the game needs is still here', () => {
  for (const p of M.portals) {
    if (p.hidden || p.door) continue;
    assert.ok(p.way && p.signed && p.wipe && p.art?.kind, `${p.id} is a painted doorway`);
  }
  const ids = M.portals.map((p) => p.id);
  for (const id of ['west', 'east', 'pier', 'ferry', 'start', 'swh_marlowe']) assert.ok(ids.includes(id), `the ${id} door is here`);
  assert.equal(M.portals.find((p) => p.id === 'pier').to, 'tidepool_pier');
  assert.equal(M.portals.find((p) => p.id === 'ferry').to, 'lagoon');
  const ferry = M.portals.find((p) => p.id === 'ferry');
  assert.ok(Math.abs(ferry.x - L.BERTH.x) < 20, 'the ferry sails from Bobbin\'s berth');
  assert.ok(Math.abs(L.PEOPLE.bobbin - L.BERTH.x) < 30, 'Bobbin stands at his berth');
  assert.ok(Math.abs(M.portals.find((p) => p.id === 'swh_marlowe').x - L.MARLOWE.x) < 2, "Marlowe's door is his house's");
});

test("what the town needs here survived the remake", () => {
  for (const k of ['stove', 'bench', 'gacha']) assert.ok(M[k] != null && onFloor(M[k], L.GY), `the ${k} stands on the street`);
  for (const id of ['marlo', 'rook', 'posy', 'vex', 'bobbin', 'marlowe']) assert.ok(L.PEOPLE[id] != null, `${id} lives here`);
  const f = SPOTS.harbor[0];
  assert.ok(Math.abs(f.x - L.FISHNOOK.x) <= 30 && f.y === L.GY, 'fishing from the nook on the boardwalk');
  for (const n of NODES.harbor) assert.ok(Math.abs(n.x - L.NETRACK.x) < 50 && n.y === L.GY, 'the sea kelp hangs on the net rack');
});

test('nothing in the town overlaps, floats or stands in a doorway (the crowding check)', () => {
  assert.deepEqual(crowdingOf(M).map((f) => f.what), []);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of ['index.js', 'buildings.js']) {
    const src = fs.readFileSync(new URL(`../src/render/harbor/${f}`, import.meta.url), 'utf8');
    // (the map's places: the galleon at 2030, the clock at 900, the office at 1060, the warehouse at 2960, the berth)
    for (const n of ['2030', '1060', '2960', '3260', '1770']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `${f} still places something at ${n}`);
  }
});

// (2026-12-02, the player: "how did u not catch these 2 floating?" the Sea Biscuit and the lighthouse stood in the air
// with no water behind the docks)
test('whatever floats has water under it: the galleon, the Sea Biscuit, the lighthouse on its breakwater', () => {
  const wet = (x) => L.BACKWATER.some((w) => x > w.x0 + 20 && x < w.x1 - 20);
  for (const [what, x] of [['the galleon', L.GALLEON.x], ['the Sea Biscuit', L.BERTH.x], ['the lighthouse', L.LIGHTHOUSE.x]]) assert.ok(wet(x), `${what} at ${x} has no water under it`);
});

// (2026-12-02, the player: the far town showed through the galleon under her rail, "how did u even miss this? make a
// rule and check") A ship's hull is solid under every deck you stand on: its top edge at or above each deck, over the
// deck's whole length.
test("the galleon's hull is solid under every deck: no sky showing through her", () => {
  const gx = L.GALLEON.x;
  const water = L.GY - 26;
  const decks = L.DECKS.slice().sort((a, b) => b[2] - a[2]);
  const main = decks.find((d) => d[1] - d[0] > 150);
  const stern = decks.find((d) => d[1] - d[0] <= 150 && d[1] - d[0] > 60);
  const local = [stern, main].map(([a, b, y]) => [a - gx, b - gx, y - water]);
  const pts = galleonHull(local);
  // the hull's top edge (its points left to right along the top) at x
  const top = pts.slice(0, 5);
  const topAt = (x) => {
    for (let i = 1; i < top.length; i++) if (x <= top[i][0]) return top[i - 1][1] + ((top[i][1] - top[i - 1][1]) * (x - top[i - 1][0])) / (top[i][0] - top[i - 1][0] || 1);
    return top.at(-1)[1];
  };
  for (const [a, b, y] of local) for (let x = a; x <= b; x += 4) assert.ok(topAt(x) <= y, `the hull stops below the deck at ${Math.round(x + gx)} (top ${Math.round(topAt(x))}, deck ${y}): sky shows through`);
});

// (2026-12-02, the player: "make a check so this doesn't happen, they need to merge seamlessly": the quay wall stopped in
// a hard cut where the street met the bay) Every place the ground changes kind has a joint painted over it.
test('every joint between street and water is painted over (no hard cuts)', () => {
  const edges = L.BACKWATER.flatMap((w) => [w.x0, w.x1]).filter((x) => x > 0 && x < L.WIDTH);
  for (const x of edges) assert.ok(L.JOINTS.some((j) => j.x === x), `the edge at ${x} has no joint painted over it`);
  const src = fs.readFileSync(new URL('../src/render/harbor/index.js', import.meta.url), 'utf8');
  assert.match(src, /for \(const j of L\.JOINTS\)/, 'the harbour paints its joints');
});
