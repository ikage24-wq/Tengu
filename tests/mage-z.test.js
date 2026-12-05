// The Mage's Z string, Spell Volley (world/melee.js MG_STRING, 2026-12-04, the player's picks: "Z
// string first", "Cycle per hit", then "all ranged", "Spell Volley", "Mid range"): a fireball lob,
// a fan of ice crystals, a chain spark, and an orb bowled along the floor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { moveAt } from '../src/render/moves.js';
import { drawMageFx, drawMageShot } from '../src/render/mage-fx.js';

const DT = 1 / 60;
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const run = (w, seconds, input = keys([])) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateWorld(w, DT, input);
};
function arena(mobs) {
  const c = createCharacter('M', {});
  gainExp(c, 4e6);
  advanceJob(c, 'tidemage');
  c.equipment.weapon = makeEquip('staff_0', {});
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  w.map = { ...w.map, springs: [] };
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0 };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: 600, y: w.map.groundY, facing: 1, onGround: true });
  return w;
}

test('Z four times: lob, fan, chain, roll, every one landing from mid range', () => {
  const w = arena([800, 850, 900]);
  const seen = [];
  for (let i = 0; i < 4; i++) {
    const before = w.mobs.map((m) => m.hp);
    run(w, DT, keys(['KeyZ'], ['KeyZ']));
    seen.push(w.pose?.kind);
    run(w, i === 3 ? 1.2 : 0.7);
    assert.ok(w.mobs.some((m, j) => m.hp < before[j]), `${seen[i]} lands`);
  }
  assert.deepEqual(seen, ['mglob', 'mgfan', 'mgchain', 'mgroll']);
});

test('the chain jumps on to the two nearest, the fan sends every crystal at a lone target', () => {
  const w = arena([800, 900, 1000]);
  run(w, DT, keys(['KeyZ'], ['KeyZ']));
  run(w, 0.4);
  run(w, DT, keys(['KeyZ'], ['KeyZ']));
  run(w, 0.4);
  const before = w.mobs.map((m) => m.hp);
  run(w, DT, keys(['KeyZ'], ['KeyZ']));
  run(w, 0.8);
  assert.equal(w.mobs.filter((m, j) => m.hp < before[j]).length, 3, 'all three by the chain');
  const lone = arena([780]);
  run(lone, DT, keys(['KeyZ'], ['KeyZ']));
  run(lone, 0.5);
  run(lone, DT, keys(['KeyZ'], ['KeyZ']));
  let n = 0;
  for (let i = 0; i < 40; i++) {
    run(lone, DT);
    n = Math.max(n, lone.fx.filter((f) => f.kind === 'projectile' && f.shot === 'mgcrystal' && f.mob === lone.mobs[0]).length);
  }
  assert.equal(n, 3, 'three crystals at the one');
});

test('every pose of the string draws, and every effect draws without throwing', () => {
  for (const k of ['mglob', 'mgfan', 'mgchain', 'mgroll']) for (let p = 0; p <= 1; p += 0.05) assert.ok(moveAt(k, p, 0.5), `${k} at ${p}`);
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (const kind of ['mgfireburst', 'mghitfire', 'mghitice', 'mghitzap', 'mghittri', 'mgchainarc']) {
    for (let p = 0; p <= 1; p += 0.1) assert.equal(drawMageFx(ctx, { kind, x: 0, y: 0, tx: 90, ty: 0, h: 30, dir: 1, t: p * 0.5, dur: 0.5, seed: 0.3 }, 0, 0, p), true, kind);
  }
  for (const shot of ['mgspark', 'mgfireball', 'mgcrystal', 'mgrollorb']) for (let t = 0; t < 0.3; t += 0.05) assert.equal(drawMageShot(ctx, { shot, x: 0, y: 0, tx: 200, ty: 0, t, dur: 0.3 }, 100, 0, 1, { x: 0, y: 0 }), true);
});
