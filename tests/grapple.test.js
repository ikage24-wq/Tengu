// Grapple Arrow, the Archer's third hotbar skill (2026-12-05, the player's pick from the trick
// arrows: movement only, no damage, no cooldown). world/grapple.js, data/grapple.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { GRAPPLE } from '../src/data/grapple.js';
import { cooldownLeft } from '../src/world/combat.js';
import { moveAt } from '../src/render/moves.js';
import { drawArcherFx } from '../src/render/archer-fx.js';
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
  advanceJob(c, 'sunfeather');
  c.equipment.weapon = makeEquip('bow_0', {});
  c.skills.grapplearrow = 1;
  c.hotkeys.KeyQ = { skill: 'grapplearrow' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  w.map = { ...w.map, springs: [], platforms: [] };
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
// (Pressed with the arrows held, as a player would: the aim is read off the arrows.)
const press = (w, arrows = []) => {
  updateWorld(w, DT, keys(arrows));
  updateWorld(w, DT, keys(arrows, ['KeyQ']));
};
function ride(w, arrows = []) {
  press(w, arrows);
  assert.equal(w.pose?.kind, 'qvgrapple');
  const x0 = w.body.x;
  const y0 = w.body.y;
  let top = 0;
  let safe = false;
  let at = null;
  for (let i = 0; i < Math.round(GRAPPLE.arrive * 60) + 4; i++) {
    updateWorld(w, DT, idle);
    top = Math.max(top, y0 - w.body.y);
    if (w.grapple?.stage === 'zip' && w.invuln > 0) safe = true;
    if (w.grapple?.stage === 'free' && !at) at = { x: w.body.x, y: w.body.y };
  }
  return { dx: (at?.x ?? w.body.x) - x0, up: y0 - (at?.y ?? w.body.y), top, safe };
}

test('with no arrows held it zips her up and ahead, untouchable as she goes, then flings her on free; no cooldown', () => {
  const w = arena([700]);
  const was = w.mobs[0].hp;
  const r = ride(w);
  assert.ok(r.dx > 90 && r.up > 130, `up and ahead (${Math.round(r.dx)}, ${Math.round(r.up)})`);
  assert.ok(r.safe, 'untouchable through the zip');
  assert.equal(cooldownLeft(w, 'grapplearrow'), 0, 'no cooldown');
  assert.equal(w.mobs[0].hp, was, 'no damage');
  assert.ok(w.body.vy < 0 && w.body.vx > 0, 'flung on up and ahead');
  run(w, 2.5);
  assert.ok(w.body.onGround, 'and down again like any jump');
  assert.equal(w.grapple, null);
});

test('Up zips her straight up; forward alone low and far ahead; it works in the air too', () => {
  const u = ride(arena([]), ['ArrowUp']);
  assert.ok(Math.abs(u.dx) < 20 && u.up > 180, `straight up (${Math.round(u.dx)}, ${Math.round(u.up)})`);
  const f = ride(arena([]), ['ArrowRight']);
  assert.ok(f.dx > 180 && f.up > 40 && f.up < 110, `low and far ahead (${Math.round(f.dx)}, ${Math.round(f.up)})`);
  const a = arena([]);
  Object.assign(a.body, { y: a.map.groundY - 120, onGround: false, vy: 0 });
  const r = ride(a);
  assert.ok(r.up > 100, `from the air too (${Math.round(r.up)})`);
  // (And never anchored over the map's edge.)
  const e = arena([], 60);
  e.body.facing = -1;
  updateWorld(e, DT, keys(['ArrowLeft']));
  const l = ride(e, ['ArrowLeft']);
  assert.ok(e.body.x >= 0 && l.dx > -60, 'kept inside the map');
});

test('knocked out of it before the reel-in, the rope just falls away and she stays put', () => {
  const w = arena([]);
  press(w);
  run(w, GRAPPLE.stick / 1 + 0.02);
  const x = w.body.x;
  w.pose = null;
  run(w, 0.6);
  assert.ok(Math.abs(w.body.x - x) < 2 && w.body.onGround, 'never reeled');
  assert.equal(w.grapple, null);
  assert.ok(!w.fx.some((f) => f.kind === 'qvgrapple' && f.t < f.dur), 'the rope is gone');
});

test('the pose draws every frame, and its effects and icon draw', () => {
  const d = GRAPPLE.dur;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('qvgrapple', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
  }
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (let i = 0; i <= 40; i++) {
    const p = i / 40;
    const f = { kind: 'qvgrapple', x: 200, y: -180, hx: 20 + 150 * p, hy: -20 - 140 * p, ox: 10, oy: -24, dir: 1, k: Math.min(1, p * 4), stuck: p > 0.25, taut: p > 0.35, cut: p > 0.8 ? 0.8 : undefined, t: p, dur: 1e6, seed: 0.3 };
    assert.equal(drawArcherFx(ctx, f, 200, -180, 0), true);
  }
  for (let p = 0; p <= 1; p += 0.1) assert.equal(drawArcherFx(ctx, { kind: 'qvgrapplepop', x: 0, y: 0, dir: 1, t: p, dur: 1, seed: 0.3 }, 0, 0, p), true);
  assert.ok(Array.isArray(SKILL_ART.grapplearrow()), 'has its icon');
});
