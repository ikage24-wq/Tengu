// The Sky Garden (render/bottlegarden/, remade from scratch 2026-12-16, docs/remakes/sky-garden.md): the garden broke out
// of its bottle and is hiding very badly all over the sky, till somebody waters the bean. Everything painted is read from
// the map (layout.js layoutOf), so what's edited in the studio is what the game draws. These hold it together: the bottle
// and the two ways out of it, every floor reached on real steps, the quests' heights, the doors both ways, the spawn rule,
// the lock, the garden's cover blown and found again, its own letters, and nobody made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { SPOTS } from '../src/data/fishing.js';
import { layoutOf, floorsOf, floorsUp, groundY, thingsOf, lineY, glassY, DOOR_ROOM, DOOR_CLEAR, GLASS } from '../src/render/bottlegarden/layout.js';
import { coverOf, openAt, blown, OUT, WAVE } from '../src/render/bottlegarden/cover.js';
import { VINE_LETTERS } from '../src/render/bottlegarden/letters.js';
import { SAYS } from '../src/render/bottlegarden/props.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';
import { createBody, stepBody, surfacesOf } from '../src/world/physics.js';

const M = MAPS.sky;
const L = layoutOf(M);
const B = L.BOTTLE;
const G = L.GARDEN;
const surfaces = surfacesOf(M);
const onFloor = (x, y) => Math.abs(groundY(L, x) - y) <= 1 || surfaces.some((s) => x >= s.x1 - 1 && x <= s.x2 + 1 && Math.abs(s.yAt(x) - y) <= 2);
const floorAt = (x, y) => floorsOf(L).find(([a, b, fy]) => Math.abs(fy - y) <= 1 && x >= a && x <= b) ?? null;
const here = () => ({ ...M, springs: M.springs.map((s) => ({ ...s })), live: undefined, clock: 0 });
const still = { left: false, right: false, up: false, down: false, jump: false, jumpHeld: false };
const step = (b, map, keys) => {
  stepBody(b, map, { ...still, ...keys }, 1 / 60, { rider: true });
  map.clock += 1 / 60;
};

test('the bottle lies on its side, the garden running from the pond in its low corner up out of its neck', () => {
  assert.equal(M.look.painted, 'bottlegarden');
  for (const p of M.platforms) assert.ok(p.bare, `the floor at ${p.x},${p.y} is the garden's own (bare)`);
  for (const art of ['garden', 'glass']) assert.ok(M.platforms.find((p) => p.art === art).solid, `nothing drops through the ${art}`);
  for (let x = G.x0 + 60; x < G.x1 - 100; x += 40) {
    assert.ok(lineY(G.pts, x) < glassY(B, x, -1, 0), `the earth lies over the glass at ${x}`);
    assert.ok(lineY(G.pts, x) > glassY(B, x, 1, 0) + GLASS, `and under its top at ${x}`);
  }
  for (const [[ax, ay], [bx, by]] of G.pts.slice(1).map((p, i) => [G.pts[i], p])) assert.ok(Math.abs((by - ay) / (bx - ax)) <= 0.65, `the garden is too steep to run at ${ax}`);
  assert.ok(G.p0 > G.x0 && G.p1 < 880, 'the pond in its lowest corner');
});

test('you run the garden from the pond to the neck and back holding one key, and never through the glass', () => {
  const map = here();
  const b = createBody(G.p1 + 8, 1240);
  for (let i = 0; i < 60 * 20 && b.x < G.x1 - 20; i++) step(b, map, { right: true });
  assert.ok(b.x >= G.x1 - 20 && Math.abs(b.y - lineY(G.pts, b.x)) < 4, `up at the neck (${b.x.toFixed()},${b.y.toFixed()})`);
  for (let i = 0; i < 60 * 25; i++) step(b, map, { left: true });
  assert.ok(b.x > G.x0 - 12 && Math.abs(b.y - 1240) < 4, `held in by the glass at its base (${b.x.toFixed()},${b.y.toFixed()})`);
});

test('every floor is reached on steps the companions can take too, and so is the ground from every floor', () => {
  // (a companion's jump: 86 up, 44 across)
  const UP = 86;
  const SIDE = 44;
  const N = [...surfaces.map((s) => ({ x0: s.x1, x1: s.x2, yAt: s.yAt })), ...L.FLATS.map(([x0, x1, y]) => ({ x0, x1, yAt: () => y, foot: true }))].filter((f, i, a) => a.findIndex((g) => g.x0 === f.x0 && g.x1 === f.x1 && g.yAt(f.x0) === f.yAt(f.x0)) === i);
  const at = (x, y) => N.filter((f) => x >= f.x0 - 20 && x <= f.x1 + 20 && Math.abs(f.yAt(Math.min(f.x1, Math.max(f.x0, x))) - y) <= 10);
  const ways = new Map(N.map((f) => [f, new Set()]));
  const join = (from, to) => from.forEach((f) => to.forEach((g) => f !== g && ways.get(f).add(g)));
  for (const r of M.ropes) {
    join(at(r.x, r.top), at(r.x, r.bottom));
    join(at(r.x, r.bottom), at(r.x, r.top));
    assert.ok(at(r.x, r.top).length && at(r.x, r.bottom).length, `the climb at ${r.x} ends in the air`);
  }
  const bean = M.springs[0];
  join(at(bean.x, bean.y), N.filter((f) => f.x0 < bean.x && f.x1 > bean.x && f.yAt(bean.x) > bean.y - bean.up && f.yAt(bean.x) < bean.y - 100));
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
    assert.ok(foot.some((g) => reach([f]).has(g)), `no way down from the floor at ${f.x0},${f.yAt(f.x0)}`);
  }
});

test('the quests\' heights: the Roost and the terrace count, the cloud floor and the bottle\'s garden never do', () => {
  const visits = Object.values(QUESTS).flatMap((q) => (q.objectives ?? []).filter((o) => o.type === 'visit' && o.map === 'sky' && o.above != null).map((o) => [q.id, o.above]));
  assert.ok(visits.length >= 3, 'the story and the quests still come here');
  for (const [id, above] of visits) {
    assert.ok(floorsUp(L).some((f) => f.y < above && f.x1 - f.x0 > 200), `${id}: a real floor stands above ${above}`);
    assert.ok(G.pts.every(([, y]) => y >= above), `${id}: the garden in the bottle shouldn't count`);
  }
  assert.ok(M.scenery.find((s) => s.kind === 'watchbox').y < 360, "Rowan's watch box on the terrace, above 360");
});

test('every door stands on a floor with room round it, painted as its own, and joined both ways', () => {
  const kinds = { west: 'cave', theatre: 'theatre', peak: 'peak', starfall: 'starfall' };
  assert.deepEqual(M.portals.map((p) => p.id).sort(), Object.keys(kinds).sort());
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const fl = floorAt(p.x, y);
    assert.ok(fl, `the ${p.id} door at ${p.x},${y} stands on no floor`);
    if (p.x >= DOOR_ROOM) assert.ok(p.x - fl[0] >= DOOR_ROOM, `the ${p.id} door has no room on its west side`);
    if (p.x <= L.WIDTH - DOOR_ROOM) assert.ok(fl[1] - p.x >= Math.min(DOOR_ROOM, L.WIDTH - p.x), `the ${p.id} door has no room on its east side`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb crowds the ${p.id} door`);
    assert.equal(p.art?.kind, kinds[p.id]);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there && there.to === 'sky' && there.toPortal === p.id, `${p.id} and ${p.to}'s ${p.toPortal} lead to each other`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
  }
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.name, 'Sky Garden');
  assert.equal(M.town, 'grove');
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  for (const k of ['fruit', 'wood', 'fiber', 'herb']) assert.ok(M.nodes.some((n) => n.kind === k), `no ${k} spot`);
  assert.ok(M.nodes.some((n) => n.night), 'a night-only spot');
  const spot = SPOTS.sky?.[0];
  assert.ok(spot && spot.y === L.DOCK.y && spot.x >= L.DOCK.x0 && spot.x <= L.DOCK.x1, 'you fish off the dock');
  assert.ok(spot.bx > L.GAP.x0 && spot.bx < L.GAP.x1, 'into the gap in the clouds');
  assert.deepEqual(M.zones.map((z) => z.name), ['Cloud Meadows', 'Windsock Roost', 'Starlit Terrace']);
  assert.ok(M.habitats.marimo.home.x >= G.p0 && M.habitats.marimo.home.x <= G.p1, 'the Marimos are at home in the pond');
  // (Nimbelle's floor: src/data/maps.js puts her at 1200, between 700 and 1900)
  for (let x = 700; x <= 1900; x += 50) assert.equal(groundY(L, x), L.GY, 'the cloud floor is flat where Nimbelle floats');
});

test('the spawn rule: about three to a screen, each kind at its own height, none on a step or at a door', () => {
  const perScreen = (M.spawns.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(M.spawnRule && perScreen >= 2.4 && perScreen <= 3.4, `${perScreen.toFixed(2)} monsters a screen`);
  for (const s of M.spawns) {
    assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
    const p = M.platforms.find((q) => q.y === s.y && s.x >= q.x && s.x <= q.x + q.w);
    assert.ok(!p?.noSpawn, `a ${s.mob} on the small ${p?.art} at ${s.x},${s.y}`);
  }
  for (const k of ['marimo', 'glasssnail', 'starspirit']) assert.ok(M.spawns.some((s) => s.mob === k), `no ${k}`);
  assert.ok(M.spawns.some((s) => s.y === L.GY), 'on the cloud floor');
  assert.ok(M.spawns.some((s) => s.mob === 'marimo' && G.pts.some(([, y]) => y === s.y)), 'in the bottle');
  assert.ok(M.spawns.some((s) => s.mob === 'starspirit' && s.y === L.TOP), 'over the terrace');
});

test('nothing overlaps, floats or stands in a doorway; the lock leaves every prop where the map says', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const l of L.LOCKS) assert.ok(!l.why && Math.abs(l.x - l.from) <= 4, `${l.id}: ${l.why ?? `moved ${l.x - l.from} px: move it in the map`}`);
  const things = thingsOf(M);
  assert.ok(things.length >= 20);
  for (const t of things) {
    assert.ok(t.name && t.life?.length > 20, `${t.name ?? 'a thing'} at ${t.x},${t.y} has no life of its own`);
    assert.ok(onFloor(t.x, t.y), `${t.name} at ${t.x},${t.y} stands on no floor`);
  }
});

test('stepping on the bean waters it: it throws you up to the Roost', () => {
  const map = here();
  const bean = map.springs[0];
  const b = createBody(bean.x + 60, bean.y);
  for (let i = 0; i < 60 && bean.firedAt == null; i++) step(b, map, { left: true });
  assert.ok(bean.firedAt != null, 'one step on it is enough');
  for (let i = 0; i < 60 * 5; i++) step(b, map, {});
  const roost = M.platforms.find((p) => p.hole);
  assert.ok(Math.abs(b.y - roost.y) < 2 && b.x > roost.x && b.x < roost.x + roost.w, `on the Roost (${b.x.toFixed()},${b.y.toFixed()})`);
});

test("the cover's blown in a wave from the bean, stays blown a while, and then the garden hides again", () => {
  const map = here();
  const bean = map.springs[0];
  const near = (t) => ((map.clock = t), openAt(map, bean.x + 40, bean.y, 0.5));
  const far = (t) => ((map.clock = t), openAt(map, bean.x + 2400, bean.y, 0.5));
  assert.equal(near(5), 0, 'hidden till somebody waters it');
  bean.firedAt = 10;
  assert.ok(near(11.6) > 0.95, 'the nearest are out first');
  assert.equal(far(11.6), 0, 'the far ones have not heard');
  assert.ok(far(10 + 2400 / WAVE + 1.6) > 0.95, 'and then they have');
  map.clock = 20;
  assert.ok(blown(map) > 0.95, 'the whole sky with them');
  // (watered again while they're out, they only stay out longer: nobody blinks)
  bean.firedAt = 25;
  for (let t = 25; t < 25 + OUT; t += 0.5) assert.ok(near(t) > 0.95, `out at ${t}`);
  assert.equal(near(25 + OUT + 8), 0, 'and back in hiding');
  assert.equal(coverOf(here()).from, -1e9, 'a fresh visit finds them hidden');
});

test("the daisies are in the Ducks' nests only once Rowan's watch is kept", async () => {
  const { drawBottleStreet } = await import('../src/render/bottlegarden/index.js');
  const map = here();
  drawBottleStreet(null, map, { x: 0, y: 0 }, 640, 1, { x: 300, y: L.GY });
  assert.equal(map.live.daisies, false);
  drawBottleStreet(null, map, { x: 0, y: 0 }, 640, 2, { x: 300, y: L.GY, rowanDone: true });
  assert.equal(map.live.daisies, true);
  assert.ok(fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8').includes('rowanDone: world.char.quests?.rowan_watch'), 'the game tells the map');
});

test("the garden writes in letters it grew itself, each one drawn, and nobody is made up", () => {
  const boards = [...Object.values(SAYS).flat(), 'STILL HERE', 'SKY GARDEN', 'KEEP UPRIGHT', 'CRYSTAL CAVE', 'THEATRE ROW', 'FROZEN PEAK', 'STARFALL HEIGHTS'];
  for (const say of boards) for (const c of say.replaceAll(' ', '')) assert.ok(VINE_LETTERS.includes(c), `${say}: no "${c}" in letters.js`);
  for (const f of fs.readdirSync(new URL('../src/render/bottlegarden/', import.meta.url))) {
    const src = fs.readFileSync(new URL(`../src/render/bottlegarden/${f}`, import.meta.url), 'utf8');
    assert.ok(!/letterWords|fillText/.test(src), `${f} writes in a font`);
    assert.ok(!/Math\.random|Date\.now|performance\.now/.test(src.replace(/\/\/.*$/gm, '')), `${f} draws by chance or the real clock`);
  }
});

test('watering the bean is the same map: nothing of it is painted again', () => {
  const map = here();
  const was = layoutOf(map);
  Object.assign(map.springs[0], { firedAt: 3, firedX: 250 });
  assert.equal(layoutOf(map), was);
  map.springs[0].x += 10;
  assert.notEqual(layoutOf(map), was, 'moved in the studio, it is');
});

test('footsteps: turf in the garden and on the islands, glass on the bottle, wood on what it climbed, cloud outside', async () => {
  await import('../src/world/world.js');
  const { groundOf } = await import('../src/audio/listen.js');
  const on = (x, y) => groundOf({ map: M, body: { x, y, surface: surfaces.find((s) => x >= s.x1 && x <= s.x2 && Math.abs(s.yAt(x) - y) < 2) } });
  assert.equal(on(100, M.groundY), 'cloud');
  const want = { garden: 'grass', isle: 'grass', leaf: 'grass', glass: 'crystal', dock: 'wood', twigs: 'wood', cork: 'wood', tuft: 'cloud' };
  for (const p of M.platforms) {
    if (p.walk === false || !want[p.art]) continue;
    const x = p.x + p.w * 0.6;
    const y = p.pts ? lineY(p.pts, x) : p.y;
    assert.equal(on(x, y), want[p.art], `${p.art} at ${p.x}, ${p.y}`);
  }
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
