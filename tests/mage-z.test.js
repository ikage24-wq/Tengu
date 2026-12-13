// The Mage's Z string, Spell Volley (world/melee.js MG_STRING, 2026-12-04, the player's picks: "Z
// string first", "Cycle per hit", then "all ranged", "Spell Volley", "Mid range"): a fireball lob,
// a fan of ice crystals, a chain spark, and an orb bowled along the floor. And her command moves
// (2026-12-05, the player's picks "Flame Geyser", "Two shots + drop", "Ice Skid Shot").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from './support/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { moveAt } from '../src/render/moves.js';
import { drawMageFx, drawMageShot, drawMageTip } from '../src/render/mage-fx.js';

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
  // (Spaced like the string above: the fluid pass, 2026-12-05, made the lob a touch longer.)
  run(w, DT, keys(['KeyZ'], ['KeyZ']));
  run(w, 0.7);
  run(w, DT, keys(['KeyZ'], ['KeyZ']));
  run(w, 0.7);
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

test('up + Z: a pillar of fire erupts under the one ahead and hits it, from mid range; a monster stays on its feet', () => {
  const w = arena([820]);
  const before = w.mobs[0].hp;
  run(w, DT, keys(['ArrowUp', 'KeyZ'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'mggeyser');
  let air = 0;
  let spot = null;
  for (let i = 0; i < 70; i++) {
    run(w, DT, keys(['ArrowUp']));
    spot ??= w.fx.find((f) => f.kind === 'mggeyser');
    air = Math.max(air, w.mobs[0].air ?? 0);
  }
  assert.ok(spot && Math.abs(spot.x - 820) < 2, 'it erupts right under it');
  assert.ok(w.mobs[0].hp < before, 'it lands');
  // (2026-12-12, the player: monsters only flinch, never knocked up. world/mobs.js onlyFlinches.)
  assert.equal(air, 0, `on its feet (${air})`);
  // (Nothing there: it erupts on open floor ahead of her and hits nothing.)
  const empty = arena([]);
  run(empty, DT, keys(['ArrowUp', 'KeyZ'], ['KeyZ']));
  run(empty, 0.5);
  const f = empty.fx.find((e) => e.kind === 'mggeyser');
  assert.ok(f && f.x > 700 && f.x < 800, 'on open floor ahead');
});

test('in the air: a fire dart, a burst of crystals, then a bolt hammered down, each landing below', () => {
  const w = arena([700, 740]);
  run(w, DT, keys(['Space'], ['Space']));
  run(w, 0.3, keys(['Space']));
  const seen = [];
  for (let i = 0; i < 3; i++) {
    const before = w.mobs.map((m) => m.hp);
    run(w, DT, keys(['KeyZ'], ['KeyZ']));
    seen.push(w.pose?.kind);
    run(w, 0.2);
    assert.ok(!w.body.onGround, `${seen[i]} keeps her up`);
    run(w, 0.3);
    assert.ok(w.mobs.some((m, j) => m.hp < before[j]), `${seen[i]} lands`);
  }
  assert.deepEqual(seen, ['mgairfire', 'mgairice', 'mgairbolt']);
  assert.ok(w.fx.some((f) => f.kind === 'mgskybolt' && Math.abs(f.y - w.map.groundY) < 2), 'the bolt strikes the floor');
});

test('out of a run: she skids on a strip of ice and the shard runs through the whole line', () => {
  const w = arena([820, 860, 900]);
  w.body.x = 500;
  run(w, 0.4, keys(['ArrowRight']));
  const x0 = w.body.x;
  const before = w.mobs.map((m) => m.hp);
  run(w, DT, keys(['ArrowRight', 'KeyZ'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'mgskid');
  run(w, 0.9);
  assert.ok(w.body.x - x0 > 60, `she skids on (${Math.round(w.body.x - x0)} px)`);
  assert.ok(w.fx.some((f) => f.kind === 'mgicetrail'), 'the ice under her');
  assert.equal(w.mobs.filter((m, j) => m.hp < before[j]).length, 3, 'all three in the line');
});

test('every command pose draws, stays above the floor, and its effects draw without throwing', () => {
  for (const k of ['mggeyser', 'mgairfire', 'mgairice', 'mgairbolt', 'mgskid']) {
    for (let p = 0; p <= 1; p += 0.02) {
      const mv = moveAt(k, p, 0.55);
      assert.ok(mv, `${k} at ${p}`);
      assert.ok((mv.lift ?? 0) >= 0, `${k} never sinks into the floor at ${p.toFixed(2)}`);
    }
  }
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (const kind of ['mggeyser', 'mgskybolt', 'mgicetrail']) {
    for (let p = 0; p <= 1; p += 0.05) assert.equal(drawMageFx(ctx, { kind, x: 0, y: 0, ox: -60, oy: -150, tx: 90, ty: 0, r: 40, tall: 200, grow: 0.3, dir: 1, t: p, dur: 1, seed: 0.3 }, 0, 0, p), true, kind);
  }
  for (const shot of ['mgdart', 'mgshard']) for (let t = 0; t < 0.3; t += 0.05) assert.equal(drawMageShot(ctx, { shot, x: 0, y: 0, tx: 200, ty: 60, t, dur: 0.3 }, 100, 30, 1, { x: 0, y: 0 }), true);
  // the cast flashes and the glowing staff head
  for (const kind of ['mgcastfire', 'mgcastice', 'mgcastzap']) {
    for (let p = 0; p <= 1; p += 0.1) assert.equal(drawMageFx(ctx, { kind, x: 0, y: 0, dir: 1, t: p * 0.3, dur: 0.3, seed: 0.4 }, 0, 0, p), true, kind);
  }
  for (const el of ['fire', 'ice', 'zap']) for (let u = 0; u < 0.6; u += 0.03) drawMageTip(ctx, 0, 0, { el, from: 0.05, to: 0.3, seed: 0.6 }, u);
});

test('the staff head glows while she winds up each command move', () => {
  const w = arena([820]);
  run(w, DT, keys(['ArrowUp', 'KeyZ'], ['KeyZ']));
  assert.ok(w.fx.some((f) => f.kind === 'mgtip' && f.el === 'fire'), 'up+Z lights the staff head with fire');
  const s = arena([820]);
  run(s, DT, keys(['ArrowRight']));
  run(s, 0.3, keys(['ArrowRight']));
  run(s, DT, keys(['ArrowRight', 'KeyZ'], ['KeyZ']));
  assert.ok(s.fx.some((f) => f.kind === 'mgtip' && f.el === 'ice'), 'the run skid lights it with ice');
});

// (2026-12-13, the player: "bug found i cant look left or right when jumping".)
test('in the air she turns to look the way you hold, and shoots that way; mid-cast she keeps her facing', () => {
  const w = arena([500]);
  run(w, DT, keys(['Space'], ['Space']));
  run(w, 0.25, keys(['Space']));
  assert.equal(w.body.onGround, false);
  run(w, 0.1, keys(['ArrowLeft']));
  assert.equal(w.body.facing, -1, 'turned left in the air');
  const hp = w.mobs[0].hp;
  run(w, DT, keys(['ArrowLeft'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'mgairfire');
  run(w, 0.1, keys(['ArrowRight']));
  assert.equal(w.body.facing, -1, 'the cast keeps her facing');
  run(w, 0.6);
  assert.ok(w.mobs[0].hp < hp, 'the dart went left, into the one behind her');
});
