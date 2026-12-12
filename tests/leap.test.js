// Leap Slam, the Warrior's big hop (2026-12-04, the player picked it; then: the arrow keys steer it,
// the landing pops everything near it up, a cannonball pose). world/leap.js, data/leap.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { LEAP } from '../src/data/leap.js';
import { cooldownLeft } from '../src/world/combat.js';
import { moveAt } from '../src/render/moves.js';

const DT = 1 / 60;
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const idle = keys([]);
const run = (w, seconds, input = idle) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateWorld(w, DT, input);
};
function arena(mobs = [], opts = {}) {
  const c = createCharacter('W', {});
  gainExp(c, 4e6);
  advanceJob(c, 'warrior');
  c.equipment.weapon = makeEquip('sword_0', {});
  c.skills.leapslam = 1;
  c.hotkeys.KeyQ = { skill: 'leapslam' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  // (A flat stretch of floor with nothing overhead, or just the one ledge asked for.)
  w.map = { ...w.map, springs: [], platforms: opts.ledge ? [opts.ledge(w.map.groundY)] : [] };
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0, ...(opts.boss ? { boss: true } : null) };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: 600, y: w.map.groundY, facing: 1, onGround: true });
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}
// Leaps holding `held` keys; returns how far it went, how high, and what she landed in.
function leap(w, held = []) {
  const x0 = w.body.x;
  const y0 = w.body.y;
  updateWorld(w, DT, keys(held, ['KeyQ']));
  let top = 0;
  let landed = false;
  let ball = false;
  for (let i = 0; i < 240 && !landed; i++) {
    updateWorld(w, DT, keys(held));
    top = Math.max(top, y0 - w.body.y);
    if (w.pose?.kind === 'wrleapfall') ball = true;
    if (w.pose?.kind === 'wrleapland') landed = true;
  }
  return { far: w.body.x - x0, top, landed, ball };
}

test('a leap: crouch, up in an arc, a cannonball down, THUD; the cooldown starts', () => {
  const w = arena([]);
  const r = leap(w);
  assert.ok(cooldownLeft(w, 'leapslam') > 0, 'cooldown');
  assert.ok(r.landed && r.ball, 'curled up and landed');
  assert.ok(r.far > 120 && r.far < 320, `a middle arc ahead (${Math.round(r.far)} px)`);
  assert.ok(r.top > 100, `up high (${Math.round(r.top)} px)`);
  assert.ok(w.body.onGround);
});

test('Up held leaps high, forward held leaps far', () => {
  const mid = leap(arena([]));
  const high = leap(arena([]), ['ArrowUp']);
  const far = leap(arena([]), ['ArrowRight']);
  assert.ok(high.top > mid.top + 40, `higher (${Math.round(high.top)} vs ${Math.round(mid.top)})`);
  assert.ok(far.far > mid.far + 60, `further (${Math.round(far.far)} vs ${Math.round(mid.far)})`);
});

test('the landing hits everything near it, on its feet; one far off is left alone', () => {
  const w = arena([900, 960, 1400]);
  // (Far: lands round 600 + ~300.)
  const hp0 = w.mobs.map((m) => m.hp);
  leap(w, ['ArrowRight']);
  run(w, 0.15);
  const [a, b, far] = w.mobs;
  assert.ok(a.hp < hp0[0] && b.hp < hp0[1], 'both near ones hit');
  // (2026-12-12, the player: monsters only flinch, never knocked up. world/mobs.js onlyFlinches.)
  assert.ok(!(a.air > 0) && !(b.air > 0), `on their feet (${Math.round(a.air ?? 0)}, ${Math.round(b.air ?? 0)})`);
  assert.equal(far.hp, hp0[2], 'the far one untouched');
});

test('Up held, she leaps up onto a ledge above her and lands on it', () => {
  const w = arena([], { ledge: (g) => ({ x: 560, y: g - 140, w: 260, h: 12 }) });
  const r = leap(w, ['ArrowUp']);
  assert.ok(r.landed);
  assert.ok(Math.abs(w.body.y - (w.map.groundY - 140)) < 2, `on the ledge (${Math.round(w.map.groundY - w.body.y)} px up)`);
});

test('a boss is hit but never popped up', () => {
  const w = arena([925], { boss: true });
  const hp = w.mobs[0].hp;
  leap(w, ['ArrowRight']);
  run(w, 0.15);
  assert.ok(w.mobs[0].hp < hp);
  assert.ok(!((w.mobs[0].air ?? 0) > 4));
});

test('free to walk off the landing soon after: never stuck in it', () => {
  const w = arena([]);
  leap(w);
  run(w, LEAP.landFree + 0.02);
  updateWorld(w, DT, keys(['ArrowRight']));
  assert.equal(w.pose, null);
});

test('the drawing: every frame finite', () => {
  for (const [k, d] of [['wrleap', LEAP.rise], ['wrleapfall', 1], ['wrleapland', LEAP.land]]) {
    for (let f = 0; f <= d * 60; f++) {
      const mv = moveAt(k, f / 60 / d, d);
      for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `${k} frame ${f}`);
    }
  }
});
