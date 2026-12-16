// Starfall Heights (render/starfall/, remade from scratch 2026-12-16, docs/remakes/starfall-heights.md): the moon's in for
// repairs, and every old moon they ever used still hangs in the rack. Everything painted is read from the map (layout.js
// layoutOf), so what's edited in the studio is what the game draws. These hold it together: every floor reached on steps
// the companions can take too, the pedal that turns the moon and throws you up to its ring, the net under the deck, the
// cradle, the quests' heights, the doors both ways, the spawn rule, the lock, its own letters, and nobody made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { NPCS } from '../src/data/npcs.js';
import { SPOTS } from '../src/data/fishing.js';
import { STORY_LOCKS } from '../src/data/story.js';
import { layoutOf, floorsOf, floorsUp, groundY, lineY, thingsOf, moonAt, DOOR_ROOM, DOOR_CLEAR } from '../src/render/starfall/layout.js';
import { turnOf, lightAt, TURN, LEFT } from '../src/render/starfall/turn.js';
import { STAR_LETTERS } from '../src/render/starfall/letters.js';
import { SAYS } from '../src/render/starfall/land.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';
import { createBody, stepBody, surfacesOf, liftOffset } from '../src/world/physics.js';

const M = MAPS.starfall;
const L = layoutOf(M);
const surfaces = surfacesOf(M);
const onFloor = (x, y) => Math.abs(groundY(L, x) - y) <= 1 || surfaces.some((s) => x >= s.x1 - 1 && x <= s.x2 + 1 && Math.abs(s.yAt(x) - y) <= 2);
const floorAt = (x, y) => floorsOf(L).find(([a, b, fy]) => Math.abs(fy - y) <= 1 && x >= a && x <= b) ?? null;
const here = () => ({ ...M, springs: M.springs.map((s) => ({ ...s })), live: undefined, clock: 0 });
const still = { left: false, right: false, up: false, down: false, jump: false, jumpHeld: false };
const step = (b, map, keys) => {
  stepBody(b, map, { ...still, ...keys }, 1 / 60, { rider: true });
  map.clock += 1 / 60;
};
const dir = new URL('../src/render/starfall/', import.meta.url);
const sources = fs.readdirSync(dir).map((f) => [f, fs.readFileSync(new URL(f, dir), 'utf8').replace(/\/\/.*$/gm, '')]);

test('the moon is in for repairs: in its stand over the dust, part painted, the ring round its middle', () => {
  assert.equal(M.look.painted, 'starfall');
  for (const p of M.platforms) assert.ok(p.bare, `the floor at ${p.x},${p.y} is the map's own (bare)`);
  const O = L.MOON;
  assert.ok(O.r >= 500 && O.y + O.r < L.GY - 300, 'a big moon, and room to walk under it');
  const [w, e] = moonAt(L, L.RING.y);
  assert.ok(L.RING.x0 < w && L.RING.x1 > e, 'the ring goes right round it');
  assert.ok(L.ARC.y < O.y - O.r && L.ARC.x0 < O.x && L.ARC.x1 > O.x, "the stand's arc over its top");
  assert.ok(L.OLD.length >= 12 && L.SHELVES.length >= 8 && L.CHEST, 'the old moons on the west side, the sorting office on the east');
  const tw = M.npcs.find((n) => n.id === 'twinkle');
  assert.ok(NPCS.twinkle && tw.y === L.HATCH.y && Math.abs(tw.x - L.HATCH.x) < 30, 'Twinkle in the lamp house');
  assert.ok(M.spawnRule.quiet.some(([x, y, r]) => y === tw.y && Math.abs(x - tw.x) < 20 && r >= 100), 'and no monster on top of her');
});

test('every floor is reached on steps the companions can take too, and so is the dust from every floor', () => {
  // (a companion's jump: 86 up, 44 across; the cradle is an extra way up, left out)
  const UP = 86;
  const SIDE = 44;
  const still2 = M.platforms.filter((p) => p.lift).map((p) => p.y);
  const N = [...surfaces.filter((s) => !still2.includes(s.yAt(s.x1))).map((s) => ({ x0: s.x1, x1: s.x2, yAt: s.yAt })), ...L.FLATS.map(([x0, x1, y]) => ({ x0, x1, yAt: () => y, foot: true }))].filter((f, i, a) => a.findIndex((g) => g.x0 === f.x0 && g.x1 === f.x1 && g.yAt(f.x0) === f.yAt(f.x0)) === i);
  assert.ok(N.length > 40);
  const at = (x, y) => N.filter((f) => x >= f.x0 - 20 && x <= f.x1 + 20 && Math.abs(f.yAt(Math.min(f.x1, Math.max(f.x0, x))) - y) <= 10);
  const ways = new Map(N.map((f) => [f, new Set()]));
  const join = (from, to) => from.forEach((f) => to.forEach((g) => f !== g && ways.get(f).add(g)));
  for (const r of M.ropes) {
    assert.ok(at(r.x, r.top).length && at(r.x, r.bottom).length, `the chain at ${r.x} ends in the air`);
    join(at(r.x, r.top), at(r.x, r.bottom));
    join(at(r.x, r.bottom), at(r.x, r.top));
  }
  for (const f of N) for (const g of N) {
    if (f === g) continue;
    for (let x = f.x0; x <= f.x1; x += 8) for (const d of [-SIDE, 0, SIDE]) {
      const X = x + d;
      if (X < g.x0 || X > g.x1) continue;
      const rise = f.yAt(x) - g.yAt(X);
      if (rise >= 0 ? rise <= UP : d !== 0 && (x - f.x0 < 9 || f.x1 - x < 9)) ways.get(f).add(g);
    }
  }
  const reach = (start) => {
    const seen = new Set(start);
    for (const f of seen) for (const g of ways.get(f)) seen.add(g);
    return seen;
  };
  const foot = N.filter((f) => f.foot);
  const all = reach(foot);
  for (const f of N) {
    assert.ok(all.has(f), `no way up onto the floor at ${f.x0},${f.yAt(f.x0)}`);
    const down = reach([f]);
    assert.ok(foot.some((g) => down.has(g)), `no way down from the floor at ${f.x0},${f.yAt(f.x0)}`);
  }
});

test('you run the moondust from door to door holding one key, and the pedal never goes off as you pass', () => {
  for (const [from, key, there] of [[60, 'right', (b) => b.x >= 2940], [2940, 'left', (b) => b.x <= 60]]) {
    const map = here();
    const b = createBody(from, L.GY);
    for (let i = 0; i < 60 * 30 && !there(b); i++) step(b, map, { [key]: true });
    assert.ok(there(b), `stuck at ${b.x.toFixed()},${b.y.toFixed()}`);
    assert.ok(map.springs.every((s) => s.firedAt == null), 'nothing threw you');
  }
  for (let i = 1; i < L.TERRAIN.length; i++) {
    const [[ax, ay], [bx, by]] = [L.TERRAIN[i - 1], L.TERRAIN[i]];
    if (ax >= L.POOL.x0 && bx <= L.POOL.x1) continue; // (the pool's own banks)
    assert.ok(Math.abs((by - ay) / (bx - ax)) <= 0.65, `too steep to run at ${ax}`);
  }
});

test('a hop onto the pedal throws you up to the ring, and the moon rolls through the whole month', () => {
  const map = here();
  const sp = map.springs.find((s) => s.art === 'pedal');
  assert.deepEqual([turnOf(map).on, turnOf(map).lit], [false, LEFT], 'stuck where the painter left it');
  const b = createBody(sp.x, sp.y - 30);
  for (let i = 0; i < 60 * 5; i++) step(b, map, {});
  assert.ok(sp.firedAt != null);
  assert.ok(Math.abs(b.y - L.RING.y) < 2, `on the ring (${b.x.toFixed()},${b.y.toFixed()})`);
  const at = (t) => ((map.clock = sp.firedAt + t), turnOf(map));
  assert.ok(at(TURN.dark).lit < -0.98, 'dark all over');
  assert.ok(at(TURN.hold - 1).lit > 0.98 && at(TURN.hold - 1).full > 0.98, 'then full');
  assert.ok(lightAt(map, L, 2400, 1476) > 0.95, 'and its light gets to the drawers');
  for (let t = 0.02, was = at(0); t < TURN.end + 1; t += 1 / 60) {
    const now = at(t);
    assert.ok(Math.abs(now.lit - was.lit) < 0.06 && now.roll >= was.roll - 1e-9 || !now.on, `it jumps at ${t.toFixed(2)}`);
    was = now;
  }
  assert.deepEqual([at(TURN.end + 1).on, at(TURN.end + 1).lit], [false, LEFT], 'and back to where it was stuck');
  assert.ok(Math.abs(at(TURN.end - 0.01).roll - 2) < 0.01, 'round a whole number of times, so nothing hops when it stops');
});

test("step off the deck's east end and the net has you, and bounces you", () => {
  const map = here();
  const net = map.springs.find((s) => s.art === 'net');
  const b = createBody(L.DECK.x1 - 30, L.DECK.y);
  for (let i = 0; i < 60 * 8 && net.firedAt == null; i++) step(b, map, { right: b.x < L.DECK.x1 + 20 });
  assert.ok(net.firedAt != null, `missed it (${b.x.toFixed()},${b.y.toFixed()})`);
  let top = b.y;
  for (let i = 0; i < 60; i++) {
    step(b, map, {});
    top = Math.min(top, b.y);
  }
  assert.ok(L.NET.y - top > 200, 'a proper bounce');
});

test("the painter's cradle goes between the ring and the arc", () => {
  const C = L.CRADLE.p;
  const ys = Array.from({ length: 400 }, (_, i) => C.y + liftOffset(C, (i / 400) * C.lift.period));
  const [top, low] = [Math.min(...ys), Math.max(...ys)];
  assert.ok(L.RING.y - low > 0 && L.RING.y - low <= 60, 'a hop up off the ring');
  const end = lineY(L.ARC.pts, C.x + C.w);
  assert.ok(Math.abs(top - end) <= 60 || top - L.ARC.y <= 120, `a hop from its top onto the arc (${top} and ${end})`);
});

test("the quests' heights: only the arc and the deck count as the top", () => {
  const visits = Object.values(QUESTS).flatMap((q) => (q.objectives ?? []).filter((o) => o.type === 'visit' && o.map === 'starfall').map((o) => [q.id, o.above]));
  assert.ok(visits.length >= 3, 'the story and the quests still come here');
  const high = visits.filter(([, a]) => a != null);
  assert.ok(high.length >= 2);
  for (const [id, above] of high) assert.deepEqual(floorsUp(L).filter((f) => f.y <= above).map((f) => f.art).sort(), ['arc', 'deck'], id);
});

test('every door stands on a floor with room round it, painted as its own, and joined both ways', () => {
  const kinds = { west: 'garden', whale: 'pier', terrace: 'terrace' };
  const to = { west: 'sky', whale: 'cloudcatch_pier', terrace: 'terrace' };
  assert.deepEqual(M.portals.map((p) => p.id).sort(), Object.keys(kinds).sort());
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const fl = floorAt(p.x, y);
    assert.ok(fl, `the ${p.id} door at ${p.x},${y} stands on no floor`);
    assert.ok(p.x - fl[0] >= DOOR_ROOM && fl[1] - p.x >= DOOR_ROOM, `the ${p.id} door has no room round it`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb crowds the ${p.id} door`);
    assert.equal(p.art?.kind, kinds[p.id]);
    assert.equal(p.to, to[p.id]);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there && there.to === 'starfall' && there.toPortal === p.id, `${p.id} and ${p.to}'s ${p.toPortal} lead to each other`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
  }
  assert.equal(STORY_LOCKS['starfall.terrace']?.quest, 'story_6_3', 'the terrace opens with the story');
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.name, 'Starfall Heights');
  assert.equal(M.town, 'grove');
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  for (const k of ['ore', 'wood', 'herb', 'fiber']) assert.ok(M.nodes.some((n) => n.kind === k), `no ${k} spot`);
  assert.ok(M.nodes.some((n) => n.night), 'a night-only rock');
  const spot = SPOTS.starfall?.[0];
  assert.ok(spot?.sky && spot.y === L.BOARD.y && spot.x > L.BOARD.x0 && spot.x < L.BOARD.x1, 'you fish off the board');
  assert.ok(spot.bx > L.POOL.x0 && spot.bx < L.BOARD.x0, 'into the pool of night sky');
  assert.ok(Math.abs(spot.by - L.POOL.y) <= 2, "the float sits on the pool's surface");
  assert.deepEqual(M.zones.map((z) => z.name), ['The Landing Field', 'The Old Moons', "The Moon's Face", 'The Crown']);
  assert.ok(M.habitats.shepherdess.home && M.habitats.monk.home, 'the lambs and the monks keep watch');
  assert.ok(M.spirit && M.lamps.length >= 8);
});

test('the spawn rule: about three to a screen, each kind at its own height, none on a step or at a door', () => {
  const perScreen = (M.spawns.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(M.spawnRule && perScreen >= 2.4 && perScreen <= 3.4, `${perScreen.toFixed(2)} monsters a screen`);
  for (const s of M.spawns) {
    assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
    const p = M.platforms.find((q) => q.y === s.y && s.x >= q.x && s.x <= q.x + q.w);
    assert.ok(!p?.noSpawn, `a ${s.mob} on the small ${p?.art} at ${s.x},${s.y}`);
    for (const d of M.portals) if ((d.y ?? L.GY) === s.y) assert.ok(Math.abs(d.x - s.x) >= 150, `a ${s.mob} at the ${d.id} door`);
  }
  for (const k of ['windbird', 'kiterider', 'shepherdess', 'monk', 'harpist', 'starspirit']) assert.ok(M.spawns.some((s) => s.mob === k), `no ${k}`);
  assert.ok(M.spawns.some((s) => s.y === L.GY), 'on the dust');
  assert.ok(M.spawns.some((s) => s.mob === 'starspirit' && s.y < 620), 'goldfish by the crown');
});

test('nothing overlaps, floats or stands in a doorway; the lock leaves every prop where the map says', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const l of L.LOCKS) assert.ok(!l.why && Math.abs(l.x - l.from) <= 4, `${l.id}: ${l.why ?? `moved ${l.x - l.from} px: move it in the map`}`);
  const things = thingsOf(M);
  assert.ok(things.length >= 12);
  for (const t of things) {
    assert.ok(t.name && t.life?.length > 20, `${t.name ?? 'a thing'} at ${t.x},${t.y} has no life of its own`);
    assert.ok(onFloor(t.x, t.y), `${t.name} at ${t.x},${t.y} stands on no floor`);
  }
});

test('turning the moon is the same map: nothing of it is painted again', () => {
  const map = here();
  const was = layoutOf(map);
  Object.assign(map.springs[0], { firedAt: 3, firedX: 1250 });
  assert.equal(layoutOf(map), was);
  map.springs[0].x += 10;
  assert.notEqual(layoutOf(map), was, 'moved in the studio, it is');
});

test('its own letters, set in stars; no font, no chance, no real clock', () => {
  const boards = [...Object.values(SAYS).flat().map(([w]) => w), 'TEMPORARY BULB', 'PAINT TO HERE', ...M.portals.map((p) => p.label.toUpperCase())];
  for (const say of boards) for (const c of say.replaceAll(' ', '')) assert.ok(STAR_LETTERS.includes(c), `${say}: no "${c}" in letters.js`);
  for (const [f, src] of sources) {
    assert.ok(!/letterWords|fillText|strokeText/.test(src), `${f} writes in a font`);
    assert.ok(!/Math\.random|Date\.now|performance\.now/.test(src), `${f} draws by chance or the real clock`);
  }
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  const places = new Set();
  const add = (...ns) => ns.forEach((n) => Number.isFinite(n) && n >= 300 && places.add(String(n)));
  for (const p of M.platforms) add(p.x, p.y, p.x + p.w);
  for (const r of M.ropes) add(r.x, r.top, r.bottom);
  for (const s of M.scenery) add(s.x, s.y, s.r);
  for (const p of M.portals) add(p.x, p.y);
  for (const l of M.lamps) add(l.x, l.y);
  for (const n of M.nodes) add(n.x);
  add(M.width, M.groundY, M.height);
  assert.ok(places.size >= 60);
  // (the layout is where the map is read; the far view is its own picture. Sizes that happen to match a place: a screen,
  // how far past the map the wind blows before it comes round, a glow; a stretch of dust and a drift; a stretch of the
  // ring; how fast the light travels)
  const SIZES = { 'index.js': ['360', '640', '300', '400', '1500'], 'land.js': ['500', '372'], 'moon.js': ['374'], 'turn.js': ['900'] };
  for (const [f, src] of sources) {
    if (f === 'layout.js' || f === 'back.js') continue;
    for (const n of places) if (!SIZES[f]?.includes(n)) assert.ok(!new RegExp(`(?<![.\\w#])${n}(?![.\\w])`).test(src), `${f} still places something at ${n}`);
  }
});

test('the game tells the map who is about and how far the story has got, and draws every layer', async () => {
  const { drawStarStreet } = await import('../src/render/starfall/index.js');
  const map = here();
  drawStarStreet(null, map, { x: 0, y: 0 }, 640, 0, { x: 300, y: L.GY });
  assert.deepEqual(map.live.story, { terrace: false, awake: false, lamp: false, net: false });
  drawStarStreet(null, map, { x: 0, y: 0 }, 640, 1, { x: 300, y: L.GY, terraceOpen: true, netHung: true });
  assert.deepEqual(map.live.story, { terrace: true, awake: false, lamp: false, net: true });
  const read = (f) => fs.readFileSync(new URL(`../src/render/${f}`, import.meta.url), 'utf8');
  assert.ok(read('town.js').includes('drawStarStreet('));
  for (const k of ['terraceOpen', 'whaleAwake', 'whaleLamp', 'netHung']) assert.ok(read('scene.js').includes(`${k}:`), `the game hands it ${k}`);
  for (const fn of ['drawStarBack(', '(drawStarGround)', 'drawStarLife(', 'drawStarFront(']) assert.ok(read('scenery.js').includes(fn), fn);
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything standing on a floor is drawn
// through plant(), cut at the floor line.
test('everything that stands on a floor is planted in it, never set down on it', () => {
  const src = sources.find(([f]) => f === 'index.js')[1];
  for (const n of ['garden', 'pier', 'terrace', 'pedalBed', 'peg', 'signPost', 'foot', 'house', 'leaf', 'buckets', 'cabinet', 'desk', 'hook', 'jar', 'lanternPost', 'scopeStand', 'netPost', 'boardPost']) {
    assert.ok(new RegExp(`plant\\(ctx, \\w+\\.${n}Piece\\(`).test(src), `${n}Piece is drawn without plant()`);
    assert.ok(!new RegExp(`(?:at|both)\\(ctx, \\w+\\.${n}Piece\\(`).test(src), `${n}Piece is drawn whole somewhere: plant it`);
  }
});

test('footsteps: dust on the floor, rock on the old moons and the arc, wood in the sorting office', async () => {
  await import('../src/world/world.js');
  const { groundOf } = await import('../src/audio/listen.js');
  const on = (x, y) => groundOf({ map: M, body: { x, y, surface: surfaces.find((s) => x >= s.x1 && x <= s.x2 && Math.abs(s.yAt(x) - y) < 2) } });
  assert.equal(on(200, M.groundY), 'sand');
  const wood = ['ring', 'shelf', 'drawer', 'cabinet', 'deck', 'board', 'cradle', 'pedal', 'net'];
  for (const p of M.platforms) {
    if (p.walk === false) continue;
    const x = p.x + p.w / 2;
    assert.equal(on(x, p.pts ? lineY(p.pts, x) : p.y), wood.includes(p.art) ? 'wood' : 'stone', `${p.art} at ${p.x}, ${p.y}`);
  }
});
