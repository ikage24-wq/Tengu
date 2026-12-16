// Serpent Springs (render/serpentsprings/, remade from scratch 2026-12-16, docs/remakes/serpent-springs.md): the tiles
// Grandma laid only show their colours when they're warm, so the cold-blooded Lamias have never read their bill. These
// hold it together: the warmth and the hot taps, the bill and the serpent on walls that are really there, every way up,
// the doors and their story, what the quests need, and every thing standing where its map says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { SPOTS } from '../src/data/fishing.js';
import { layoutOf, thingsOf, floorsUp, CELL, PIER } from '../src/render/serpentsprings/layout.js';
import { warmUp } from '../src/render/serpentsprings/heat.js';
import { wordWide } from '../src/render/serpentsprings/tiles.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.springs;
const L = layoutOf(M);
const near = (a, b, d = 3) => Math.abs(a - b) <= d;
const onFloor = (x, y) => near(y, L.GY) || M.platforms.some((p) => !p.lift && p.y === y && x >= p.x && x <= p.x + p.w);
const ART = new URL('../src/render/serpentsprings/', import.meta.url);

test('the cliff is all there, ledge by ledge', () => {
  assert.equal(M.look.painted, 'serpentsprings');
  for (const p of M.platforms) assert.ok(p.bare && M.underfoot[p.art], `the ledge at ${p.x},${p.y} has no look or no sound`);
  assert.deepEqual(M.zones.map((z) => z.name), ['Hot Spring Pools', 'The Tiled Terraces', 'The Grand Bath', 'Snowmelt Top']);
  assert.deepEqual(L.BATHS.map((b) => b.name), ['wash', 'rinse', 'milk', 'long', 'scrub', 'towels', 'own', 'bubble', 'grand']);
  for (const k of ['FOOT', 'FALLS', 'MURAL', 'SHOES', 'KIOSK', 'SCALE', 'SAUNA', 'DESK', 'BASKET', 'PARASOL', 'HOUSE', 'CHIMNEY', 'DUCK', 'GROUT', 'TRELLIS', 'SNOWLADY', 'PAIL', 'TUB', 'LIFT']) assert.ok(L[k], `${k} is gone`);
  assert.deepEqual(L.TAPS.map((t) => t.say), ['HOT', 'HOTTER', 'TOO HOT']);
});

const run = (map, from, to, cold = false) => { let H; for (let t = from; t <= to; t += 0.05) { map.clock = t; H = warmUp(map, L, t, cold); } return H; };
test('a hot tap warms every wall, then the colours go cold again', () => {
  for (let i = 0; i < L.TAPS.length; i++) {
    const map = { ...M, clock: 0, live: undefined, springs: M.springs.map((s) => ({ ...s })) };
    assert.equal(run(map, 0, 1).hot, 0, 'the walls were warm before anybody touched a tap');
    map.springs[i].firedAt = 1;
    const far = Math.max(...L.WALLS.filter((w) => w.kind !== 'ground').flatMap((w) => [w.x0, w.x1].map((x) => Math.hypot(x - L.TAPS[i].x, w.y0 - L.TAPS[i].floor))));
    assert.ok(run(map, 1.05, 8).taps[i] > Math.min(far, 2900), `${L.TAPS[i].say} does not reach every wall`);
    assert.equal(run(map, 8.05, 30).hot, 0, 'the walls never cool');
  }
});
test('while the heart is stolen a tap only warms the tiles beside it', () => {
  const map = { ...M, clock: 0, live: undefined, springs: M.springs.map((s) => ({ ...s })) };
  run(map, 0, 1, true);
  map.springs[0].firedAt = 1;
  for (let t = 1; t < 8; t += 0.5) assert.ok(run(map, t, t + 0.45, true).hot < 0.2, 'the whole cliff still warms');
});

test('every line of the bill fits its wall, off the serpent and out of the spills', () => {
  for (const b of L.BILLS) {
    const w = wordWide(b.say) * CELL;
    const wall = L.WALLS.find((q) => (q.kind === 'face' || q.kind === 'ground') && q.y === b.y && b.x >= q.x0 && b.x + w <= q.x1);
    assert.ok(wall, `"${b.say}" runs off its wall`);
    for (const p of L.PIERS) if (b.y >= p.top && b.y < p.bottom) assert.ok(b.x > p.x + PIER - 12 || b.x + w < p.x - PIER + 12, `the serpent lies over "${b.say}"`);
    for (const s of L.SPILLS) if (s.y0 <= b.y && s.y1 > b.y + 20) assert.ok(s.x + s.w / 2 < b.x || s.x - s.w / 2 > b.x + w, `water runs down over "${b.say}"`);
  }
  assert.deepEqual(L.BILLS.map((b) => b.say), ['DEAR LAMIAS,', 'BATHS 9000', 'MILK: 412', 'TOWELS.', 'SINGING', '"LA"!', 'TOTAL DUE:']);
});
test('the serpent lies on tiled walls all the way from his tail in the yard to his head on the mural', () => {
  for (let i = 1; i < L.SPINE.length; i++) {
    const [[ax, ay], [bx, by]] = [L.SPINE[i - 1], L.SPINE[i]];
    assert.ok(ax === bx || ay === by, 'he bends where no wall bends');
    for (let u = 0; u <= 1; u += 0.05) {
      const [x, y] = [ax + (bx - ax) * u, ay + (by - ay) * u];
      assert.ok(L.WALLS.some((w) => x >= w.x0 && x <= w.x1 && y >= w.y0 - 20 && y <= w.y1 + 20), `no wall under him at ${Math.round(x)},${Math.round(y)}`);
    }
  }
});

test('every spill runs from one bath into water or onto a floor below', () => {
  for (const s of L.SPILLS) {
    const from = L.BASINS.find((b) => b.y === s.y0 && s.x > b.x0 && s.x < b.x1) ?? L.BATHS.find((b) => b.y === s.y0 && s.x > b.x0 && s.x < b.x1);
    assert.ok(from, `the spill at ${s.x} comes from nothing`);
    assert.ok(onFloor(s.x, s.y1), `the spill at ${s.x} lands on nothing`);
  }
});

test('every climb goes from a floor to a floor; the taps, the bubbles and the pail take you where they should', () => {
  for (const r of M.ropes) assert.ok(onFloor(r.x, r.bottom) && onFloor(r.x, r.top), `the ladder at ${r.x} leads nowhere`);
  const lands = { HOT: 1730, HOTTER: 1204, 'TOO HOT': 372 };
  for (const t of L.TAPS) {
    const y = lands[t.say];
    assert.ok(t.y - t.up < y - 14, `${t.say} does not throw you over its ledge`);
    assert.ok(floorsUp(L).some((f) => f.y === y && t.x > f.x0 - 60 && t.x < f.x1 + 60), `nothing to land on over ${t.say}`);
  }
  const D = L.LIFT;
  assert.ok(onFloor(D.x, D.bottom) && floorsUp(L).some((f) => f.y > D.top && f.y < D.top + 60 && D.x >= f.x0 && D.x <= f.x1), 'the bubbles drop you');
  const p = L.PAIL;
  const beside = (y) => [...floorsUp(L), { x0: 0, x1: L.WIDTH, y: L.GY }].some((f) => near(f.y, y, 50) && f.x0 - p.x1 < 60 && p.x0 - f.x1 < 60);
  assert.ok(beside(p.y) && beside(p.y + p.lift.dy), 'the pail stops beside nothing');
});

test('the doors: each joined both ways, its own arch, on a floor, with room round it', () => {
  assert.deepEqual(L.DOORS.map((d) => [d.id, d.kind]).sort(), [['east', 'peak'], ['grotto', 'grotto'], ['volcano', 'candy'], ['west', 'cave']]);
  for (const p of M.portals) {
    const back = MAPS[p.to].portals.find((q) => q.id === p.toPortal);
    assert.ok(back && back.to === 'springs' && back.toPortal === p.id, `${p.to} does not lead back to ${p.id}`);
    assert.ok(onFloor(p.x, p.y), `the ${p.id} door stands on nothing`);
    for (const t of thingsOf(M)) if (t.y === p.y && t.x !== p.x) assert.ok(t.x + t.x1 < p.x - 44 || t.x + t.x0 > p.x + 44, `${t.name} stands in the ${p.id} door`);
    for (const r of M.ropes) if (p.y >= r.top && p.y <= r.bottom) assert.ok(Math.abs(r.x - p.x) > 28, `a ladder crowds the ${p.id} door`);
  }
  assert.equal(L.DOORS.find((d) => d.id === 'grotto').x, L.FALLS.x, 'the rose arch is not behind the falls');
});

test('where the quests send you is all still here', () => {
  const top = Math.min(...M.platforms.map((p) => p.y));
  const high = Object.values(QUESTS).flatMap((q) => (q.objectives ?? []).filter((o) => o.type === 'visit' && o.map === 'springs' && o.above != null).map((o) => [q.id, o.above]));
  for (const [id, above] of high) assert.ok(top < above, `${id} visits above ${above}, where there is no floor`);
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x} is in the air`);
  assert.ok(M.nodes.some((n) => n.item === 'steam_ginger' || JSON.stringify(n).includes('steam_ginger')), 'the steam ginger is gone');
  for (const s of SPOTS.springs) {
    assert.ok(onFloor(s.x, s.y), 'the fishing place is in the air');
    assert.ok(!M.spawns.some((q) => q.y === s.y && q.x < L.OWN.x1), "a monster spoils Grandma's own bath");
  }
});

test('about three monsters to a screen, every kind, on floors, clear of the taps and the bubbles', () => {
  const mobs = M.spawns.filter((s) => !s.respawn);
  const per = (mobs.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(per >= 2.4 && per <= 3.6, `${per.toFixed(2)} monsters a screen`);
  for (const s of mobs) assert.ok(onFloor(s.x, s.y ?? L.GY), `a ${s.mob} starts in the air at ${s.x},${s.y}`);
  for (const k of ['lamiatrainee', 'lamia', 'shade', 'saunalamia', 'lamiamanager']) assert.ok(mobs.some((s) => s.mob === k), `no ${k}`);
});

test('nothing overlaps, floats or stands in a doorway, and every thing lives', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const t of thingsOf(M)) assert.ok(t.life, `${t.name} just stands there`);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(ART)) {
    if (f === 'layout.js' || f === 'back.js') continue; // (the far view is drawn in a space of its own)
    const code = fs.readFileSync(new URL(f, ART), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1').replace(/'[^'\n]*'/g, "''");
    const bad = [...code.matchAll(/(?<![\w#.$])[1-4]\d{3}(?![\w.%])/g)].map((m) => m[0]).filter((n) => n !== '1000');
    assert.deepEqual(bad, [], `render/serpentsprings/${f} holds a place of its own`);
  }
});
