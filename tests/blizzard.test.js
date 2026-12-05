// Blizzard, the Mage's fourth hotbar skill (2026-12-05, the player picked it, then: a slow walk,
// pull in + blast out, up to 3 seconds held; remade as a cast with the staff held up).
// world/blizzard.js, data/blizzard.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { BLIZZ, blizzDur, blizzStop } from '../src/data/blizzard.js';
import { cooldownLeft } from '../src/world/combat.js';
import { BLIZZ_FEEL } from '../src/world/blizzard.js';
import { moveAt } from '../src/render/moves.js';
import { drawMageFx } from '../src/render/mage-fx.js';
import { SKILL_ART } from '../src/render/icons/skills.js';

const DT = 1 / 60;
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const idle = keys([]);
const run = (w, seconds, input = idle) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateWorld(w, DT, input);
};
function arena(mobs = [], x0 = 600) {
  const c = createCharacter('M', {});
  gainExp(c, 4e6);
  advanceJob(c, 'tidemage');
  c.equipment.weapon = makeEquip('staff_0', {});
  c.skills.blizzard = 1;
  c.hotkeys.KeyQ = { skill: 'blizzard' };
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
  Object.assign(w.body, { x: x0, y: w.map.groundY, facing: 1, onGround: true });
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}
const tap = (w) => updateWorld(w, DT, keys([], ['KeyQ']));

test('a tap casts a short while: everything in its wide reach is hit and chilled, never moved', () => {
  const w = arena([755, 445, 1000]);
  tap(w);
  assert.equal(w.pose?.kind, 'mgblizz');
  assert.ok(cooldownLeft(w, 'blizzard') > 0, 'cooldown started');
  assert.ok(w.fx.some((f) => f.kind === 'mgblizz') && w.fx.some((f) => f.kind === 'mgblizzback'), 'its storm, both halves');
  const hp = w.mobs.map((m) => m.hp);
  const xs = w.mobs.map((m) => m.x);
  run(w, 0.7);
  assert.ok(w.mobs[0].hp < hp[0] && w.mobs[1].hp < hp[1], 'both sides, far out, are hit');
  assert.equal(w.mobs[2].hp, hp[2], 'one past its reach is not');
  assert.ok(w.mobs[0].chillUntil > w.now && w.mobs[0].slowK < 0.6, `chilled, slowed to half (${w.mobs[0].slowK})`);
  assert.ok(w.fx.some((f) => f.kind === 'mgchill' && f.mob === w.mobs[0]), 'frost drawn on it');
  run(w, 1.5);
  assert.ok(w.mobs.every((m, i) => Math.abs(m.x - xs[i]) < 2), 'nothing pulled in or knocked away');
  assert.equal(w.blizz, null);
  assert.ok(!w.fx.some((f) => f.kind === 'mgblizz' && f.t < f.dur), 'the storm gone');
  run(w, BLIZZ_FEEL.chill);
  assert.ok(!(w.mobs[0].chillUntil > w.now), 'the chill wears off');
});

test('held, it keeps going up to three seconds, chipping again and again', () => {
  const w = arena([690]);
  tap(w);
  let hits = 0;
  let last = w.mobs[0].hp;
  for (let i = 0; i < 4 * 60; i++) {
    updateWorld(w, DT, keys(['KeyQ']));
    if (w.mobs[0].hp < last) hits++;
    last = w.mobs[0].hp;
    if (w.blizz?.letGo) break;
  }
  const e = w.pose ? w.pose.dur - w.pose.t : 0;
  assert.ok(e > BLIZZ.most - 0.1 && e < BLIZZ.most + BLIZZ.fin + 0.2, `it ends by itself at the most (${e.toFixed(2)})`);
  assert.ok(hits >= 8, `chipped again and again (${hits})`);
  assert.ok(Math.abs(w.mobs[0].x - 690) < 2, 'never pulled');
});

test('she strolls slowly along while casting, and cannot jump out of it', () => {
  const w = arena([]);
  tap(w);
  run(w, 0.3, keys(['KeyQ']));
  const x = w.body.x;
  run(w, 1, keys(['KeyQ', 'ArrowRight']));
  const moved = w.body.x - x;
  assert.ok(moved > 10, `she moves (${moved.toFixed(1)})`);
  const v = arena([]);
  run(v, 1, keys(['ArrowRight']));
  assert.ok(moved < 0.6 * (v.body.x - 600), 'slower than her walk');
  run(w, 0.2, keys(['KeyQ', 'Space']));
  assert.ok(w.body.onGround, 'no jumping out of it');
  assert.equal(w.pose?.kind, 'mgblizz');
});

test('hit out of it, the swirl goes and nothing more lands', () => {
  const w = arena([660]);
  tap(w);
  run(w, 0.1, keys(['KeyQ']));
  w.pose = null;
  run(w, 2);
  assert.equal(w.blizz, null);
  assert.ok(!w.fx.some((f) => f.kind === 'mgblizz' && f.t < f.dur), 'the storm gone');
});

test('the pose draws every frame (a tap and a long hold), staff held up, and the effects and icon draw', () => {
  for (const dur of [blizzDur(BLIZZ.tap), blizzDur(BLIZZ.most)]) {
    for (let f = 0; f <= dur * 60; f++) {
      const mv = moveAt('mgblizz', f / 60 / dur, dur);
      for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
      assert.ok((mv.lift ?? 0) >= 0, `never sinks into the floor (frame ${f})`);
    }
    const mid = moveAt('mgblizz', 0.6 / dur, dur);
    const norm = (a) => ((((a % 360) + 540) % 360) - 180);
    assert.ok(mid.both > 0.9 && mid.arm > 115 && mid.arm < 145 && Math.abs(norm(mid.weapon)) < 10, `held up out in front in both hands, upright, as she casts (${Math.round(mid.arm)}, ${Math.round(mid.weapon)})`);
    assert.ok(mid.stroll > 0.9, 'her own walk strolls under it');
    const T = blizzStop(dur);
    assert.ok(Math.abs(moveAt('mgblizz', (T + BLIZZ.fin) / dur, dur).weapon) < 15, 'still held up as she lets go');
  }
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (const kind of ['mgblizz', 'mgblizzback', 'mgchill']) {
    for (let e = 0; e <= 2; e += 0.05) assert.equal(drawMageFx(ctx, { kind, x: 0, y: 0, h: 30, w: 30, R: 180, e, D: 2.5, size: 0.9, dir: 1, t: e / 2, dur: 1, seed: 0.3 }, 0, 0, e / 2), true, kind);
  }
  assert.ok(Array.isArray(SKILL_ART.blizzard()), 'has its icon');
});
