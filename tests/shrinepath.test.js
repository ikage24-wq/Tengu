// Painted Fox Shrine Path (render/shrinepath/, remade 2026-12-07, docs/remakes/fox-shrine-path.md, "A, Leaf Money": to
// the foxes leaves are money, the Great Maple is their bank). Everything it paints is read from its map (layout.js
// layoutOf), so what's edited in the studio is what the game draws. These hold the hill together: every ledge a bough
// of the Great Maple growing out of its trunk, every climb from a floor to a floor, the foxfire lifting you onto a
// bough, the stair up to the summit under its gate tunnel, the door rules, all three doors joined both ways, what the
// game needs still there (the summit you climb to for the shrine visits, the gathering spots, the monsters, the
// spirit), the hill's states and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, floorsOf, hillY, DOOR_ROOM, DOOR_CLEAR, HALF, TREE } from '../src/render/shrinepath/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.shrine;
const L = layoutOf(M);
// a floor at (x, y): a bough's top, or the hill's line (level or sloped)
const boughAt = (x, y) => L.BOUGHS.find((b) => Math.abs(b.y - y) <= 1 && x >= b.x0 && x <= b.x1);
const onFloor = (x, y) => !!boughAt(x, y) || Math.abs(hillY(L, x) - y) <= 1;
const flatAt = (x, y) => L.FLATS.find(([a, b, fy]) => fy === y && x >= a && x <= b);

test('the hill is all there, and every ledge is a bough of the Great Maple', () => {
  assert.equal(M.look.painted, 'shrinepath');
  assert.ok(L.TREE && L.EXCHANGE && L.RESERVES && L.GREATGATE && L.SHRINE, 'the tree, the exchange, the reserves, the great gate and the shrine');
  assert.ok(M.platforms.length >= 4);
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the hill paints its own ledges');
    assert.equal(p.art, 'bough', `the ledge at ${p.x},${p.y} isn't a bough`);
    // each grows out of the trunk on its root side, and climbs west, east, west, east as it rises
    const face = p.root === 'right' ? p.x + p.w : p.x;
    assert.ok(Math.abs(face - L.TREE.x) <= TREE.trunk + 2 && Math.abs(face - L.TREE.x) >= TREE.trunk - 2, `the bough at ${p.x},${p.y} doesn't grow out of the trunk (${face - L.TREE.x})`);
    assert.ok(p.root === 'right' ? p.x + p.w <= L.TREE.x : p.x >= L.TREE.x, `the bough at ${p.x},${p.y} grows out the wrong side`);
  }
  const ys = L.BOUGHS.map((b) => b.y);
  for (let i = 1; i < L.BOUGHS.length; i++) {
    assert.ok(ys[i] < ys[i - 1], 'the boughs climb as they go');
    assert.notEqual(L.BOUGHS[i].root, L.BOUGHS[i - 1].root, 'they alternate sides');
  }
  // the hill: its foot, the rise onto the plateau the tree stands on, the stair, the summit; the stair the steepest
  assert.equal(L.FLATS.length, 3);
  assert.equal(L.TREE.y, L.FLATS[1][2], 'the tree stands on the plateau');
  assert.ok(L.STAIR && (L.STAIR.y0 - L.STAIR.y1) / (L.STAIR.x1 - L.STAIR.x0) >= 0.9, 'the stair climbs steeply');
  assert.equal(L.STAIR.y1, Math.min(...L.FLATS.map((f) => f[2])), 'the stair climbs to the summit');
  // the gate tunnel runs up the stair and only there
  assert.ok(L.GATES.length >= 8);
  for (const g of L.GATES) assert.ok(g.x > L.STAIR.x0 && g.x < L.STAIR.x1 && Math.abs(hillY(L, g.x) - g.y) <= 1, `a gate at ${g.x},${g.y} isn't on the stair`);
});

test('every climb starts on a floor and ends on a floor; the foxfire lifts you onto a bough beside the trunk', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(!r.ladder, 'the tree is climbed by its vines');
    assert.ok(boughAt(r.x, r.top), `the vine at ${r.x} hangs from no bough at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the vine at ${r.x} ends in the air at ${r.bottom}`);
    assert.ok(!L.BOUGHS.some((b) => b.y > r.top && b.y < r.bottom && r.x >= b.x0 - 10 && r.x <= b.x1 + 10), `the vine at ${r.x} runs through a bough`);
  }
  // every bough reached: by a vine from the floor under it, or the foxfire
  for (const b of L.BOUGHS) assert.ok(M.ropes.some((r) => r.top === b.y) || (L.FOXFIRE && L.FOXFIRE.x > b.x0 && L.FOXFIRE.x < b.x1 && L.FOXFIRE.top < b.y), `no way up onto the bough at ${b.y}`);
  const f = L.FOXFIRE;
  assert.ok(f && f.bottom === L.TREE.y && onFloor(f.x, f.bottom), 'the foxfire rises from the plateau');
  const lands = L.BOUGHS.find((b) => f.x > b.x0 + 20 && f.x < b.x1 - 20 && f.top < b.y && f.top > b.y - 80);
  assert.ok(lands, 'the foxfire carries you just past a bough, to land on it');
  assert.equal(f.x, M.updrafts[0].x, 'the lock leaves the foxfire where the map says');
  // no monster stands in the foxfire
  for (const s of M.spawns) if (!s.respawn) assert.ok(Math.abs(s.x - f.x) >= f.w, `a ${s.mob} stands in the foxfire at ${s.x},${s.y}`);
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const fl = flatAt(p.x, y);
    assert.ok(fl, `the ${p.id} door at ${p.x},${y} stands on no level floor`);
    const edgeW = p.x < DOOR_ROOM;
    const edgeE = p.x > L.WIDTH - DOOR_ROOM;
    if (!edgeW) assert.ok(p.x - fl[0] >= DOOR_ROOM, `the ${p.id} door has no room on its west side (${p.x - fl[0]})`);
    if (!edgeE) assert.ok(fl[1] - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side (${fl[1] - p.x})`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a vine at ${r.x} crowds the ${p.id} door`);
    for (const u of M.updrafts ?? []) if (y >= u.top && y <= u.bottom) assert.ok(Math.abs(u.x - p.x) >= DOOR_CLEAR + u.w / 2, `the foxfire crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && Math.abs((q.y ?? L.GY) - y) < 100) assert.ok(Math.abs(q.x - p.x) >= 200, `the ${q.id} and ${p.id} doors crowd each other`);
  }
});

test('the doors are painted, each joined both ways', () => {
  const ids = M.portals.map((p) => p.id).sort();
  assert.deepEqual(ids, ['carnival', 'sanctum', 'west']);
  const kinds = { west: 'path', carnival: 'road', sanctum: 'shrine' };
  for (const p of M.portals) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'shrine', `${p.to}'s ${p.toPortal} leads back to the shrine path`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the shrine path's ${p.id}`);
    if (p.id !== 'sanctum') assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.equal(at('west').to, 'ruins');
  assert.equal(at('carnival').to, 'carnival_gate');
  assert.equal(at('sanctum').to, 'sanctum');
  // the path in at the hill's foot; the shrine and the Carnival road on the summit
  const summit = Math.min(...L.FLATS.map((f) => f[2]));
  assert.equal(at('west').y, L.GY);
  assert.equal(at('carnival').y, summit);
  assert.equal(at('sanctum').y, summit);
});

test('what the game needs here survived the remake', () => {
  // the shrine visits: the summit is a real floor you stand on above their line
  const summit = Math.min(...L.FLATS.map((f) => f[2]));
  const visits = [];
  for (const q of Object.values(QUESTS)) for (const o of q.objectives ?? []) if (o.type === 'visit' && o.map === 'shrine' && o.above != null) visits.push([q.id, o.above]);
  for (const [id, above] of visits) assert.ok(summit <= above, `the summit is below ${id}'s line (${above})`);
  // every gathering spot on a floor
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  assert.ok(M.nodes.some((n) => n.pool?.shrine_plum), 'the shrine plum is still here');
  assert.ok(M.nodes.some((n) => n.night), 'the night flowers are still here');
  assert.ok(M.spirit && M.lamps.length >= 4);
  // the monsters: on floors, about the Twilight Ruins' per screen, both kinds, the plateau not herded
  const mobs = M.spawns.filter((s) => !s.respawn);
  assert.ok(mobs.length >= 14, `only ${mobs.length} monster points`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
  assert.ok(mobs.some((s) => s.mob === 'nekomata') && mobs.some((s) => s.mob === 'kitsunemiko'));
  assert.ok(mobs.filter((s) => s.y < L.TREE.y).length >= mobs.length / 2, 'at least half of them up the tree');
  const plateau = mobs.filter((s) => s.y === L.TREE.y);
  assert.ok(plateau.length <= (L.FLATS[1][1] - L.FLATS[1][0]) / 180, `${plateau.length} points on the plateau: they'd herd`);
  // the queen of the hill still roams it
  assert.ok(M.spawns.some((s) => s.mob === 'tamamo' && s.respawn && onFloor(s.x, s.y)));
});

test('nothing on the hill overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
  // nothing tall stands under a bough: the exchange's roof and sign and the reserves' sleeper clear of every bough
  for (const [o, half, h] of [[L.EXCHANGE, 108, 210], [L.RESERVES, HALF.reserves, 90], [L.GREATGATE, HALF.greatgate, 180]]) {
    for (const b of L.BOUGHS) {
      const under = o.x + half > b.x0 && o.x - half < b.x1 && b.y < o.y;
      if (under) assert.ok(o.y - h > b.y + 50, `something tall at ${o.x} pokes up through the bough at ${b.y}`);
    }
  }
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/shrinepath/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/shrinepath/${f}`, import.meta.url), 'utf8');
    for (const n of ['1605', '1140', '1680', '1060', '1750', '934', '1855', '2140', '2600', '3010', '1170', '2080', '1320', '1850', '1460', '2010']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `${f} still places something at ${n}`);
  }
});

test("the hill's states: the shrine's lanterns, bells and charm by the story; no wind before the finale, the wind back after", async () => {
  const { drawShrineStreet } = await import('../src/render/shrinepath/index.js');
  const map = { ...M };
  drawShrineStreet(null, map, { x: 0, y: 0 }, 640, 0, {});
  assert.equal(map.spWind, false);
  assert.equal(map.spLit, false);
  assert.equal(map.spOpen, false);
  drawShrineStreet(null, map, { x: 0, y: 0 }, 640, 0, { wind: true, shrineLit: true, bellsHung: true, sanctumOpen: true });
  assert.equal(map.spWind, true);
  assert.equal(map.spLit, true);
  assert.equal(map.spBells, true);
  assert.equal(map.spOpen, true);
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything the hill stands on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, swings, turns or lies on top of something else may be drawn
// whole.
test('everything the hill stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/shrinepath/index.js', import.meta.url), 'utf8');
  const ground = ['tunnelGate', 'greatMaple', 'boothBack', 'boothFront', 'reserves', 'greatGate', 'shrine', 'toro', 'foxStatue', 'pathDoor', 'roadDoor'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the hill and its summit wall are the floor itself, the stair is its own walking line, the crown hangs in the air, the vines
  // and lanterns hang, the vault door swings in its frame, the stamp and leaves lie on the counter, the rope and paper
  // zigzags and bells hang, the charm and bibs hang)
  const whole = new Set(['hill', 'wall', 'stair', 'crown', 'vine', 'vaultDoor', 'gateLantern', 'stamp', 'stampedLeaf', 'rope', 'shide', 'bells', 'charm', 'bib']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
