// Painted Whispering Glade (render/glade/, the 2026-12-06 remake, docs/remakes/whispering-glade.md, "B, The Poetry
// Stage"). Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the
// game draws. These hold the theatre together: every ledge painted as what it is, every climb from a floor to a floor,
// the door rules, both doors joined both ways, what the game needs still there (Kestrel's hoard up high, the fishing
// pit, the gathering spots, Sylvana's rematch, the spirit), and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { SPOTS } from '../src/data/fishing.js';
import { layoutOf, DOOR_ROOM, DOOR_CLEAR, TREE_TRUNK } from '../src/render/glade/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.glade;
const L = layoutOf(M);
// the floors: every flat stretch of the terrain, and every platform
const floors = [...M.platforms.map((p) => ({ x: p.x, y: p.y, w: p.w })), ...L.TERRAIN.slice(1).flatMap(([x, y], i) => (L.TERRAIN[i][1] === y && x > L.TERRAIN[i][0] ? [{ x: L.TERRAIN[i][0], y, w: x - L.TERRAIN[i][0] }] : []))];
const floorUnder = (x, y) => floors.find((f) => f.y === y && x >= f.x && x <= f.x + f.w);
const onFloor = (x, y) => !!floorUnder(x, y);

test('the theatre is all there, and every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'glade');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the glade paints its own ledges');
    assert.ok(['balcony', 'rail', 'box', 'billboard'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  // the seat rows step down to the stalls, each a jump below the last; the stage rises past the pit, under the tree
  assert.ok(L.SEATS.length >= 3, 'three or more seat rows');
  for (let i = 1; i < L.SEATS.length; i++) assert.ok(L.SEATS[i][2] > L.SEATS[i - 1][2] && L.SEATS[i][2] - L.SEATS[i - 1][2] <= 90, 'each row a step below the last');
  assert.ok(L.STAGE && L.PIT && L.STAGE[0] > L.PIT.x2, 'the stage stands past the pit');
  assert.ok(L.TREE && L.TREE.x > L.STAGE[0] && L.TREE.x < L.STAGE[1], 'the stage tree stands on the stage');
  // the catwalk spans the stage under the crown; the box sits in the crown over the trunk; the dress circle over the rows
  assert.ok(L.RAIL[0] >= L.STAGE[0] && L.RAIL[1] <= L.STAGE[1], 'the catwalk is over the stage');
  assert.ok(L.BOX[0] < L.TREE.x && L.BOX[1] > L.TREE.x && L.BOX[2] < L.RAIL[2], 'the royal box is up in the crown, over the trunk');
  assert.ok(L.SEATS.some(([a, b]) => L.BALCONY[0] < b && L.BALCONY[1] > a), 'the dress circle hangs over the rows');
  assert.ok(Math.abs(L.BILLBOARD.x - (L.BOARDTOP[0] + L.BOARDTOP[1]) / 2) < 30, "the billboard's ledge is its own top");
});

test('every climb starts on a floor and ends on a floor; the fog rises from the stage to the box', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air at ${r.bottom}`);
  }
  for (const f of L.FOG) {
    assert.ok(onFloor(f.x, f.bottom), 'the fog machine stands on the stage');
    assert.ok(f.top <= L.BOX[2] && f.x > L.BOX[0] && f.x < L.BOX[1], 'its mist lifts you into the box');
  }
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const f = floorUnder(p.x, y);
    assert.ok(f, `the ${p.id} door at ${p.x},${y} stands on no floor`);
    const edgeW = p.x < DOOR_ROOM, edgeE = p.x > L.WIDTH - DOOR_ROOM;
    if (!edgeW) assert.ok(p.x - f.x >= DOOR_ROOM, `the ${p.id} door has no room on its west side (${p.x - f.x})`);
    if (!edgeE) assert.ok(f.x + f.w - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side (${f.x + f.w - p.x})`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb at ${r.x} crowds the ${p.id} door`);
    for (const u of M.updrafts ?? []) if (y >= u.top && y <= u.bottom) assert.ok(Math.abs(u.x - p.x) >= DOOR_CLEAR + u.w / 2, `the fog crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && Math.abs((q.y ?? L.GY) - y) < 100) assert.ok(Math.abs(q.x - p.x) >= 200, `the ${q.id} and ${p.id} doors crowd each other`);
  }
  // the backstage door is in the stage tree's roots
  const back = M.portals.find((p) => p.id === 'bower');
  assert.ok(Math.abs(back.x - L.TREE.x) < TREE_TRUNK, 'the backstage door is at the foot of the stage tree');
});

test('the doors are painted, each joined both ways', () => {
  const ids = M.portals.map((p) => p.id).sort();
  assert.deepEqual(ids, ['bower', 'west']);
  for (const p of M.portals) {
    assert.ok(p.way && p.signed && p.wipe && ['arch', 'backstage'].includes(p.art?.kind), `${p.id} is a painted door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'glade', `${p.to}'s ${p.toPortal} leads back to the glade`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the glade's ${p.id}`);
  }
  // you come in from the woods on the back row; the backstage door is on the stage
  assert.equal(M.portals.find((p) => p.id === 'west').y, L.SEATS[0][2]);
  assert.equal(M.portals.find((p) => p.id === 'bower').y, L.STAGE[2]);
});

test('what the game needs here survived the remake', () => {
  // Kestrel's quest: her hoard is up high in the royal box (the quest asks you to climb above 500)
  assert.ok(L.BOX[2] <= 500, 'the royal box is high enough for Kestrel');
  // fishing from the pit's bank
  const spot = SPOTS.glade?.[0];
  assert.ok(spot, 'the glade still has its fishing spot');
  assert.ok(onFloor(spot.x, spot.y), 'you fish from a floor');
  assert.ok(spot.bx > L.PIT.x1 && spot.bx < L.PIT.x2 && spot.by >= L.PIT.water, 'the bobber lands in the pit');
  // every gathering spot on a floor
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  assert.deepEqual(M.nodes.map((n) => n.kind).sort(), ['fiber', 'fruit', 'fruit', 'herb', 'honey', 'ore']);
  assert.ok(M.spirit && M.lamps.length >= 3);
  // Sylvana's rematch is kept; the monsters spawn on floors, about as thick as the woods
  assert.ok(M.spawns.some((s) => s.mob === 'sylvana' && s.respawn), "Sylvana's rematch is still here");
  const mobs = M.spawns.filter((s) => !s.respawn);
  assert.ok(mobs.length / L.WIDTH >= 12 / 3200, `only ${mobs.length} monsters`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
});

test('nothing in the glade overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/glade/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/glade/${f}`, import.meta.url), 'utf8');
    for (const n of ['2280', '1520', '2940', '1630', '1940', '2160', '2370', '2824', '2620']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `${f} still places something at ${n}`);
  }
});

test("the glade's moods: before the story it weeps, after Chapter 3 it sings; the backstage door is shut till then", async () => {
  const { drawGladeStreet } = await import('../src/render/glade/index.js');
  const map = { ...M };
  drawGladeStreet(null, map, { x: 0, y: 0 }, 640, 0, {});
  assert.equal(map.glSing, false);
  assert.equal(map.glBowerOpen, false);
  drawGladeStreet(null, map, { x: 0, y: 0 }, 640, 0, { gladeSings: true, bowerOpen: true });
  assert.equal(map.glSing, true);
  assert.equal(map.glBowerOpen, true);
});

// Planted (the player 2026-12-06, on the box office's rounded bottom on the grass: "stuff just seems placed there like
// this with its down outline looks out of place", then "save this checks so it never happens again"): everything the
// Glade stands on a floor is drawn through plant(), cut at the floor line, so no bottom outline ever shows. Only what
// hangs, floats, swings or stands under the stage's deck may be drawn whole. (The studio's tips check, 'sits', finds
// any that slip through on the drawn map.)
test('everything the glade stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/glade/index.js', import.meta.url), 'utf8');
  const ground = ['stage', 'balconyPost', 'flowerChair', 'tissues', 'flowers', 'boxOffice', 'billboard', 'ladder', 'cord', 'footlight', 'lantern', 'fog', 'arch', 'backstage', 'curtain', 'rail'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: hanging, floating, swinging, or under the deck)
  const whole = new Set(['trunk', 'strand', 'chime', 'sold', 'tissue', 'sheet', 'place', 'crown', 'earth', 'pit', 'box', 'balcony', 'woodsPeek']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
  // a gathering spot's place is planted on every floor; only the hive (hung under the catwalk) is drawn whole
  assert.match(src, /kind === 'honey'\) at\(ctx, placePiece/);
});
