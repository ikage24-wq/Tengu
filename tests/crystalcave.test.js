// Painted Crystal Cave (render/crystalcave/, remade from scratch 2026-12-07, docs/remakes/crystal-cave.md, "A, Lights,
// Please": Prismaris is scared of the dark, so he catches the one sunbeam falling through the crack in the roof with a
// great prism and bounces it down the cave with three giant mirrors to his Dark Throne's door; the floors follow it).
// Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the game
// draws. These hold the cave together: the beam from the prism through the mirrors in their order to his door, only
// ever through the clear crystal bridges, every ladder from a floor to a floor and every floor reachable, the door
// rules, the doors joined both ways, what the game needs still there, the cave's states and no position left as a
// number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, floorsOf, floorsUp, groundY, beamCrossings, DOOR_ROOM, DOOR_CLEAR, MIRROR, PRISM as PR, SLOT } from '../src/render/crystalcave/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';
import { undersideAt } from '../src/render/crystalcave/pieces.js';

const M = MAPS.cave;
const L = layoutOf(M);
// a floor at (x, y): a ledge's or a bridge's top, or the dry ground (never the lake's bed)
const upAt = (x, y) => floorsUp(L).find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 && x <= f.x1) ?? null;
const onGround = (x, y) => Math.abs(groundY(L, x) - y) <= 1 && !(L.LAKE && x > L.LAKE.x0 && x < L.LAKE.x1);
const onFloor = (x, y) => !!upAt(x, y) || onGround(x, y);
const floorAt = (x, y) => floorsOf(L).find(([a, b, fy]) => Math.abs(fy - y) <= 1 && x >= a && x <= b) ?? null;

test('the cave is all there: the crack and its prism, three mirrors, the bridges, the lake, his door', () => {
  assert.equal(M.look.painted, 'crystalcave');
  assert.ok(L.PRISM && L.CRACK && L.DARK && L.LAKE && L.LOUNGERS, 'the prism, the crack, the Dark Throne door, the lake, the loungers');
  assert.deepEqual(L.MIRRORS.map((m) => m.n), [1, 2, 3], 'three mirrors, numbered');
  for (const p of M.platforms) assert.ok(p.bare, `the floor at ${p.x},${p.y} is the cave's own (bare)`);
  assert.ok(L.BRIDGES.length >= 3, 'clear crystal bridges across the middle');
  // the prism hangs in the crack's mouth (from its bracket on the west rock), its point well over the heads on the
  // Skylight Ledge under it
  assert.ok(L.PRISM.x > L.CRACK.x0 && L.PRISM.x < L.CRACK.x1 && Math.abs(L.PRISM.y - L.ROOF) < 40, "the prism hangs in the crack's mouth");
  assert.ok(L.PRISM.y + PR.r < L.TOP - 70, 'the prism hangs over your head');
  // every mirror stands on a floor
  for (const m of L.MIRRORS) assert.ok(onFloor(m.x, m.y), `mirror ${m.n} stands on no floor at ${m.x},${m.y}`);
  // the loungers in the daylight under the crack, on the Skylight Ledge
  assert.ok(L.LOUNGERS.x > L.CRACK.x0 && L.LOUNGERS.x < L.CRACK.x1 && L.LOUNGERS.y === L.TOP, 'the loungers lie in the daylight under the crack');
  // the lake: the jetty at its bank, the floe on it
  assert.ok(L.JETTY && L.JETTY.x1 > L.LAKE.x0 && L.JETTY.x0 < L.LAKE.x0 + 10, 'the jetty runs out over the lake from its bank');
  for (const f of L.FLOES) {
    const [a, b] = [f.x, f.x + f.w + (f.drift?.dx ?? 0)];
    assert.ok(a > L.LAKE.x0 && b < L.LAKE.x1, 'the floe stays on the lake all its drift');
  }
});

test('the sunbeam runs from the prism through every mirror in turn to his door, only ever through crystal', () => {
  const B = L.BEAM;
  assert.ok(B, 'there is a beam');
  assert.equal(B.segs.length, L.MIRRORS.length + 1, 'prism to mirror 1, mirror to mirror, mirror 3 to the door');
  // it starts at the prism and ends in the door's light window
  assert.ok(Math.hypot(B.pts[0][0] - L.PRISM.x, B.pts[0][1] - L.PRISM.y) < 60, 'it leaves the prism');
  const [ex, ey] = B.pts[B.pts.length - 1];
  assert.deepEqual([ex, ey], [L.DARK.x, L.DARK.y - SLOT], "it ends in the Dark Throne's window");
  // each mirror's glass is where the beam turns, and the floors follow it down: each stop lower than the last
  L.MIRRORS.forEach((m, i) => assert.deepEqual(B.pts[i + 1], [m.x, m.y - MIRROR.h], `the beam turns at mirror ${m.n}'s glass`));
  for (let i = 1; i < B.pts.length; i++) assert.ok(B.pts[i][1] > B.pts[i - 1][1], 'the beam always goes down the cave');
  // it zig-zags: each stretch crosses the cave the other way
  for (let i = 1; i < B.segs.length; i++) {
    const d0 = Math.sign(B.segs[i - 1].b[0] - B.segs[i - 1].a[0]);
    const d1 = Math.sign(B.segs[i].b[0] - B.segs[i].a[0]);
    assert.notEqual(d0, d1, `stretch ${i + 1} turns back across the cave`);
  }
  // the glass faces halfway between where the light comes from and where it goes (a true bounce)
  for (const [i, t] of B.mirrors.entries()) {
    const [x, y] = B.pts[i + 1];
    const u = [B.pts[i][0] - x, B.pts[i][1] - y];
    const v = [B.pts[i + 2][0] - x, B.pts[i + 2][1] - y];
    const ang = (p) => Math.acos((p[0] * t.n[0] + p[1] * t.n[1]) / Math.hypot(...p));
    assert.ok(Math.abs(ang(u) - ang(v)) < 1e-6, `mirror ${i + 1}'s glass bounces it true`);
  }
  // it never runs through the roof or its stalactites (out of the crack it's in the open air at once)
  for (const s of B.segs) for (let x = Math.min(s.a[0], s.b[0]); x <= Math.max(s.a[0], s.b[0]); x += 2) {
    if (x > L.CRACK.x0 && x < L.CRACK.x1) continue;
    const y = s.a[1] + ((s.b[1] - s.a[1]) * (x - s.a[0])) / (s.b[0] - s.a[0]);
    assert.ok(y > undersideAt(L, x) + 14, `the beam runs through the roof at ${x}`);
  }
  // only the clear crystal bridges stand in its way: never a rock ledge
  for (const c of beamCrossings(L)) assert.ok(L.BRIDGES.some((b) => b.x0 === c.f.x0 && b.y === c.f.y), `the beam goes through the rock ledge at ${c.f.x0},${c.f.y}`);
  // and nobody's climb runs through it (but at a ladder's very foot, where you walk through it anyway: on the
  // Mirror Galleries' east tip the beam skims the floor, which is what the MIND THE BEAM sign there is for)
  for (const s of B.segs) for (const [x, t, b] of L.LADDERS) {
    if (x <= Math.min(s.a[0], s.b[0]) || x >= Math.max(s.a[0], s.b[0])) continue;
    const y = s.a[1] + ((s.b[1] - s.a[1]) * (x - s.a[0])) / (s.b[0] - s.a[0]);
    assert.ok(y < t - 12 || y > b - 30, `the ladder at ${x} runs through the beam`);
  }
  // where it skims a rock floor, a MIND THE BEAM sign stands by it (into a crystal bridge it just goes in, by the
  // PLEASE DO NOT BLOCK THE LIGHT sign)
  for (const s of B.segs) for (const f of L.LEDGES) for (let x = Math.max(f.x0, Math.min(s.a[0], s.b[0])); x <= Math.min(f.x1, Math.max(s.a[0], s.b[0])); x += 4) {
    const y = s.a[1] + ((s.b[1] - s.a[1]) * (x - s.a[0])) / (s.b[0] - s.a[0]);
    if (y < f.y - 4 && y > f.y - 60) {
      assert.ok(L.SIGNS.some((g) => g.say === 'mind' && g.y === f.y && Math.abs(g.x - x) < 160), `the beam skims the floor at ${Math.round(x)},${f.y} with no sign to mind it`);
      break;
    }
  }
});

test('every ladder starts on a floor and ends on a floor; every floor can be reached', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(r.ladder, 'the cave is climbed by ladders');
    assert.ok(upAt(r.x, r.top), `the ladder at ${r.x} leans on no floor at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the ladder at ${r.x} stands in the air at ${r.bottom}`);
    assert.ok(!floorsUp(L).some((f) => f.y > r.top && f.y < r.bottom && r.x >= f.x0 - 10 && r.x <= f.x1 + 10), `the ladder at ${r.x} runs through a floor`);
  }
  // the warm draught: from the floor it rises off, up past the Skylight Ledge's edge (Tora's draught going out)
  const D = L.DRAUGHT;
  assert.ok(D && onFloor(D.x, D.bottom), 'the draught rises off a floor');
  assert.ok(D.top < L.TOP && upAt(D.x, L.TOP), 'it carries you up onto the Skylight Ledge');
  // every floor can be reached from the bottom: up and down the ladders, up the draught, off a floor's end down onto
  // the one under it, or a hop up (at most a jump) onto a floor whose end meets yours
  const JUMP = 90;
  const nodes = [...floorsUp(L), ...L.FLATS.filter(([, , y]) => y === L.GY).map(([x0, x1, y]) => ({ x0, x1, y }))];
  const at = (x, y) => nodes.find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 - 1 && x <= f.x1 + 1);
  const under = (x, y) => nodes.filter((f) => f.y > y && x >= f.x0 && x <= f.x1).sort((p, q) => p.y - q.y)[0];
  const ways = new Map(nodes.map((f) => [f, new Set()]));
  const link = (f, g) => f && g && f !== g && ways.get(f).add(g);
  for (const [x, t, b] of L.LADDERS) {
    link(at(x, t), at(x, b));
    link(at(x, b), at(x, t));
  }
  link(at(D.x, D.bottom), at(D.x, L.TOP));
  for (const f of nodes) {
    for (const x of [f.x0 - 2, f.x1 + 2]) link(f, under(x, f.y));
    for (const g of nodes) if (g.y <= f.y && f.y - g.y <= JUMP && (Math.abs(g.x0 - f.x1) <= 24 || Math.abs(g.x1 - f.x0) <= 24 || (g.x0 < f.x1 && g.x1 > f.x0))) link(f, g);
  }
  // (the lake's two banks are one floor: the jetty, the floe and the far bank are each a hop, held below)
  const banks = nodes.filter((f) => f.y === L.GY);
  for (const f of banks) for (const g of banks) link(f, g);
  const seen = new Set(banks);
  const todo = [...banks];
  while (todo.length) for (const g of ways.get(todo.pop())) if (!seen.has(g)) {
    seen.add(g);
    todo.push(g);
  }
  for (const f of nodes) assert.ok(seen.has(f), `no way up onto the floor at ${f.x0},${f.y}`);
  // across the lake: the jetty, the floe, the far bank, each a hop
  const floe = L.FLOES[0];
  assert.ok(floe.x - L.JETTY.x1 <= 140, 'a hop from the jetty to the floe');
  assert.ok(L.LAKE.x1 - (floe.x + floe.w + floe.drift.dx) <= 140, 'a hop from the floe to the far bank');
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const fl = floorAt(p.x, y);
    assert.ok(fl, `the ${p.id} door at ${p.x},${y} stands on no floor`);
    const edgeW = p.x < DOOR_ROOM;
    const edgeE = p.x > L.WIDTH - DOOR_ROOM;
    if (!edgeW) assert.ok(p.x - fl[0] >= DOOR_ROOM, `the ${p.id} door has no room on its west side (${p.x - fl[0]})`);
    if (!edgeE) assert.ok(fl[1] - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side (${fl[1] - p.x})`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a ladder at ${r.x} crowds the ${p.id} door`);
    const D = L.DRAUGHT;
    if (D && (D.bottom === y || D.top <= y) && D.bottom >= y) assert.ok(Math.abs(D.x - p.x) >= DOOR_CLEAR + D.w / 2, `the draught crowds the ${p.id} door`);
  }
});

test('the doors are painted, each joined both ways', () => {
  const kinds = { west: 'road', east: 'crack', boss: 'oldthrone', springs: 'tunnel', nightthrone: 'darkthrone' };
  assert.deepEqual(M.portals.map((p) => p.id).sort(), Object.keys(kinds).sort());
  for (const p of M.portals) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    if (p.id === 'nightthrone') continue; // (the trial's arena sends you back by the story, not a door of its own)
    assert.equal(there.to, 'cave', `${p.to}'s ${p.toPortal} leads back to the cave`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the cave's ${p.id}`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.equal(at('west').to, 'tea');
  assert.equal(at('east').to, 'sky');
  // the floors follow the beam: up to the crack and the Sky Garden, down to the thrones and the turtles' lake
  assert.equal(at('east').y, L.TOP, 'the Sky Garden is up through the crack, off the top floor');
  assert.ok(at('east').x > L.CRACK.x0 && at('east').x < L.CRACK.x1, 'its ladder goes up through the crack');
  assert.equal(at('boss').y, L.GY, 'the old throne is at the bottom');
  assert.equal(at('nightthrone').y, L.GY, 'his Dark Throne is at the bottom, where the beam ends');
});

test('what the game needs here survived the remake', () => {
  // Tora's draught: the visit is up by the crack (above its height), on the Skylight Ledge
  for (const q of Object.values(QUESTS)) for (const o of q.objectives ?? []) if (o.type === 'visit' && o.map === 'cave') {
    assert.ok(o.above == null || L.TOP < o.above, `${q.id} visits above ${o.above}, where there is no floor`);
    if (o.above != null) assert.ok(L.DRAUGHT.top < o.above, 'the draught goes out up there');
  }
  // every gathering spot on a floor; truffles, ore with gems and the night mushrooms still here
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  assert.ok(M.nodes.some((n) => n.night), 'the night mushrooms are still here');
  assert.ok(M.spirit && M.lamps.length >= 6);
  // the zones by height: the Skylight Ledge up top, the Mirror Galleries, Turtle Lake at the bottom
  assert.deepEqual((M.zones ?? []).map((z) => z.name).sort(), ['Mirror Galleries', 'Skylight Ledge', 'Turtle Lake']);
  // the monsters: spread by the spawn rule (never placed by hand)
  assert.ok(M.spawnRule, 'the monsters are spread by the spawn rule');
  // Prismaris's doors stay shut until his part of the story
  assert.ok(M.portals.some((p) => p.id === 'boss') && M.portals.some((p) => p.id === 'nightthrone'));
});

test('the spawn rule puts every monster on a floor, about three to a screen, both kinds all the way down', () => {
  const mobs = M.spawns.filter((s) => !s.respawn);
  const perScreen = (mobs.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(perScreen >= 2.4 && perScreen <= 3.4, `${perScreen.toFixed(2)} monsters a screen`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
  for (const k of ['crystalslime', 'rockgolem']) assert.ok(mobs.some((s) => s.mob === k), `no ${k}`);
  // up by the crack, in the galleries and down by the lake
  assert.ok(mobs.some((s) => s.y === L.TOP), 'monsters up on the Skylight Ledge');
  assert.ok(mobs.some((s) => s.y === L.GY), 'monsters down by the lake');
  assert.ok(mobs.filter((s) => s.y < L.GY && s.y > L.TOP).length >= mobs.length / 3, 'most of them in the galleries between');
  // none in the draught's way, none on the jetty or the floe
  const D = L.DRAUGHT;
  for (const s of mobs) if (s.y === D.bottom || s.y === L.TOP) assert.ok(Math.abs(s.x - D.x) >= 50, `a ${s.mob} stands in the draught at ${s.x},${s.y}`);
});

test('nothing in the cave overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/crystalcave/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/crystalcave/${f}`, import.meta.url), 'utf8');
    for (const n of ['1880', '690', '1900', '600', '1560', '2380', '2540', '2260', '1676', '2400', '1060', '1210', '1790', '2060', '744', '1396', '960', '1080', '1340', '1600', '1620', '920', '840', '580', '320']) assert.ok(!new RegExp(`(?<![.\\w])${n}(?![.\\w])`).test(src), `${f} still places something at ${n}`);
  }
});

test("the cave's states: the beam out in Chapter 10, his nightlight after it", async () => {
  const { drawCaveStreet } = await import('../src/render/crystalcave/index.js');
  const map = { ...M };
  drawCaveStreet(null, map, { x: 0, y: 0 }, 640, 0, {});
  assert.equal(map.spDark, false);
  assert.equal(map.spNight, false);
  assert.equal(map.spYou, null);
  drawCaveStreet(null, map, { x: 0, y: 0 }, 640, 0, { x: 300, y: L.GY, caveDark: true, hour: 7.01 });
  assert.equal(map.spDark, true);
  assert.equal(map.spNight, false);
  assert.equal(map.spHour, 7.01);
  assert.deepEqual(map.spYou, { x: 300, y: L.GY });
  drawCaveStreet(null, map, { x: 0, y: 0 }, 640, 0, { nightLit: true });
  assert.equal(map.spDark, false);
  assert.equal(map.spNight, true);
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything standing on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, floats or is a floor itself may be drawn whole.
test('everything the cave stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/crystalcave/index.js', import.meta.url), 'utf8');
  const ground = ['column', 'ladder', 'cluster', 'mirrorStand', 'sign', 'loungers', 'jetty', 'roadDoor', 'springsDoor', 'crackDoor', 'oldThrone', 'darkThrone'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the walls, roof, ledges, bridges, ground and lake are the floors and the rock themselves; the prism
  // hangs in the crack; the mirror's glass turns on its stand; the floe floats)
  const whole = new Set(['wall', 'roof', 'ledge', 'bridge', 'ground', 'lake', 'prism', 'mirrorGlass', 'floe']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
