// Painted Windy Canyon (render/stonewind/, remade from scratch 2026-12-16, docs/remakes/windy-canyon.md): the windiest spot
// on the island, closed for wind, its rock the shape of it. Everything it paints is read from its map (layout.js), so these
// hold the map together: every ledge drawn as what it is and reachable the way a player does it, the doors joined both
// ways, what the game needs still there, and the wind that comes back with the story.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, thingsOf, BACK, DOOR_ROOM, DOOR_CLEAR } from '../src/render/stonewind/layout.js';
import { drawStoneStreet } from '../src/render/stonewind/index.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.canyon;
const L = layoutOf(M);
const lineY = (pts, x) => {
  const i = Math.max(1, pts.findIndex(([q]) => q >= x));
  const [a, b] = [pts[i - 1], pts[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
const yAt = (p, x) => (p.pts ? lineY(p.pts, x) : p.y);
const onFloor = (x, y) => Math.abs(L.groundY(x) - y) < 1 || M.platforms.some((p) => x >= p.x && x <= p.x + p.w && Math.abs(yAt(p, x) - y) < 3);
const ART = ['wave', 'cloud', 'devil', 'door', 'boat', 'band', 'bath', 'bed', 'kite', 'swirl', 'shelf'];

test('every ledge is painted as what it is, and stands on ground gentle enough to run on', () => {
  assert.equal(M.look.painted, 'stonewind');
  for (const p of M.platforms) {
    assert.ok(p.bare && ART.includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
    for (const pts of [p.pts ?? []]) for (let i = 1; i < pts.length; i++) assert.ok(Math.abs((pts[i][1] - pts[i - 1][1]) / (pts[i][0] - pts[i - 1][0])) <= 0.65, `too steep at ${pts[i][0]}`);
  }
  for (let i = 1; i < M.terrain.length; i++) assert.ok(Math.abs((M.terrain[i][1] - M.terrain[i - 1][1]) / (M.terrain[i][0] - M.terrain[i - 1][0])) <= 0.65);
});

test('the Tornado is as wide as each turn you stand on, and what it holds goes into it', () => {
  const cx = L.TORNADO.x;
  for (const b of L.BANDS) assert.ok(Math.abs(b.mid - cx) < 12, `the turn at ${b.y} is off to one side`);
  for (let i = 1; i < L.BANDS.length; i++) assert.ok(L.BANDS[i].w > L.BANDS[i - 1].w, 'it opens upward');
  for (const p of [L.BOAT, L.BATH, L.BED, L.DOOR]) {
    const under = L.BANDS.filter((b) => b.y > p.y).at(-1) ?? { y: L.GY, w: 110 };
    const over = L.BANDS.find((b) => b.y <= p.y);
    const half = (under.w + ((over.w - under.w) * (under.y - p.y)) / (under.y - over.y)) / 2;
    const near = Math.min(Math.abs(p.x - cx), Math.abs(p.x + p.w - cx));
    assert.ok(near <= half + 12, `${p.p.art} floats ${Math.round(near - half)} px off the rock`);
  }
});

test('both roads go all the way: no step higher or gap wider than a jump', () => {
  const step = (a, b) => {
    const gap = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), 0);
    assert.ok(gap <= 48, `${a.p.art} to ${b.p.art}: ${gap} px apart`);
    const up = (a.pts ? a.pts.at(-1)[1] : a.y) - b.y;
    assert.ok(up <= 88, `${a.p.art} to ${b.p.art}: ${up} px up`);
  };
  // the high road: up the wave, over the clouds and the dust devils, in at somebody's front door
  const [, c2, c3] = L.CLOUDS;
  const high = [L.CREST, c2, c3, ...L.DEVILS, L.DOOR, L.BANDS.at(-2)];
  for (let i = 1; i < high.length; i++) step(high[i - 1], high[i]);
  // the low road: boat, turn, bath, turn, bed, turn
  assert.ok(L.groundY(L.BOAT.mid) - L.BOAT.y <= 88);
  const low = [L.BOAT, L.BANDS[0], L.BATH, L.BANDS[1], L.BED];
  for (let i = 1; i < low.length; i++) step(low[i - 1], low[i]);
  // the bed throws you over the rim
  const bed = M.springs.find((s) => s.art === 'bed');
  assert.ok(bed.y - bed.up < L.BANDS.at(-1).y - 20, 'the bed throws you onto the top');
  const cl = M.springs.find((s) => s.art === 'cloud');
  assert.ok(cl.y - cl.up < c2.y - 20, 'the low cloud throws you up to the next');
  // the kite: near enough to both ends, and never a long wait
  const k = L.KITE;
  assert.ok(k.x - (L.BANDS.at(-1).x + L.BANDS.at(-1).w) <= 44);
  assert.ok(L.BACK.x - (k.x + k.p.drift.dx + k.w) <= 44);
  assert.ok(k.p.drift.period <= 16);
  // the horn's puff comes out over the bed
  assert.ok(L.PUFF.x === L.MACHINE.x && L.PUFF.top < L.BED.y - 80 && L.PUFF.x - (L.BED.x + L.BED.w) < 60);
  // the ladders, and between them the two ledges of the Swirl
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the ladder at ${r.x} leans on nothing`);
    assert.ok(onFloor(r.x, r.bottom) || L.groundY(r.x) - r.bottom < 40, `the ladder at ${r.x} ends in the air`);
  }
  step(L.SHELVES[0], L.SHELVES[1]);
});

test('the doors are painted, with room, each joined both ways', () => {
  const kinds = { south: ['meadow1', 'chimes'], north: ['crag', 'road'], hollow: ['hollow_gate', 'cave'] };
  assert.deepEqual(M.portals.map((p) => p.id).sort(), Object.keys(kinds).sort());
  for (const p of M.portals) {
    assert.equal(p.to, kinds[p.id][0]);
    assert.equal(p.art?.kind, kinds[p.id][1]);
    assert.ok(p.way && p.signed && p.wipe);
    assert.ok(onFloor(p.x, p.y), `${p.id} stands on no floor`);
    assert.ok(p.x >= DOOR_ROOM && p.x <= L.WIDTH - DOOR_ROOM);
    for (const r of M.ropes) if (p.y >= r.top && p.y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR);
    const there = MAPS[p.to].portals.find((q) => q.id === p.toPortal);
    assert.equal(there?.to, 'canyon');
    assert.equal(there.toPortal, p.id);
  }
});

test('what the game needs here is still here', () => {
  const top = Math.min(...M.platforms.filter((p) => !p.drift).map((p) => p.y));
  for (const id of ['canyon_lookout', 'kestrel_canyon']) assert.ok(top < QUESTS[id].objectives.find((o) => o.type === 'visit' && o.map === 'canyon').above, `${id} can't be reached`);
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  assert.deepEqual(M.nodes.map((n) => n.kind).sort(), ['fruit', 'ore', 'ore', 'ore', 'ore']);
  assert.ok(M.nodes.some((n) => n.night) && M.spirit && M.lamps.length >= 2);
  const mobs = M.spawns.filter((s) => !s.respawn);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
  assert.ok(mobs.some((s) => s.mob === 'pebblet') && mobs.some((s) => s.mob === 'scorpip'));
  assert.ok(!M.spawns.some((s) => M.platforms.some((p) => p.noSpawn && p.y === s.y && s.x >= p.x && s.x <= p.x + p.w)), 'nobody spawns on the furniture');
});

test('nothing presses into anything else, and everything says how it lives', () => {
  assert.deepEqual(crowdingOf(M).map((c) => c.what), []);
  for (const t of thingsOf(M)) assert.ok(t.life?.length > 10, `${t.name} just stands there`);
  assert.ok(BACK.length >= 4 && new Set(BACK.map((b) => b.f)).size === BACK.length);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/stonewind/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/stonewind/${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '').replace(/'[^'\n]*'/g, '').replace(/uid, |kidOf\(\d+/g, '');
    assert.doesNotMatch(src, /(?<![\d.#])[1-3]\d{3}(?![\d.])/, `${f} places something at a spot of its own`);
  }
});

test('the wind comes back with the story, and the rumbles stop once Mother Alder is calm', () => {
  const ctx = new Proxy({}, { get: (_, k) => (k === 'globalAlpha' ? 1 : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => undefined), set: () => true });
  globalThis.Path2D ??= class { moveTo() {} lineTo() {} closePath() {} ellipse() {} rect() {} quadraticCurveTo() {} bezierCurveTo() {} arc() {} addPath() {} };
  const map = { ...M, painted: true };
  const look = (hero) => drawStoneStreet(ctx, map, { x: -5000, y: 0 }, 640, 0, hero);
  look({ x: 100, y: 1000 });
  assert.equal(map.live.wind, false);
  assert.equal(map.swCalm, false);
  look({ x: 100, y: 1000, wind: true, alderCalm: true });
  assert.equal(map.live.wind, true);
  assert.equal(map.swCalm, true);
});
