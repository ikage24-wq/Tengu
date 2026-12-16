// Painted Ember Crag (render/hotiron/, the 2026-12-16 remake, docs/remakes/ember-crag.md): the First Smith's tools, as big
// as hills, and the warriors who moved into them. Everything it paints is read from its map (layout.js layoutOf), so
// what's edited in the studio is what the game draws. These hold the town together.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { SWEETHEARTS } from '../src/data/sweethearts.js';
import { layoutOf, thingsOf, BACK, DOOR_ROOM, DOOR_CLEAR } from '../src/render/hotiron/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.crag;
const L = layoutOf(M);
const DIR = new URL('../src/render/hotiron/', import.meta.url);
const yOn = (p, x) => { if (!p.pts) return p.y; for (let i = 1; i < p.pts.length; i++) if (x <= p.pts[i][0]) { const [a, b] = [p.pts[i - 1], p.pts[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return p.pts.at(-1)[1]; };
const onFloor = (x, y) => Math.abs(L.groundY(x) - y) <= 2 || M.platforms.some((p) => x >= p.x && x <= p.x + p.w && Math.abs(yOn(p, x) - y) <= 3);
const flat = (x, r) => Math.abs(L.groundY(x - r) - L.groundY(x + r)) < 1;

test('every tool is there, and every ledge is painted as part of one', () => {
  assert.equal(M.look.painted, 'hotiron');
  const arts = ['shield', 'horn', 'dome', 'fist', 'file', 'rung', 'ingot', 'chain', 'rock', 'guard', 'pommel', 'handle', 'face', 'crucible', 'back', 'wing', 'joint', 'tail'];
  for (const p of M.platforms) assert.ok(p.bare && arts.includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  for (const a of arts) assert.ok(M.platforms.some((p) => p.art === a), `no ${a} to stand on`);
  for (const k of ['HELMET', 'GAUNTLET', 'TONGS', 'SWORD', 'HEARTH', 'BOARD', 'THIMBLE', 'TORA', 'FORGE', 'TANKARD', 'RAIL', 'FACE']) assert.ok(L[k], `the crag has lost its ${k}`);
  assert.deepEqual(M.zones.map((z) => z.name), ['Training Yard', 'Arena Plateau', 'Hearth Square', 'Forge Row']);
});

test('each ledge lies on the tool it belongs to', () => {
  // the dome on the helmet between its horns; the file in the fist; the chain from the tongs to the sword's guard
  assert.ok(L.DOME.x < L.HELMET.x && L.DOME.x + L.DOME.w > L.HELMET.x);
  assert.ok(L.HORNS[0].x + L.HORNS[0].w <= L.DOME.x && L.HORNS[1].x >= L.DOME.x + L.DOME.w);
  assert.equal(L.FILE.x, L.FIST.x + L.FIST.w);
  assert.ok(Math.abs(L.INGOT.mid - L.TONGS.x) < 3, 'the hot bar is in the jaws');
  assert.ok(L.CHAIN.x > L.INGOT.x + L.INGOT.w && L.CHAIN.x + L.CHAIN.w <= L.GUARD.x + 2 && L.GUARD.x - (L.CHAIN.x + L.CHAIN.w) < 20);
  for (const p of [L.ROCK, L.GUARD, L.POMMEL]) assert.ok(Math.abs(p.mid - L.SWORD.x) < 2, 'the sword stands straight');
  assert.ok(L.POMMEL.y < L.GUARD.y && L.GUARD.y < L.ROCK.y - 200);
  assert.equal(L.SWORD.x, M.plaza);
  // the sparring ring is on the anvil's face, under what the tongs hold
  assert.ok(L.TONGS.x > L.FACE[0] && L.TONGS.x < L.FACE[1]);
  // a display only: no pulling, no queue, no tally (the player's pick, 2026-12-06)
  const src = fs.readdirSync(DIR).map((f) => fs.readFileSync(new URL(f, DIR), 'utf8')).join('\n');
  assert.ok(!/PULLS IT OUT|TRIED TODAY|tally/i.test(src));
});

test('every ladder goes from a floor to a floor, and each spring lies on its own ledge', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(r.ladder && onFloor(r.x, r.top), `the ladder at ${r.x} leans on nothing at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the ladder at ${r.x} ends in the air at ${r.bottom}`);
  }
  for (const s of M.springs) {
    const p = M.platforms.find((q) => q.art === s.art);
    assert.ok(p && p.y === s.y && Math.abs(p.x + p.w / 2 - s.x) <= 2, `the ${s.art} spring isn't on its ledge`);
  }
});

test('the moving crucible waits for nobody long, and runs along its rail', () => {
  const run = M.platforms.filter((p) => p.drift);
  assert.equal(run.length, 1);
  assert.ok(run[0].drift.period <= 15, 'a wait of more than fifteen seconds');
  assert.ok(L.RAIL.x0 < run[0].x && L.RAIL.x1 > run[0].x + run[0].w + run[0].drift.dx);
});

test('slopes are easy to run on', () => {
  for (let i = 1; i < M.terrain.length; i++) { const [a, b] = [M.terrain[i - 1], M.terrain[i]]; assert.ok(Math.abs((b[1] - a[1]) / (b[0] - a[0])) <= 0.65, `too steep at ${a[0]}`); }
});

test('the doors have room, and each is joined both ways', () => {
  assert.deepEqual(M.portals.map((p) => p.id).sort(), ['ridge', 'south', 'start', 'swh_rowan']);
  for (const p of M.portals.filter((q) => !q.hidden)) {
    assert.ok(onFloor(p.x, p.y ?? L.GY) && flat(p.x, DOOR_ROOM - 4), `the ${p.id} door is not on level ground`);
    for (const r of M.ropes) if (r.bottom >= (p.y ?? L.GY) - 4) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a ladder at ${r.x} crowds the ${p.id} door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there && there.to === 'crag' && there.toPortal === p.id, `${p.id} isn't joined both ways`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.deepEqual([at('south').to, at('south').art.kind], ['canyon', 'horseshoe']);
  assert.deepEqual([at('ridge').to, at('ridge').art.kind], ['ridge', 'calipers']);
  assert.equal(SWEETHEARTS.rowan.map, 'crag');
  assert.equal(at('swh_rowan').x, L.GAUNTLET.x, "Rowan's door is the gauntlet's");
});

test('what the game needs here survived the remake', () => {
  const who = (id) => M.npcs.find((q) => q.id === id);
  for (const id of ['brann', 'posy', 'tora']) assert.ok(who(id) && flat(who(id).x, 24), `${id} stands on a slope, or is gone`);
  assert.ok(Math.abs(who('brann').x - L.HELMET.x) < 200);
  assert.ok(Math.abs(who('posy').x - L.BOARD.x) < 120);
  assert.ok(Math.abs(who('tora').x - L.TORA.x) < 200);
  for (const k of ['stove', 'bench', 'gacha']) assert.ok(flat(M[k], 30), `the ${k} stands on a slope`);
  assert.ok(Math.abs(M.bench - L.TORA.x) < 400);
  assert.equal(M.job, 'warrior');
  assert.equal(M.isTown, true);
  assert.ok(M.lamps.length >= 5);
  assert.equal((M.spawns ?? []).length, 0, 'no monsters in town');
  // nobody idles in the dragon's mouth; the lamplighter skips the fires that burn day and night
  assert.ok(M.standClear.some(([a, b]) => a < L.FORGE.x - 340 && b > L.FORGE.x - 240), "the dragon's mouth is kept clear");
  for (const l of M.lamps.filter((q) => ['hearth', 'forge', 'ingot'].includes(q.art))) assert.ok(l.fire, `the ${l.art} is a fire, not a lamp to light`);
});

test("the town's scenes are staged where things now stand", async () => {
  const { SIDE_SCENES: S } = await import('../src/data/scenes.js');
  const steps = (id) => S[id].flatMap((s) => s.together ?? [s]);
  const pump = L.WING.mid;
  for (const id of ['tora_bellows_done', 'cores_done']) {
    for (const s of steps(id).filter((q) => q.walk && typeof q.to === 'number')) {
      if (s.walk === 'tora') assert.ok(Math.abs(s.to - pump) < 90, `${id}: Tora pumps the bellows at ${s.to}`);
      if (s.walk === 'player') assert.ok(s.to > L.FORGE.x - 240 && s.to < L.FORGE.x - 160, `${id}: you stand by the fire at ${s.to}`);
    }
  }
  const look = steps('tora_handles_done').find((s) => s.cam?.x != null);
  assert.ok(Math.abs(look.cam.x - pump) < 120, 'the camera looks at the bellows');
  const placed = steps('brann_howl_done').find((s) => s.place === 'tora');
  assert.ok(placed && Math.abs(placed.x - M.npcs.find((n) => n.id === 'brann').x) < 500, 'Tora comes in near Brann');
});

test('nothing overlaps, floats or stands in a doorway; everything has life', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const t of thingsOf(M)) assert.ok(t.life, `${t.id} just stands there`);
  assert.ok(BACK.length >= 4);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(DIR)) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(f, DIR), 'utf8').replace(/\/\/.*$/gm, '').replace(/#[0-9a-f]{6}/gi, '');
    assert.deepEqual(src.match(/(?<![\w.#])[1-4]\d{3}(?![\w.])/g) ?? [], [], `${f} places something by a number`);
  }
});

test("the dragon's states: asleep, her fire lit by the cores, awake with the wind; Hearthguard hung once Brann has it", async () => {
  const { ironState } = await import('../src/render/hotiron/index.js');
  const map = { ...M };
  let s = ironState(map, {}, 0);
  assert.deepEqual([Boolean(s.wind), s.shield, s.cores], [false, false, false]);
  s = ironState(map, { wind: true, shieldHung: true, coresLit: true, x: 400 }, 0.1);
  assert.deepEqual([Boolean(s.wind), s.shield, s.cores], [true, true, true]);
  const scene = fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  assert.ok(/shieldHung: world\.char\.quests\?\.brann_howl\?\.state === 'done'/.test(scene));
  assert.ok(/coresLit: world\.char\.quests\?\.tora_cores\?\.state === 'done'/.test(scene));
});
