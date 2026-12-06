// Painted Moonleaf Grove (render/moonleafgrove/, the 2026-12-06 remake, docs/remakes/moonleaf-grove.md, "A, Mind the
// Candles": Nim's loose candles are the town's street lights, and the whole town grows round one enormous Moon Tree).
// Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the game draws.
// These hold the Grove together: every ledge painted as what it is, every climb from a floor to a floor, the door rules,
// every door joined both ways, the sweethearts' doors on their houses, Fawnelle's tree, the town's working pieces on
// floors, the things sized for the small heroes, and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { SWEETHEARTS } from '../src/data/sweethearts.js';
import { TOWNSFOLK } from '../src/data/townsfolk.js';
import { layoutOf, floorsOf, DOOR_ROOM, DOOR_CLEAR, SIZE, TRUNK_HALF } from '../src/render/moonleafgrove/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.grove;
const L = layoutOf(M);
const onFloor = (x, y) => y === L.floorAt(x) || M.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w);
const onPropFloor = (x, y) => floorsOf(L).some(([a, b, fy]) => fy === y && x >= a && x <= b);

test('the Grove is all there, and every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'moonleafgrove');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the Grove paints its own ledges');
    assert.ok(['bough', 'crown', 'balcony', 'deck'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  assert.deepEqual(M.zones.map((z) => z.name), ['Lantern Lane', 'Moon Tree Plaza', 'Rune Garden']);
  // the plaza in the tree's lap, up a root from the lane and down one to the garden
  assert.ok(L.LAP && L.LAP.y < L.GY && L.ROOTS.length === 2, "the plaza sits up in the Moon Tree's lap between two roots");
  assert.ok(L.TREE.x > L.LAP.x0 && L.TREE.x < L.LAP.x1 && L.TREE.y === L.LAP.y, 'the Moon Tree stands in its lap');
  // its boughs either side of the trunk, its crown's lookout above them; the tower's balcony, then its top deck
  for (const b of L.BOUGHS) assert.ok(b.x1 <= L.TREE.x - TRUNK_HALF + 2 || b.x0 >= L.TREE.x + TRUNK_HALF - 2, 'each bough leaves the trunk at its side');
  assert.ok(L.CROWN.y < Math.min(...L.BOUGHS.map((b) => b.y)), 'the lookout is over the boughs');
  assert.ok(L.DECK.y < L.BALCONY.y && L.BALCONY.y < L.GY, 'the Starchime Tower climbs balcony, then deck');
  // the homes up on the boughs
  assert.ok(onPropFloor(L.TREEHOME.x, L.TREEHOME.y) && L.TREEHOME.y !== L.GY, 'the tree home stands on a bough');
  assert.ok(onPropFloor(L.CAPHOME.x, L.CAPHOME.y) && L.CAPHOME.y !== L.GY, 'the glowcap home stands on a bough');
});

test('every climb starts on a floor and ends on a floor, and every ledge can be reached', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the ${r.ladder ? 'ladder' : 'rope'} at ${r.x} hangs from nothing at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the ${r.ladder ? 'ladder' : 'rope'} at ${r.x} ends in the air at ${r.bottom}`);
  }
  for (const p of M.platforms) assert.ok(M.ropes.some((r) => r.top === p.y && r.x >= p.x && r.x <= p.x + p.w), `nothing takes you up to the ${p.art} ledge`);
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals.filter((q) => !q.hidden)) {
    const y = p.y ?? L.GY;
    assert.ok(onFloor(p.x, y), `the ${p.id} door stands on no floor`);
    assert.ok(p.x >= DOOR_ROOM && L.WIDTH - p.x >= DOOR_ROOM, `the ${p.id} door has no room beside it`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb at ${r.x} crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && !q.hidden && (q.y ?? L.GY) === y) assert.ok(Math.abs(q.x - p.x) >= 200, `the ${q.id} and ${p.id} doors crowd each other`);
  }
});

test('the doors are painted, each joined both ways', () => {
  assert.deepEqual(M.portals.filter((p) => !p.hidden && !p.id.startsWith('swh_')).map((p) => p.id).sort(), ['east', 'observatory', 'west']);
  const kinds = { west: 'woodsroad', east: 'rootgate', observatory: 'stararch' };
  for (const p of M.portals.filter((q) => !q.hidden && !q.id.startsWith('swh_'))) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'grove', `${p.to}'s ${p.toPortal} leads back to the Grove`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the Grove's ${p.id}`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.equal(at('observatory').y, L.DECK.y, "the Observatory road leaves from the Starchime Tower's top deck");
  assert.ok(at('start').hidden && at('start').y === L.LAP.y, 'you arrive on the plaza');
});

test("the sweethearts' doors are on their houses, on the ground", () => {
  for (const [id, kind] of [['yuzu', 'YUZU'], ['celeste', 'CELESTE']]) {
    const h = Array.isArray(SWEETHEARTS) ? SWEETHEARTS.find((s) => s.id === id) : SWEETHEARTS[id];
    assert.ok(h, `${id} is a sweetheart`);
    assert.equal(h.map ?? 'grove', 'grove');
    assert.equal(h.house, L[kind].x, `${id}'s door is at her house`);
    assert.equal(L[kind].y, L.floorAt(L[kind].x), `${id}'s house stands on the ground`);
  }
});

test("Fawnelle's Moon Tree: she hides round the painted trunk by day", async () => {
  const fw = fs.readFileSync(new URL('../src/world/fawnelle.js', import.meta.url), 'utf8');
  assert.ok(/kind === 'moontree'/.test(fw) && /TRUNK_HALF/.test(fw), "her hiding reads the Grove's tree and its trunk's width");
  const scene = fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  assert.ok(scene.includes('drawGroveTrunkOver('), 'the trunk is drawn over her as she hides');
  const fawn = M.npcs.find((n) => n.id === 'fawnelle');
  assert.ok(Math.abs(fawn.x - L.TREE.x) < 260 && Math.abs(fawn.x - L.TREE.x) > TRUNK_HALF, 'her place is under the lanterns, just past the trunk');
});

test("the town's working pieces stand on floors; townsfolk can reach the plaza", () => {
  for (const k of ['STOVE', 'BENCH', 'GACHA']) assert.ok(L[k] && L[k].y === L.floorAt(L[k].x), `the ${k.toLowerCase()} stands on the ground`);
  for (const n of M.npcs) assert.ok(n.x > 0 && n.x < L.WIDTH, `${n.id} stands in the town`);
  for (const n of M.nodes ?? []) assert.ok(onPropFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} stands on no floor`);
  assert.deepEqual(M.spawns, [], 'a town: no monsters');
});

test("the Grove's townsfolk keep to the new town: nobody napping on a roof that's gone", () => {
  for (const f of TOWNSFOLK.grove) {
    const a = f.act;
    if (a.y != null) assert.ok(onFloor(a.x, a.y), `${f.id} sits at ${a.x},${a.y}, on no floor (a spot from the old Grove?)`);
    for (const x of [a.x, a.a, a.b].filter((v) => v != null)) assert.ok(x > 0 && x < L.WIDTH, `${f.id} is out of the town`);
  }
});

test('the homes, shops and signs are sized for the small heroes (the player: "stuff feel too high")', () => {
  for (const [k, s] of Object.entries(SIZE)) assert.ok(s > 0.5 && s <= 1, `${k} is drawn at ${s}`);
  const src = fs.readFileSync(new URL('../src/render/moonleafgrove/pieces.js', import.meta.url), 'utf8');
  for (const k of Object.keys(SIZE)) assert.ok(src.includes(`scale: SIZE.${k}`), `the ${k} piece is drawn at its size`);
});

test('nothing in the Grove overlaps, floats or stands in a doorway (the crowding check)', () => {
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
  for (const f of fs.readdirSync(new URL('../src/render/moonleafgrove/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/moonleafgrove/${f}`, import.meta.url), 'utf8');
    for (const n of ['440', '920', '1150', '1620', '1780', '1680', '2320', '2860', '3230', '3700', '1460', '2064', '1860', '3590', '3600', '1500', '2500', '1870', '3610', '3790', '1720', '3940', '2340', '3520', '1240', '3420', '1300', '1420', '2580', '2700']) assert.ok(!new RegExp(`(?<![.\\w#-])${n}(?![.\\w])`).test(src), `${f} still places something at ${n}`);
  }
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything the Grove stands on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, sways, turns, floats or is the floor itself is drawn whole.
test('everything the Grove stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/moonleafgrove/index.js', import.meta.url), 'utf8');
  for (const n of ['treeHome', 'capHome', 'woodsRoad', 'rootGate', 'crossing', 'yuzu', 'nimShop', 'lost', 'chanterelle', 'board', 'moonDial', 'mage', 'celeste', 'runeRing', 'starchime', 'starArch', 'stove', 'bench', 'gacha', 'rope', 'ladder']) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  assert.ok(src.includes('plant(ctx, treeTrunk()'), 'the trunk is planted in the lap');
  // (drawn whole: the ground, the lap's roots and the great roots are the floor; the crown and boughs are the tree's
  // ledges; the lanterns, the net and the chimes hang; the telescope turns; the crystal and the candles float; the
  // kettle sits on the stove)
  const whole = new Set(['ground', 'lap', 'root', 'crown', 'crownFront', 'bough', 'treeLantern', 'net', 'scope', 'chime', 'crystal', 'candle', 'kettle']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
