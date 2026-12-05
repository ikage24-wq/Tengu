// Thunder Blink, the Mage's fifth hotbar skill (2026-12-05, the player: "One long zap", "Becomes a
// lightning streak", "It's a utility skill so no dmg", "Can dash on any direction").
// world/tblink.js, data/tblink.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { groundAt } from '../src/world/physics.js';
import { TBLINK } from '../src/data/tblink.js';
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
function arena(mobs = [], x0 = 900) {
  const c = createCharacter('M', {});
  gainExp(c, 4e6);
  advanceJob(c, 'tidemage');
  c.equipment.weapon = makeEquip('staff_0', {});
  c.skills.thunderblink = 1;
  c.hotkeys.KeyQ = { skill: 'thunderblink' };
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
  Object.assign(w.body, { x: x0, y: groundAt(w.map, x0), facing: 1, onGround: true });
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}
// Press the key with these arrows held (the arrows let go the frame after, as a player would).
const blink = (w, arrows = []) => updateWorld(w, DT, keys(arrows, ['KeyQ']));

test('tapped with no arrows she zips a long way straight ahead, hidden as a streak, and pops out', () => {
  const w = arena([]);
  const x0 = w.body.x;
  blink(w);
  assert.equal(w.pose?.kind, 'mgtblink');
  assert.equal(cooldownLeft(w, 'thunderblink'), 0, 'no cooldown (the player: "No cooldown on teleport")');
  assert.ok(w.fx.some((f) => f.kind === 'mgtblinkin'), 'the crackle');
  run(w, TBLINK.go + 0.02);
  assert.ok(w.fx.some((f) => f.kind === 'mgtblink'), 'the streak');
  assert.ok(w.tblink?.gone && !w.tblink.popped, 'hidden as the streak');
  assert.ok(w.invuln > 0, 'untouchable as she goes');
  run(w, TBLINK.out - TBLINK.go);
  assert.ok(w.fx.some((f) => f.kind === 'mgtblinkout'), 'pops out');
  assert.ok(w.body.x - x0 > TBLINK.side * 0.9, `a long way (${Math.round(w.body.x - x0)} px)`);
  assert.ok(Math.abs(w.body.y - groundAt(w.map, w.body.x)) < 2 && w.body.onGround, 'standing on the floor');
  run(w, TBLINK.dur);
  assert.equal(w.tblink, null, 'done');
});

test('every one of the eight directions takes her that way', () => {
  for (const [arrows, sx, sy] of [
    [['ArrowRight'], 1, 0], [['ArrowLeft'], -1, 0], [['ArrowUp'], 0, -1],
    [['ArrowUp', 'ArrowRight'], 1, -1], [['ArrowUp', 'ArrowLeft'], -1, -1],
    [['ArrowDown', 'ArrowRight'], 1, 0], [['ArrowDown', 'ArrowLeft'], -1, 0],
  ]) {
    const w = arena([]);
    const { x, y } = w.body;
    blink(w, arrows);
    run(w, TBLINK.go + 0.03);
    const dx = w.body.x - x;
    const dy = w.body.y - y;
    if (sx) assert.ok(Math.sign(dx) === sx && Math.abs(dx) > 100, `${arrows}: sideways ${Math.round(dx)}`);
    else assert.ok(Math.abs(dx) < 2, `${arrows}: straight up (${Math.round(dx)})`);
    if (sy < 0) assert.ok(dy < -90, `${arrows}: up into the air (${Math.round(dy)})`);
    else assert.ok(Math.abs(w.body.y - groundAt(w.map, w.body.x)) < 2, `${arrows}: on the floor, never under it`);
    if (sx) assert.equal(w.body.facing, sx, `${arrows}: facing the way she went`);
  }
});

test('up into the air she comes out there and falls back to the floor', () => {
  const w = arena([]);
  blink(w, ['ArrowUp']);
  run(w, TBLINK.out + 0.02);
  assert.ok(!w.body.onGround, 'in the air');
  const top = w.body.y;
  run(w, 2);
  assert.ok(w.body.y > top + 60 && w.body.onGround, 'fell back down');
});

test('down from the air brings her to the floor, and the map edge stops her', () => {
  const w = arena([]);
  w.body.y -= 120;
  w.body.onGround = false;
  blink(w, ['ArrowDown']);
  run(w, TBLINK.go + 0.03);
  assert.ok(Math.abs(w.body.y - groundAt(w.map, w.body.x)) < 2, 'on the floor, not under it');
  const e = arena([], 60);
  blink(e, ['ArrowLeft']);
  run(e, TBLINK.go + 0.03);
  assert.ok(e.body.x >= 19 && e.body.x < 60, `kept in the map (${Math.round(e.body.x)})`);
});

test('she passes through monsters without hurting them', () => {
  const w = arena([960, 1020, 1080]);
  const hp = w.mobs.map((m) => m.hp);
  blink(w);
  run(w, TBLINK.dur + 0.3);
  assert.deepEqual(w.mobs.map((m) => m.hp), hp, 'no damage');
  assert.ok(w.body.x > 1100, 'right past them');
});

test('free, she can walk on out of the landing', () => {
  const w = arena([]);
  blink(w);
  run(w, TBLINK.free + 0.02);
  const x = w.body.x;
  run(w, 0.3, keys(['ArrowLeft']));
  assert.ok(w.body.x < x - 20, 'walks off');
  assert.equal(w.pose?.kind === 'mgtblink', false);
});

test('the pose draws every frame, and its effects and icon draw', () => {
  const d = TBLINK.dur;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('mgtblink', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v ?? 0), `frame ${f}`);
  }
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (const kind of ['mgtblinkin', 'mgtblink', 'mgtblinkout']) {
    for (let p = 0; p <= 1; p += 0.05) assert.equal(drawMageFx(ctx, { kind, x: 0, y: 0, tx: 200, ty: -100, dir: 1, t: p, dur: 0.55, seed: 0.3 }, 0, 0, p), true, kind);
  }
  assert.ok(Array.isArray(SKILL_ART.thunderblink()), 'has its icon');
});

test('no cooldown: free from one blink, she can blink straight on again', () => {
  const w = arena([], 300);
  const x0 = w.body.x;
  for (let i = 0; i < 3; i++) {
    blink(w);
    run(w, TBLINK.free + 0.02);
  }
  assert.ok(w.body.x - x0 > TBLINK.side * 2.7, `three blinks in a row (${Math.round(w.body.x - x0)} px)`);
});
