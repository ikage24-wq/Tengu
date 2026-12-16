// Tanuki Tea Terraces (render/onepot/, remade 2026-12-16, docs/remakes/tanuki-tea-terraces.md): one tea set the size of a
// mountain. The old teapot on the summit dribbles into a glass at the bottom; the tea in it rises and falls with the lemon
// on it; jump in off the plank and three clay animals give you marks. These hold it together: the pot over the glass, the
// steps that can't count, the dive and its marks, the lemon that turns the flower tea pink, every way up, the doors, what
// the quests need, and every thing standing where its map says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, thingsOf, GLASS, DOOR_ROOM, DOOR_CLEAR } from '../src/render/onepot/layout.js';
import { DIVE, diveOf, followDive, marks, teaLevel, pinkness, LEMON_EVERY, boiling, BOIL, tipAt, TIP_EVERY, drawPotStreet } from '../src/render/onepot/index.js';
import { POT } from '../src/render/onepot/pots.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.tea;
const L = layoutOf(M);
const near = (a, b, d = 3) => Math.abs(a - b) <= d;
const onFloor = (x, y) => near(y, L.groundY(x)) || M.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w);
const ART = new URL('../src/render/onepot/', import.meta.url);
const CTX = new Proxy({}, { get: () => () => {} });
drawPotStreet(CTX, { ...M }, { x: -9000, y: 0 }, 0, 0, {});

// somebody at a list of places, one after another, a frame each
function diver(clock = 0) {
  const map = { ...M, clock, live: { v: {}, you: null } };
  let t = 10;
  const at = (x, y) => { map.live.you = { x, y }; t += 1 / 60; return followDive(map, t); };
  const fall = (x, y0, y1) => { let q = at(x, y0); for (let y = y0; y <= y1; y += 8) q = at(x, y); return at(x, y1) ?? q; };
  return { map, at, fall, q: () => diveOf(map, t) };
}

test('the mountain is painted as its own place, ledge by ledge', () => {
  assert.equal(M.look.painted, 'onepot');
  for (const p of M.platforms) assert.ok(p.bare && p.art, `the ledge at ${p.x},${p.y} has no painted look`);
  assert.deepEqual(M.zones.map((z) => z.name), ['Mist Hollow', 'Kettle Steps', 'Upper Rows', 'Teapot Top']);
  for (const k of ['STALL', 'LIST', 'TINS', 'GLASS', 'PETS', 'TREE', 'BANNER', 'CAMP', 'TABLE', 'BOWL', 'TRAYS', 'TIPPER', 'TOWER', 'TIMER', 'POT', 'PEARL', 'STEAM', 'POND', 'SUMMIT', 'BOARD', 'LEMON', 'CUP']) assert.ok(L[k], `the mountain has lost its ${k}`);
  assert.equal(L.KETTLES.length, 5);
  assert.equal(L.BLOOMS.length, 3);
});

test('the pot dribbles into the glass, and the plank is over it', () => {
  assert.equal(L.POT.y, L.SUMMIT.y);
  const drip = L.POT.x + POT.tip[0];
  assert.ok(Math.abs(drip - L.GLASS.x) < GLASS.top - 40, 'the spout misses the glass');
  assert.ok(Math.abs(L.BOARD.x - L.GLASS.x) < GLASS.top - 40, 'you would miss the glass off the plank');
  assert.ok(!M.platforms.some((p) => p.y > L.BOARD.y && p.y < L.GLASS.y - GLASS.h && !p.drift && p.x < L.BOARD.x - 10 && p.x + p.w > L.GLASS.x), 'something is in the way of the dive');
  // the lemon floats on the tea, inside the glass, all the way down and up again
  for (let c = 0; c < L.LEMON.p.lift.period; c += 0.5) { const y = teaLevel({ ...M, clock: c }); assert.ok(y > L.GLASS.y - GLASS.h && y < L.GLASS.y - 30, `the tea is at ${y}`); }
});

test("forty-seven steps, by Master Sencha's counting", () => {
  const n = L.STEPS.map((s) => s.n);
  assert.equal(new Set(n).size, n.length, 'two steps have the same number');
  assert.ok(!n.includes(12), 'somebody skipped step twelve: the Grand Kettle says so');
  assert.equal(Math.max(...n.filter((k) => k < 48)), 46, 'the summit is the forty-seventh');
  const climb = L.STEPS.filter((s) => s.n < 48).sort((a, b) => a.n - b.n);
  for (let k = 1; k < climb.length; k++) if (climb[k].n > climb[k - 1].n && (climb[k].mid < L.GLASS.x) === (climb[k - 1].mid < L.GLASS.x)) assert.ok(climb[k].y < climb[k - 1].y, `step ${climb[k].n} is below step ${climb[k - 1].n}`);
  // and none of them floats: each flight goes up a bamboo that stands on something
  for (const s of L.STEPS) assert.ok(L.TRUNKS.some((t) => t.steps.includes(s)), `step ${s.n} is held up by nothing`);
  for (const t of L.TRUNKS) { assert.ok(onFloor(t.x, t.y), 'a bamboo stands on nothing'); for (const s of t.steps) assert.ok(Math.abs(s.mid - t.x) < 100, `step ${s.n} is a long way off its bamboo`); }
});

test('the dive: off the plank is tens all round, a hop is not, and walking in at the side is nothing', () => {
  const d = diver();
  let q = d.fall(L.GLASS.x - 60, L.BOARD.y, L.GLASS.y);
  assert.ok(q.in && q.at != null && q.fell >= 600, 'a dive off the plank');
  assert.deepEqual(marks(q.fell), [10, 10, 9]);
  q = d.at(L.GLASS.x - GLASS.top - 20, L.GLASS.y);
  assert.ok(!q.in && q.out, 'out through the side');
  const hop = diver();
  hop.fall(L.GLASS.x, L.GLASS.y - GLASS.h - 40, L.GLASS.y - GLASS.h + 18);
  assert.equal(hop.q().at, null, `a drop of less than ${DIVE.least} is no dive`);
  const side = diver();
  for (let x = L.GLASS.x - 300; x < L.GLASS.x; x += 4) q = side.at(x, L.GLASS.y);
  assert.ok(!q.in && q.at == null, 'walking past in front of the glass is not being in it');
  assert.ok(marks(400)[0] < 10 && marks(150)[0] < marks(400)[0], 'higher is better');
});

test('a fast screen that draws every moment two or three times gives the same marks', () => {
  for (const each of [2, 3, 5]) {
    const d = diver();
    let q;
    for (let y = L.BOARD.y; y <= L.GLASS.y; y += 8) for (let k = 0; k < each; k++) q = d.at(L.GLASS.x - 60, y);
    assert.ok(q.at != null && q.fell >= 600, `${each} draws to a moment: fell ${q.fell}`);
  }
  // standing still a while, then a short hop down, isn't the whole height over again
  const d = diver();
  d.fall(L.GLASS.x, L.BOARD.y, L.LEMON.y);
  for (let k = 0; k < 60; k++) d.at(L.GLASS.x, L.LEMON.y);
  assert.ok(d.at(L.GLASS.x, L.LEMON.y).top === L.LEMON.y);
});

test('a lemon turns the flower tea pink, and it goes back', () => {
  const k = Array.from({ length: LEMON_EVERY * 10 }, (_, i) => pinkness(i / 10));
  assert.ok(Math.max(...k) > 0.99 && Math.min(...k) < 0.01);
});

test('the kettles come to the boil in turn, one at a time; the tipper tips', () => {
  for (let t = 0.2; t < 10; t += 0.3) assert.ok(L.KETTLES.filter((k) => boiling(k.k, 5, t) > 0).length <= 1);
  for (const k of L.KETTLES) assert.ok(boiling(k.k, 5, (k.k + 0.5) * BOIL) > 0.9, `kettle ${k.k} never boils`);
  const r = Array.from({ length: TIP_EVERY * 20 }, (_, i) => tipAt(i / 20));
  assert.ok(Math.max(...r) > 0.6 && Math.min(...r) < -0.5);
});

test('every climb goes from a floor to a floor', () => {
  for (const r of M.ropes) {
    assert.ok(near(r.bottom, L.groundY(r.x)) || M.platforms.some((p) => p.y === r.bottom && r.x >= p.x && r.x <= p.x + p.w), `the string at ${r.x} ends in the air`);
    assert.ok(M.platforms.some((p) => p.y === r.top && r.x >= p.x && r.x <= p.x + p.w), `the string at ${r.x} starts from nothing`);
  }
  const u = M.updrafts[0];
  assert.ok(onFloor(u.x, u.bottom) && M.platforms.some((p) => p.y - 60 < u.top + 60 && p.y > u.top && u.x >= p.x && u.x <= p.x + p.w), 'the steam takes you nowhere');
  assert.ok(L.KETTLES.some((k) => near(k.x, u.x)), 'the steam comes out of a kettle');
  const s = L.PEARL.spring;
  const boba = L.of('boba');
  assert.ok(s.y === boba.y && s.x > boba.x && s.x < boba.x1, 'the pearl is in the bubble tea');
  assert.ok(L.of('topiary').y > s.y - s.up + 30, 'the pearl throws you short');
});

test('where the quests and the story send you is all still here', () => {
  assert.ok(near(M.npcs.find((n) => n.id === 'sencha').x, L.STALL.x, 190), 'Master Sencha has left his stall');
  const names = new Set(M.zones.map((z) => z.name));
  for (const [id, q] of Object.entries(QUESTS)) {
    const s = JSON.stringify(q);
    if (!s.includes('"tea"')) continue;
    for (const z of s.matchAll(/"zone":"([^"]+)"/g)) assert.ok(names.has(z[1]), `${id} sends you to ${z[1]}`);
  }
  assert.equal(M.nest.mob, 'grandkettle');
  assert.ok(onFloor(M.nest.x, M.nest.y));
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x} is in the air`);
});

test('both doors stand on a floor with room round them', () => {
  for (const d of Object.values(L.DOORS)) {
    assert.ok(onFloor(d.x, d.y), `the ${d.id} door stands on nothing`);
    assert.ok(M.platforms.every((p) => p.y !== d.y || d.x < p.x - 1 || d.x > p.x + p.w || (d.x - p.x >= DOOR_ROOM && p.x + p.w - d.x >= DOOR_ROOM - 1)), `the ${d.id} door is too near an edge`);
    for (const t of thingsOf(M)) if (near(t.y, d.y)) assert.ok(t.x + t.x1 < d.x - DOOR_CLEAR || t.x + t.x0 > d.x + DOOR_CLEAR, `${t.name} stands in the ${d.id} door`);
    for (const n of M.nodes) if (near(n.y ?? L.GY, d.y)) assert.ok(Math.abs(n.x - d.x) > DOOR_CLEAR, 'a gathering spot stands in a doorway');
  }
});

test('the cosy comes off when the Grand Kettle is up', () => {
  const map = { ...M };
  drawPotStreet(CTX, map, { x: -9000, y: 0 }, 0, 0, {});
  assert.equal(map.live.awake, false);
  drawPotStreet(CTX, map, { x: -9000, y: 0 }, 0, 0, { kettleAwake: true });
  assert.equal(map.live.awake, true);
});

test('nothing overlaps, floats or stands in a doorway, and every thing lives', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const t of thingsOf(M)) assert.ok(t.life, `${t.name} just stands there`);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(ART)) {
    if (f === 'layout.js') continue;
    const code = fs.readFileSync(new URL(f, ART), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');
    const bad = [...code.matchAll(/(?<![\w#.$])[1-4]\d{3}(?![\w.%])/g)].map((m) => m[0]).filter((n) => n !== '1000');
    assert.deepEqual(bad, [], `render/onepot/${f} holds a place of its own`);
  }
});
