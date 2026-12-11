// Painted Sky Garden (render/bottlegarden/, remade from scratch 2026-12-11 from the player's pick, draft C, "Bottle
// Garden", docs/remakes/sky-garden.md: a giant glass bottle lying on its side in the clouds, a whole little garden kept
// inside it; the cork popped half out and its string hanging to the cloud floor, the climb in through the neck; the
// skyward wind beside the base up onto the glass top, cloud steps on up to the Starlit Terrace and Rowan's watch box).
// Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the game draws.
// These hold it together: the bottle and its glass, the garden inside, every floor reachable, the quests' heights, the
// door rules, the doors joined both ways, what the game needs still there, the spawn rule, the lock, life and no
// position left as a number in the art.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { SPOTS } from '../src/data/fishing.js';
import { layoutOf, floorsOf, floorsUp, groundY, thingsOf, inBottle, DOOR_ROOM, DOOR_CLEAR, GLASS } from '../src/render/bottlegarden/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';
import { surfacesOf } from '../src/world/physics.js';
import { soilTop } from '../src/render/bottlegarden/pieces.js';

const M = MAPS.sky;
const L = layoutOf(M);
const B = L.BOTTLE;
const upAt = (x, y) => floorsUp(L).find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 && x <= f.x1) ?? null;
const onGround = (x, y) => Math.abs(groundY(L, x) - y) <= 1;
const onFloor = (x, y) => !!upAt(x, y) || onGround(x, y);
const floorAt = (x, y) => floorsOf(L).find(([a, b, fy]) => Math.abs(fy - y) <= 1 && x >= a && x <= b) ?? null;
const inPond = (x, y) => y === L.SOIL.y && x > L.SOIL.p0 && x < L.SOIL.p1;

test('the bottle lies on its side in the clouds: resting on them, its glass walls real, the cork half out of its mouth', () => {
  assert.equal(M.look.painted, 'bottlegarden');
  assert.ok(B && L.CORK && L.LABEL && L.TOP && L.SOIL && L.BANK && L.TERRACE, 'the bottle, its cork and label, the glass top, the garden, the terrace');
  for (const p of M.platforms) assert.ok(p.bare, `the floor at ${p.x},${p.y} is the garden's own (bare)`);
  assert.ok(B.x0 < B.body && B.body < B.x1 && B.top < B.n0 && B.n0 < B.n1 && B.n1 < B.bottom, 'base, body, shoulder, neck, in that order');
  assert.ok(B.bottom < L.GY - 200, 'it lies up in the clouds (on its cloud cradle), well over the cloud floor');
  // the glass top is a floor you walk on, and the cloud caught on the shoulder carries it on past the mouth
  assert.equal(L.TOP.y, B.top, 'you walk on the glass top');
  assert.ok(L.TOP.x0 <= B.x0 && L.TOP.c0 === B.body && L.TOP.c1 > B.x1, 'the glass top runs base to shoulder, the cloud on over the neck and out past the mouth');
  const top = M.platforms.find((p) => p.art === 'top');
  assert.ok(top.solid, "the glass top can't be dropped through");
  // the glass walls: the base end, and the bank heaped up against the shoulder (you walk in and out through the neck)
  assert.deepEqual(M.walls.map((w) => w.x), [B.x0 + 8, L.BANK.x0], 'walls at the base end and the bank');
  for (const w of M.walls) assert.ok(w.top < L.SOIL.y && w.bottom > L.SOIL.y, `the wall at ${w.x} stands across the garden's floor`);
  assert.ok(M.platforms.find((p) => p.art === 'bank').solid, "the bank (the neck's glass floor) can't be dropped through");
  // the neck's floor is the bank, straight out through the mouth; the cork sits in the mouth's upper half, out of the way
  assert.equal(L.BANK.x1, B.x1, 'the bank runs out to the mouth');
  assert.equal(L.BANK.y, B.n1 - GLASS.t, "the bank's floor at the neck is the glass's inside");
  assert.equal(L.CORK.x, B.x1);
  assert.ok(L.CORK.out > 60, 'the cork sticks well out of the mouth');
  assert.ok(L.LABEL.x > B.body && L.LABEL.x < B.x1 - 100, 'the label is on the neck, clear of the cork');
});

test('the garden inside: the soil floor, the round hill, the pond, the bank, the bough and the driftwood, all in the glass', () => {
  const S = L.SOIL;
  assert.ok(S.x0 >= B.x0 + GLASS.t && S.x1 === L.BANK.x0, 'the soil floor runs from the base glass to the bank');
  for (const f of [S, ...L.HILLS, ...L.MOSS, L.BANK]) {
    for (const x of [f.x0 + 4, (f.x0 + f.x1) / 2, Math.min(f.x1, B.x1) - 4]) assert.ok(inBottle(L, x, f.y - 2), `the floor at ${f.x0},${f.y} is inside the glass at ${x}`);
  }
  assert.ok(S.p0 > S.x0 + 200 && S.p1 < S.x1 - 200, 'the pond sunk in the soil, dry floor both sides');
  assert.equal(L.BOUGHS.length, 1, "one mossy ledge is the big tree's bough");
  assert.ok(L.BOUGHS[0].tree.big, 'off the big tree');
  assert.equal(L.DRIFTS.length, 1, 'the other is the driftwood limb');
  const d = L.DRIFTS[0];
  assert.ok(d.foot.y === L.BANK.y && d.foot.x - 36 >= L.BANK.x0, 'its root stands on the bank, not over its edge');
  assert.ok(L.TREES.length === 3 && L.TREES.every((t) => inBottle(L, t.x, t.y - 4)), 'three round trees, all in the bottle');
  assert.ok(L.RAIN && inBottle(L, L.RAIN.x - L.RAIN.dx - 60, L.RAIN.y) && inBottle(L, L.RAIN.x + L.RAIN.dx + 60, L.RAIN.y), 'the rain cloud drifts inside the glass');
  assert.ok(L.NOTE.y === L.BANK.y, 'WATER ME on the bank');
});

test('you walk on the soil as it is painted: up and over the round hill, and never down through it out of the bottle', () => {
  const soil = M.platforms.find((p) => p.art === 'soil');
  assert.ok(soil.solid, 'the soil is solid: no dropping through the glass floor');
  assert.ok(soil.pts && soil.pts[0][0] === soil.x && soil.pts[soil.pts.length - 1][0] === soil.x + soil.w, 'its walking line runs its whole length');
  const surf = surfacesOf(M).find((s) => s.pts === soil.pts);
  for (let x = soil.x; x < L.BANK.x0; x += 4) assert.ok(Math.abs(surf.yAt(x) - soilTop(L, x)) <= 2, `the walking line keeps to the painted soil at ${x}`);
  for (const h of M.platforms.filter((p) => p.art === 'hill')) assert.equal(h.walk, false, 'the hill is drawn, not a second ledge on top of the soil');
  assert.ok(!surfacesOf(M).some((s) => !s.pts && s.y === L.HILLS[0].y && s.x1 === L.HILLS[0].x0), 'no flat ledge doubled over the hill');
});

test('every floor is reachable from the cloud floor: the string in through the neck, the skyward wind, the steps', () => {
  assert.equal(M.look.ropes, 'painted');
  const [sx, stop, sbot] = L.STRING;
  assert.equal(sbot, L.GY, 'the string hangs to the cloud floor');
  assert.equal(stop, L.BANK.y, 'and up to the neck floor');
  assert.ok(sx > B.x1 && sx - B.x1 <= 16, 'just past the mouth');
  for (const r of M.ropes) {
    assert.ok(upAt(r.x, r.top) || floorsUp(L).some((f) => Math.abs(f.y - r.top) <= 1 && (Math.abs(r.x - f.x0) <= 16 || Math.abs(r.x - f.x1) <= 16)), `the climb at ${r.x} reaches no floor at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} hangs in the air at ${r.bottom}`);
  }
  const JUMP = 90;
  const SIDE = 44;
  const foot = L.FLATS.map(([x0, x1, y]) => ({ x0, x1, y }));
  const span = (f) => (f.drift ? { ...f, x1: f.x1 + Math.max(0, f.drift.dx) } : f);
  const nodes = [...floorsUp(L).map(span), ...foot];
  const near = (x, y) => nodes.find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 - 16 && x <= f.x1 + 16);
  const under = (x, y) => nodes.filter((f) => f.y > y && x >= f.x0 && x <= f.x1).sort((p, q) => p.y - q.y)[0];
  const ways = new Map(nodes.map((f) => [f, new Set()]));
  const link = (f, g) => f && g && f !== g && ways.get(f).add(g);
  for (const r of M.ropes) {
    link(near(r.x, r.top), near(r.x, r.bottom));
    link(near(r.x, r.bottom), near(r.x, r.top));
  }
  // (a gust lifts you to its top; you steer off it sideways onto any floor it passes or that's beside it)
  for (const W of L.LIFTS) for (const f of nodes) if (f.y > W.top + 8 && f.y < W.bottom && W.x + W.w / 2 + SIDE >= f.x0 && W.x - W.w / 2 - SIDE <= f.x1) link(near(W.x, W.bottom), f);
  // (the glass stops a walker walking or dropping through it: no way off a floor's end across a wall)
  const glassy = (x, y0, y1) => M.walls.some((w) => Math.min(y0, y1) > w.top - 1 && Math.min(y0, y1) <= w.bottom && Math.abs(x - w.x) <= 10);
  for (const f of nodes) {
    for (const x of [f.x0 - 2, f.x1 + 2]) {
      const g = under(x, f.y);
      if (g && !glassy(x, f.y, g.y) && !(f.y === L.TOP.y && x > f.x0 && x < f.x1)) link(f, g);
    }
    for (const g of nodes) if (g.y <= f.y && f.y - g.y <= JUMP && (Math.abs(g.x0 - f.x1) <= SIDE || Math.abs(g.x1 - f.x0) <= SIDE || (g.x0 < f.x1 && g.x1 > f.x0))) link(f, g);
  }
  for (const f of foot) for (const g of foot) link(f, g);
  const seen = new Set(foot);
  const todo = [...foot];
  while (todo.length) for (const g of ways.get(todo.pop())) if (!seen.has(g)) {
    seen.add(g);
    todo.push(g);
  }
  for (const f of nodes) assert.ok(seen.has(f), `no way up onto the floor at ${f.x0},${f.y}`);
  const [west, east] = L.LIFTS;
  assert.ok(L.LIFTS.length === 2 && L.LIFTS.every((W) => W.bottom === L.GY), 'two skyward gusts off the cloud floor');
  assert.ok(west.top < L.TOP.y - 8 && west.x + west.w / 2 < B.x0, 'one beside the base, up over the glass top');
  const step = L.STEPS.find((f) => !f.drift);
  assert.ok(east.x - east.w / 2 > L.STRING[0] && east.top < step.y - 8 && east.x > step.x0 && east.x < step.x1, 'one past the string, up to the first cloud step');
});

test('the quests\' heights: the Starlit Terrace for Rowan, the high steps and the terrace over the glass top', () => {
  const visits = Object.values(QUESTS).filter((q) => (q.objectives ?? []).some((o) => o.type === 'visit' && o.map === 'sky'));
  assert.ok(visits.length >= 3, 'the story and the quests still come here');
  for (const q of visits) for (const o of q.objectives) {
    if (o.type !== 'visit' || o.map !== 'sky' || o.above == null) continue;
    assert.ok(floorsUp(L).some((f) => f.y < o.above), `${q.id}: something stands above ${o.above}`);
    assert.ok(L.TOP.y >= o.above, `${q.id}: the glass top (${L.TOP.y}) shouldn't count as above ${o.above}`);
  }
  assert.ok(L.TERRACE.y < 360 && L.BOX.y === L.TERRACE.y, "Rowan's watch box on the terrace, above 360");
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const fl = floorAt(p.x, y);
    assert.ok(fl, `the ${p.id} door at ${p.x},${y} stands on no floor`);
    if (p.x >= DOOR_ROOM) assert.ok(p.x - fl[0] >= DOOR_ROOM, `the ${p.id} door has no room on its west side (${p.x - fl[0]})`);
    if (p.x <= L.WIDTH - DOOR_ROOM) assert.ok(fl[1] - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side (${fl[1] - p.x})`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb at ${r.x} crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && (q.y ?? L.GY) === y) assert.ok(Math.abs(q.x - p.x) >= DOOR_CLEAR * 2, `the ${q.id} door crowds the ${p.id} door`);
  }
});

test('the doors are painted, each joined both ways', () => {
  const kinds = { west: 'cave', theatre: 'theatre', peak: 'peak', starfall: 'starfall' };
  assert.deepEqual(M.portals.map((p) => p.id).sort(), Object.keys(kinds).sort());
  for (const p of M.portals) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'sky', `${p.to}'s ${p.toPortal} leads back to the garden`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the garden's ${p.id}`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
  }
  assert.equal(M.portals.find((p) => p.id === 'starfall').y, L.TERRACE.y, 'Starfall Heights from the terrace');
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.name, 'Sky Garden');
  assert.equal(M.town, 'grove');
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  for (const k of ['fruit', 'wood', 'fiber', 'herb']) assert.ok(M.nodes.some((n) => n.kind === k), `no ${k} spot`);
  assert.ok(M.nodes.some((n) => n.night), 'a night-only spot');
  const spot = SPOTS.sky?.[0];
  assert.ok(spot && L.DOCK && spot.y === L.DOCK.y && spot.x >= L.DOCK.x0 && spot.x <= L.DOCK.x1, 'you fish off the dock');
  assert.ok(spot.bx > L.GAP.x0 && spot.bx < L.GAP.x1, 'into the gap in the clouds');
  assert.ok(M.spirit && M.lamps.length >= 5);
  assert.deepEqual((M.zones ?? []).map((z) => z.name), ['Cloud Meadows', 'Windsock Roost', 'Starlit Terrace']);
  assert.ok(M.habitats.marimo && M.habitats.glasssnail && M.habitats.starspirit);
  assert.ok(M.habitats.marimo.home.x >= L.SOIL.p0 && M.habitats.marimo.home.x <= L.SOIL.p1, 'the Marimos are at home in the pond');
});

test('the spawn rule puts every monster on a floor, about three to a screen, from the clouds to the terrace', () => {
  assert.ok(M.spawnRule, 'the monsters are spread by the spawn rule');
  const perScreen = (M.spawns.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(perScreen >= 2.4 && perScreen <= 3.4, `${perScreen.toFixed(2)} monsters a screen`);
  for (const s of M.spawns) {
    assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
    assert.ok(!inPond(s.x, s.y), `a ${s.mob} spawns in the pond at ${s.x}`);
    assert.ok(!L.STEPS.some((f) => f.y === s.y), `a ${s.mob} on a cloud step`);
  }
  for (const k of ['marimo', 'glasssnail', 'starspirit']) assert.ok(M.spawns.some((s) => s.mob === k), `no ${k}`);
  assert.ok(M.spawns.some((s) => s.y === L.GY), 'monsters on the cloud floor');
  assert.ok(M.spawns.some((s) => s.y === L.TOP.y && s.mob === 'glasssnail'), 'glass snails polishing the glass top');
  assert.ok(M.spawns.some((s) => s.y === L.SOIL.y), 'marimos in the garden');
  assert.ok(M.spawns.some((s) => s.y === L.TERRACE.y), 'star spirits on the terrace');
});

test('nothing in the garden overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  assert.ok(L.LOCKS.length >= 7, 'every standing prop goes through the lock');
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
});

test('every thing on a floor says what it is and how it lives', () => {
  const things = thingsOf(M);
  assert.ok(things.length >= 12);
  for (const t of things) {
    assert.ok(t.name && t.life && t.life.length > 20, `${t.name ?? 'a thing'} at ${t.x},${t.y} has no life of its own`);
    assert.ok(onFloor(t.x, t.y), `${t.name} at ${t.x},${t.y} stands on no floor`);
  }
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  const places = new Set();
  const add = (...ns) => ns.forEach((n) => Number.isFinite(n) && n >= 300 && places.add(String(n)));
  for (const p of M.platforms) add(p.x, p.y, p.x + p.w, ...(p.pond ?? []), ...(p.cloud ?? []), p.neck);
  for (const r of M.ropes) add(r.x, r.top, r.bottom);
  for (const s of M.scenery) add(s.x, s.y, s.x0, s.x1, s.top, s.bottom, s.body, ...(s.neck ?? []));
  for (const p of M.portals) add(p.x, p.y);
  for (const l of M.lamps) add(l.x, l.y);
  for (const n of M.nodes) add(n.x);
  for (const w of M.walls) add(w.x, w.top, w.bottom);
  add(M.width, M.groundY, M.height, M.water[0].x1, M.water[0].x2, M.water[0].y);
  assert.ok(places.size >= 50);
  for (const f of fs.readdirSync(new URL('../src/render/bottlegarden/', import.meta.url))) {
    if (f === 'layout.js' || f === 'back.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/bottlegarden/${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    for (const n of places) {
      if (TILE_SIZES[f]?.includes(n)) continue;
      assert.ok(!new RegExp(`(?<![.\\w#])${n}(?![.\\w])`).test(src), `${f} still places something at ${n}`);
    }
  }
});
// (how long a painted stretch of the cloud floor is: a size of a picture, not a place)
const TILE_SIZES = { 'pieces.js': ['700'] };

test('the street hook hands the painter who is walking, so things stir as you pass', async () => {
  const { drawBottleStreet } = await import('../src/render/bottlegarden/index.js');
  const map = { ...M };
  drawBottleStreet(null, map, { x: 0, y: 0 }, 640, 0, {});
  assert.equal(map.fpYou, null);
  assert.deepEqual(map.fpMobs, []);
  drawBottleStreet(null, map, { x: 0, y: 0 }, 640, 0, { x: 300, y: L.GY, mobs: [{ x: 500, y: L.GY, hp: 10 }, { x: 600, y: L.GY, hp: 0 }, { x: 700, y: 900, hp: 5, def: { fly: true } }] });
  assert.deepEqual(map.fpYou, { x: 300, y: L.GY });
  assert.deepEqual(map.fpMobs, [{ x: 500, y: L.GY }], 'the living walkers stir the things they pass');
  const town = fs.readFileSync(new URL('../src/render/town.js', import.meta.url), 'utf8');
  assert.ok(town.includes('drawBottleStreet('), 'the game calls the street hook');
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything standing on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, floats or is a floor itself may be drawn whole.
test('everything the garden stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/bottlegarden/index.js', import.meta.url), 'utf8');
  const ground = ['drift', 'tree', 'note', 'sockPole', 'booth', 'caveDoor', 'theatreDoor', 'peakDoor', 'starDoor', 'sign', 'dock'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the bottle, its glass, the soil, the clouds, the floor (its fishing gap in it), the steps and the terrace
  // are the glass, earth and cloud themselves; the bough grows out of its tree's trunk; the vines, the string, the jar
  // and the lanterns hang; the cork sits in the mouth; the label is stuck on the glass; the sock and the pennant fly
  // from their planted pole and booth)
  const whole = new Set(['cradle', 'bottle', 'label', 'soil', 'bough', 'vine', 'string', 'cork', 'jar', 'shoulderCloud', 'sock', 'ground', 'step', 'terrace', 'pennant', 'lantern', 'glassFront']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});

// What's underfoot (audio/listen.js groundOf): inside the bottle the soil, the moss ledges and the bank are earth; its top
// is glass but where the cloud lies on it; the dock is wood; the cloud floor, the steps and the terrace are cloud.
test('footsteps: earth in the garden, glass on the bottle, cloud outside', async () => {
  await import('../src/world/world.js');
  const { groundOf } = await import('../src/audio/listen.js');
  const { surfacesOf } = await import('../src/world/physics.js');
  const map = MAPS.sky;
  const on = (x, y) => groundOf({ map, body: { x, y, surface: surfacesOf(map).find((s) => x >= s.x1 && x <= s.x2 && Math.abs(s.yAt(x) - y) < 2) } });
  assert.equal(on(100, map.groundY), 'cloud');
  const want = { soil: 'grass', moss: 'grass', bank: 'grass', dock: 'wood', step: 'cloud', terrace: 'cloud' };
  for (const p of map.platforms) {
    if (p.walk === false || p.drift || !want[p.art]) continue;
    const x = p.x + p.w / 2;
    const y = p.pts ? surfacesOf(map).find((s) => s.pts === p.pts).yAt(x) : p.y;
    assert.equal(on(x, y), want[p.art], `${p.art} at ${p.x}, ${p.y}`);
  }
  const top = map.platforms.find((p) => p.art === 'top');
  assert.equal(on(top.x + 20, top.y), 'crystal', 'the glass top');
  assert.equal(on((top.cloud[0] + top.cloud[1]) / 2, top.y), 'cloud', 'the cloud lying on it');
});

test("the Glass Snail's Slick Slide slows you for a moment (a slow, never a stun), its other moves don't", async () => {
  const { MOBS } = await import('../src/data/mobs.js');
  const { slickHit, updateMob, SLICK } = await import('../src/world/mobs.js');
  const def = MOBS.glasssnail;
  assert.equal(def.slick?.move, 'slickSlide');
  assert.ok(SLICK.pace > 0.5 && SLICK.pace < 1 && SLICK.secs <= 3, 'a light, short slow');
  const m = { def, uid: 0, hp: 1, x: 0, y: 0 };
  try { updateMob(m, { x: 999, y: 999 }, 0, 0); } catch {}
  assert.ok(def.moves.includes(m.move), 'its painter is handed the move from the start');
  const seen = new Set();
  for (let i = 0; i < 6; i++) {
    const body = {};
    const was = m.move;
    slickHit(m, body, 10);
    seen.add(was);
    assert.equal(body.slickUntil === 10 + SLICK.secs, was === 'slickSlide', `${was} ${body.slickUntil ? 'slowed' : 'did not slow'} you`);
  }
  assert.equal(seen.size, def.moves.length, 'it goes round all its moves');
});
