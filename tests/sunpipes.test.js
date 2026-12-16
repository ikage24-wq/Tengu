// Crystal Cave (render/sunpipes/, remade 2026-12-16, docs/remakes/crystal-cave.md): Prismaris is scared of the dark, so he
// has had the sun plumbed in. Pull a plug and all the light runs out, top to bottom, and comes back a little later. These
// hold it together: the light and the plugs, the pipes joined to what they feed, every way up, the doors, what the quests
// need, and every thing standing where its map says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, thingsOf, DOOR_ROOM, DOOR_CLEAR } from '../src/render/sunpipes/layout.js';
import { OUT, litAfter, lightOf, watchPlug, drawSunStreet, STEP, lineAt } from '../src/render/sunpipes/index.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.cave;
const L = layoutOf(M);
const near = (a, b, d = 3) => Math.abs(a - b) <= d;
const onFloor = (x, y) => near(y, L.groundY(x)) || M.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w);
const ART = new URL('../src/render/sunpipes/', import.meta.url);
const CTX = new Proxy({}, { get: () => () => {} });
drawSunStreet(CTX, { ...M }, { x: -9000, y: -9000 }, 0, 0, {});

test('the cave is painted as its own place, ledge by ledge', () => {
  assert.equal(M.look.painted, 'sunpipes');
  for (const p of M.platforms) assert.ok(p.bare && p.art, `the ledge at ${p.x},${p.y} has no painted look`), assert.equal(M.underfoot[p.art], 'crystal', `${p.art} does not sound of crystal`);
  assert.deepEqual(M.zones.map((z) => z.name), ['Turtle Lake', 'The Light Works', 'Skylight Ledge']);
  for (const k of ['CRACK', 'BATS', 'FUNNEL', 'TUB', 'LOUNGER', 'CANDLES', 'ORGAN', 'BALL', 'SHADOW', 'BUCKET', 'TANK', 'GAUGE', 'BED', 'WORKS', 'CABINET', 'STREET', 'SUNFLOWERS', 'EMPTIES', 'FOUNTAIN', 'OURS', 'BORROWED', 'LAKE', 'DOCK', 'CHANDELIER', 'DRAUGHT']) assert.ok(L[k], `${k} is gone`);
  assert.deepEqual(L.SKIES.map((k) => k.say), ['DAWN', 'NOON', 'DUSK']);
  assert.deepEqual(L.PLUGS.map((p) => p.n).sort(), [1, 2, 3]);
});

test('the light runs out from the top down, and comes back the same way', () => {
  const [hi, lo] = [300, L.GY];
  for (const y of [hi, lo]) {
    assert.equal(litAfter(0, y, L.H), 1, 'it went out before the plug was pulled');
    assert.equal(litAfter(10, y, L.H), 0, 'it never went out');
    assert.equal(litAfter(OUT.all + 1, y, L.H), 1, 'it never came back');
  }
  const first = (y, from, want) => { for (let u = from; u < 40; u += 0.02) if (want(litAfter(u, y, L.H))) return u; return 99; };
  assert.ok(first(lo, 0, (v) => v < 0.1) - first(hi, 0, (v) => v < 0.1) > 1, 'the bottom goes dark after the top');
  assert.ok(first(lo, 6, (v) => v > 0.9) - first(hi, 6, (v) => v > 0.9) > 1, 'and gets its light back after the top');
  for (let u = 0; u < 30; u += 0.05) for (const y of [0, hi, 900, lo, L.H]) { const v = litAfter(u, y, L.H); assert.ok(v >= 0 && v <= 1, `lit ${v} at ${y} after ${u}`); }
});

test('any of the three chains pulls the plug, once; a ladder does not', () => {
  const map = { ...M, live: { t: 0, v: {}, you: null } };
  for (const p of L.PLUGS) {
    map.live = { t: 0, v: {}, you: null };
    const on = (time, x = p.x) => watchPlug(map, time, { rope: true, x, y: p.bottom - 60 });
    assert.equal(on(50, L.LADDERS[0].x).t, -99, 'a ladder put the lights out');
    assert.equal(on(51).t, 51);
    assert.equal(on(60).t, 51, 'still holding on pulled it again');
    watchPlug(map, 61, { rope: false, x: p.x, y: p.bottom });
    assert.equal(on(62).t, 51, 'it can be pulled again in the dark');
    watchPlug(map, 63, { rope: false, x: p.x, y: p.bottom });
    assert.equal(on(51 + OUT.all + 2).t, 51 + OUT.all + 2, 'it never works again');
    assert.equal(lightOf(map, 99).n, p.n);
  }
});

test('in Chapter 10 the plugs do nothing: there is no light left to let out', () => {
  const map = { ...M };
  const p = L.PLUGS[0];
  drawSunStreet(CTX, map, { x: -9000, y: -9000 }, 0, 5, { caveDark: true, rope: true, x: p.x, y: p.bottom - 60 });
  assert.equal(map.live.v.gone, true);
  assert.equal(lightOf(map, 5).t, -99);
  drawSunStreet(CTX, map, { x: -9000, y: -9000 }, 0, 6, { nightLit: true });
  assert.ok(!map.live.v.gone && map.live.v.star, 'he has his own star afterwards');
});

test('every pipe is joined up: straight runs, from something that gives light to something that takes it', () => {
  for (const r of L.RUNS) for (let i = 1; i < r.pts.length; i++) assert.ok(r.pts[i][0] === r.pts[i - 1][0] || r.pts[i][1] === r.pts[i - 1][1], `the ${r.c} pipe goes crooked at ${r.pts[i]}`);
  const ends = L.RUNS.map((r) => r.pts.at(-1));
  const fed = (x, y, what, d = 14) => assert.ok(ends.some(([a, b]) => near(a, x, d) && b <= y && b > y - 150), `no pipe reaches ${what}`);
  fed(L.WORKS.x, L.WORKS.y, 'the bottling line');
  fed(L.FOUNTAIN.x, L.FOUNTAIN.y + 1, 'the fountain in the lake');
  fed(L.SHADOW.x + 80, L.SHADOW.y, 'the lamp that throws the shadow');
  fed(L.STREET.x, L.STREET.y, 'the street lamp');
  assert.ok(ends.some(([a, b]) => near(a, L.DOORS.nightthrone.x, 14) && b < L.GY), "no pipe reaches the king's window");
  assert.ok(near(L.RUNS[0].pts[0][0], L.FUNNEL.x), 'the gold pipe starts at the funnel');
});

test('the bottling line fills one day after another, in order', () => {
  const ns = Array.from({ length: 14 }, (_, i) => lineAt(i * STEP + 0.1).n);
  ns.forEach((n, i) => assert.equal(n, i));
  for (let t = 0; t < 30; t += 0.07) { const q = lineAt(t); assert.ok(q.go >= 0 && q.go <= 1 && q.u >= 0 && q.u < 1); }
});

test('every climb goes from a floor to a floor, and the draught carries you up to the Skylight Ledge', () => {
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.bottom) || near(r.bottom, L.groundY(r.x)), `the way up at ${r.x} starts in the air`);
    assert.ok(M.platforms.some((p) => p.y === r.top && r.x >= p.x && r.x <= p.x + p.w), `the way up at ${r.x} leads nowhere`);
  }
  const D = L.DRAUGHT;
  assert.ok(onFloor(D.x, D.bottom), 'the draught rises off nothing');
  assert.ok(M.platforms.some((p) => p.y > D.top && p.y < D.top + 60 && D.x >= p.x && D.x <= p.x + p.w), 'the draught drops you');
  const c = L.CHANDELIER;
  assert.ok(M.platforms.some((p) => p !== c.p && near(p.y, c.y, 20) && p.x - c.x1 < 44 && p.x > c.x), 'the chandelier stops nowhere at the top');
  assert.ok(M.platforms.some((p) => p !== c.p && near(p.y, c.y + c.p.lift.dy, 20) && c.x - p.x - p.w < 44 && p.x < c.x), 'nor at the bottom');
});

test('where the quests and the story send you is all still here', () => {
  const top = Math.min(...M.platforms.map((p) => p.y));
  for (const q of Object.values(QUESTS)) for (const o of q.objectives ?? []) if (o.type === 'visit' && o.map === 'cave' && o.above != null) {
    assert.ok(top < o.above, `${q.id} visits above ${o.above}, where there is no floor`);
    assert.ok(L.DRAUGHT.top < o.above, 'the draught goes out up there');
  }
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y ?? L.groundY(n.x)), `the ${n.kind} spot at ${n.x} is in the air`);
  assert.ok(M.nodes.some((n) => n.night), 'the night mushrooms are gone');
});

test('the doors: each joined both ways, on a floor, with room round it', () => {
  assert.deepEqual(Object.keys(L.DOORS).sort(), ['boss', 'east', 'nightthrone', 'springs', 'west']);
  for (const p of M.portals) {
    const there = MAPS[p.to].portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads nowhere`);
    if (p.id !== 'nightthrone') assert.ok(there.to === 'cave' && there.toPortal === p.id, `${p.to} does not lead back to ${p.id}`);
  }
  for (const d of Object.values(L.DOORS)) {
    assert.ok(onFloor(d.x, d.y), `the ${d.id} door stands on nothing`);
    for (const p of M.platforms) if (p.y === d.y && d.x >= p.x && d.x <= p.x + p.w) assert.ok((p.x === 0 || d.x - p.x >= DOOR_ROOM) && (p.x + p.w === L.WIDTH || p.x + p.w - d.x >= DOOR_ROOM), `the ${d.id} door is too near an edge`);
    for (const t of thingsOf(M)) if (near(t.y, d.y)) assert.ok(t.x + t.x1 < d.x - DOOR_CLEAR || t.x + t.x0 > d.x + DOOR_CLEAR, `${t.name} stands in the ${d.id} door`);
    for (const r of M.ropes) if (d.y >= r.top && d.y <= r.bottom) assert.ok(Math.abs(r.x - d.x) > DOOR_CLEAR, `a way up at ${r.x} crowds the ${d.id} door`);
  }
});

test('about three monsters to a screen, both kinds, on floors, out of the draught', () => {
  const mobs = M.spawns.filter((s) => !s.respawn);
  const per = (mobs.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(per >= 2.4 && per <= 3.4, `${per.toFixed(2)} monsters a screen`);
  for (const s of mobs) {
    assert.ok(onFloor(s.x, s.y ?? L.groundY(s.x)), `a ${s.mob} starts in the air at ${s.x},${s.y}`);
    if (s.y === L.DRAUGHT.bottom) assert.ok(Math.abs(s.x - L.DRAUGHT.x) >= 50, 'a monster stands in the draught');
  }
  for (const k of ['crystalslime', 'rockgolem']) assert.ok(mobs.some((s) => s.mob === k), `no ${k}`);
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
    assert.deepEqual(bad, [], `render/sunpipes/${f} holds a place of its own`);
  }
});
