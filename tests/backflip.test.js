// Backflip Shot, the Archer's sixth hotbar skill (2026-12-05, the player's pick from the second
// round of trick arrows; a getaway, so no cooldown). world/backflip.js, data/backflip.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { BACKFLIP } from '../src/data/backflip.js';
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
function arena(mobs = [], x0 = 600, boss = false) {
  const c = createCharacter('M', {});
  gainExp(c, 4e6);
  advanceJob(c, 'sunfeather');
  c.equipment.weapon = makeEquip('bow_0', {});
  c.skills.backflipshot = 1;
  c.hotkeys.KeyQ = { skill: 'backflipshot' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  w.map = { ...w.map, springs: [] };
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0, boss };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: x0, y: w.map.groundY, facing: 1, onGround: true });
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}
const tap = (w) => updateWorld(w, DT, keys([], ['KeyQ']));

test('she flips up and back away from them, untouchable, and lands on her feet a good way back; no cooldown', () => {
  const w = arena([]);
  tap(w);
  assert.equal(w.pose?.kind, 'qvbackflip');
  assert.equal(cooldownLeft(w, 'backflipshot'), 0, 'no cooldown: a getaway');
  assert.ok(w.invuln > 0.3, 'untouchable through the flip');
  let top = 0;
  for (let i = 0; i < Math.round(BACKFLIP.land * 60) + 4; i++) {
    updateWorld(w, DT, idle);
    top = Math.max(top, w.map.groundY - w.body.y);
  }
  assert.ok(top > BACKFLIP.high - 6, `up in an arc (${Math.round(top)})`);
  assert.ok(Math.abs(600 - BACKFLIP.back - w.body.x) < 6, `back she goes (${Math.round(600 - w.body.x)})`);
  assert.ok(w.body.onGround && Math.abs(w.body.y - w.map.groundY) < 1, 'on her feet');
  run(w, 0.4);
  assert.equal(w.backflip, null, 'done');
  tap(w);
  assert.equal(w.pose?.kind, 'qvbackflip', 'again at once');
});

test('at the top she looses three arrows fanned down at them, each hitting the first one it meets', () => {
  const w = arena([700, 760]);
  tap(w);
  const was = w.mobs.map((m) => m.hp);
  const arrows = new Set();
  let loosedAt = null;
  for (let i = 0; i < 90; i++) {
    updateWorld(w, DT, idle);
    for (const f of w.fx) if (f.kind === 'qvfliparrow') arrows.add(f);
    if (arrows.size && loosedAt == null) loosedAt = { y: w.map.groundY - w.body.y };
  }
  assert.equal(arrows.size, 3, 'three arrows');
  assert.ok(loosedAt.y > BACKFLIP.high * 0.8, `loosed near the top (${Math.round(loosedAt.y)})`);
  assert.ok([...arrows].every((f) => f.ang > 0 && f.ang < Math.PI / 2), 'all fanned down and ahead');
  assert.ok(w.mobs.some((m, i) => m.hp < was[i]), 'they hit');
  assert.equal(w.backflip, null, 'all done');
});

test('in the air it works too; knocked out of it, she falls and nothing flies', () => {
  const w = arena([]);
  Object.assign(w.body, { y: w.map.groundY - 80, onGround: false, vy: 0 });
  tap(w);
  run(w, BACKFLIP.land + 0.05);
  assert.ok(!w.body.onGround, 'still falling from where the flip ends');
  run(w, 1);
  assert.ok(w.body.onGround, 'and lands');
  const v = arena([]);
  tap(v);
  run(v, 0.05);
  v.pose = null;
  run(v, 1);
  assert.ok(!v.fx.some((f) => f.kind === 'qvfliparrow'), 'nothing flies');
  assert.equal(v.backflip, null);
});

test('the pose draws every frame, turns her all the way round within half a turn either way, and its effects and icon draw', () => {
  const d = BACKFLIP.dur;
  let most = 0;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('qvbackflip', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
    assert.ok(Math.abs(mv.tilt) <= Math.PI + 0.2, `frame ${f}: never past half a turn (${mv.tilt.toFixed(2)})`);
    most = Math.max(most, Math.abs(mv.tilt));
  }
  assert.ok(most > 3, 'it goes upside down on the way round');
  const end = moveAt('qvbackflip', 1, d);
  assert.ok(Math.abs(end.tilt) < 0.05, 'upright at the end');
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (let p = 0; p <= 1; p += 0.05) {
    assert.equal(drawArcherFx(ctx, { kind: 'qvfliparrow', x: 0, y: 0, ox: -40, oy: -20, dir: 1, ang: 0.4, stuck: p > 0.6 ? 0.6 : -1, t: p, dur: 1e6, seed: 0.3 }, 0, 0, p), true);
    assert.equal(drawArcherFx(ctx, { kind: 'qvflippuff', x: 0, y: 0, dir: -1, t: p, dur: 0.45, seed: 0.3 }, 0, 0, p), true);
  }
  assert.ok(Array.isArray(SKILL_ART.backflipshot()), 'has its icon');
});
