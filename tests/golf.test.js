// Fireball Golf, the Mage's second hotbar skill (2026-12-05, the player picked it, then: three big
// bounces along the floor, a proper golf swing, a big burst at the end). world/golf.js, data/golf.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { GOLF } from '../src/data/golf.js';
import { skillAt } from '../src/data/skills.js';
import { cooldownLeft } from '../src/world/combat.js';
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
  c.skills.fireballgolf = 1;
  c.hotkeys.KeyQ = { skill: 'fireballgolf' };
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
const reach = skillAt('fireballgolf', 1).reach;

test('she tees it up and drives it: three bounces along the floor, a splash on each, then the big burst', () => {
  const w = arena([]);
  tap(w);
  assert.equal(w.pose?.kind, 'mggolf');
  assert.ok(cooldownLeft(w, 'fireballgolf') > 0, 'cooldown started');
  assert.ok(w.fx.some((f) => f.kind === 'mggolftee'), 'the ball on the tee');
  run(w, GOLF.impact - 0.05);
  assert.ok(!w.fx.some((f) => f.kind === 'mggolfball'), 'still on the tee before the swing lands');
  const splashes = new Set();
  let top = 0;
  let burst = null;
  for (let i = 0; i < 180 && !burst; i++) {
    updateWorld(w, DT, idle);
    const ball = w.fx.find((f) => f.kind === 'mggolfball' && f.t < f.dur);
    if (ball) top = Math.max(top, w.map.groundY - ball.y);
    for (const f of w.fx) if (f.kind === 'mggolfsplash') splashes.add(f);
    burst = w.fx.find((f) => f.kind === 'mggolfburst');
  }
  assert.ok(top > 40, `it bounces up off the floor (${Math.round(top)} px)`);
  assert.equal(splashes.size, 3, 'the tee-off puff and a splash on each of the first two landings');
  assert.ok(burst, 'the big burst on the last landing');
  assert.ok(Math.abs(burst.x - (600 + GOLF.tee + reach)) < 4, `it bursts a full reach ahead (${Math.round(burst.x - 600)})`);
  assert.equal(w.golf, null, 'done');
});

test('everything it bowls through is bumped once, and everything round the burst is hit, on its feet', () => {
  const end = 600 + GOLF.tee + reach;
  const w = arena([720, 800, end - 20, end + 30]);
  tap(w);
  const hits = w.mobs.map(() => 0);
  const was = w.mobs.map((m) => m.hp);
  let up = 0;
  for (let i = 0; i < 160; i++) {
    updateWorld(w, DT, idle);
    w.mobs.forEach((m, j) => {
      if (m.hp < was[j]) hits[j]++;
      was[j] = m.hp;
    });
    up = Math.max(up, w.mobs[3].air ?? 0);
  }
  assert.ok(hits[0] >= 1 && hits[1] >= 1, `the ones on the way are hit (${hits})`);
  assert.ok(hits[2] >= 1 && hits[3] >= 1, 'the ones round the burst are hit');
  // (2026-12-12, the player: monsters only flinch, never knocked up. world/mobs.js onlyFlinches.)
  assert.equal(up, 0, `on its feet (${Math.round(up)})`);
});

test('she can walk out of the follow-through, and the ball flies on without her', () => {
  const w = arena([]);
  tap(w);
  run(w, GOLF.free + 0.02);
  const x = w.body.x;
  run(w, 0.3, keys(['ArrowLeft']));
  assert.ok(w.body.x < x - 20, 'she walks off');
  run(w, 1.2);
  assert.ok(w.fx.some((f) => f.kind === 'mggolfburst'), 'it still bursts');
});

test('knocked out of the swing before it lands, the ball fizzles on the tee', () => {
  const w = arena([]);
  tap(w);
  run(w, 0.2);
  w.pose = null;
  run(w, 1.5);
  assert.ok(!w.fx.some((f) => f.kind === 'mggolfball' || f.kind === 'mggolfburst'), 'nothing flies');
  assert.equal(w.golf, null);
});

test('the swing draws every frame, wound back behind her and through, and its effects and icon draw', () => {
  const d = GOLF.dur;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('mggolf', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
    assert.ok((mv.lift ?? 0) >= 0, `never sinks into the floor (frame ${f})`);
  }
  const at = (s) => moveAt('mggolf', s / d, d);
  const norm = (a) => ((((a % 360) + 540) % 360) - 180);
  const ad = at(GOLF.address + 0.06);
  assert.ok(norm(ad.weapon) > 95 && norm(ad.weapon) < 140 && ad.fore < 0.6, `the staff reaching forward along the floor to the ball, drawn short, at the address (${Math.round(ad.weapon)}, ${ad.fore.toFixed(2)})`);
  const topW = norm(at(GOLF.top).weapon);
  assert.ok(topW < -10 && topW > -90, `wound up high behind her at the top (${Math.round(topW)})`);
  assert.ok(at(GOLF.waggle).both > 0.9 && at(GOLF.impact).both > 0.9, 'both hands on it through the swing');
  assert.ok(at(GOLF.finish + 0.2).both < 0.1, 'one hand off to shade her eyes after');
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (const kind of ['mggolftee', 'mggolfball', 'mggolfsplash', 'mggolfburst']) {
    for (let p = 0; p <= 1; p += 0.05) assert.equal(drawMageFx(ctx, { kind, x: 0, y: 0, r: 80, dir: 1, trail: [[-20, 4], [-14, 2], [-8, 1], [-3, 0]], t: p, dur: 1, seed: 0.3 }, 0, 0, p), true, kind);
  }
  assert.ok(Array.isArray(SKILL_ART.fireballgolf()), 'has its icon');
});
