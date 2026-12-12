// Balloon Arrow, the Archer's fourth hotbar skill (2026-12-05, the player's pick from the trick
// arrows: a launch that floats down slowly, never a hold). world/balloon.js, data/balloon.js.
// (Since 2026-12-12 monsters only flinch: a monster stays on its feet, tugged and slowed till the pop; the
// duel's fighter, stood in for here by a monster with `duel` set as in tests/feel.test.js, still goes up.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { BALLOON } from '../src/data/balloon.js';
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
  c.skills.balloonarrow = 1;
  c.hotkeys.KeyQ = { skill: 'balloonarrow' };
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
const standIn = (m) => Object.assign(m, { duel: { world: { now: 0 } } });

test('on a monster: it sticks in the first one, the balloon tugs at it on its feet, slowed hard, until it pops', () => {
  const w = arena([760, 820]);
  tap(w);
  assert.equal(w.pose?.kind, 'qvballoon');
  const hp = w.mobs.map((m) => m.hp);
  let up = 0;
  let slowed = 0;
  let pop = null;
  for (let i = 0; i < 260; i++) {
    updateWorld(w, DT, idle);
    up = Math.max(up, w.mobs[0].air ?? 0);
    if (w.mobs[0].slowK === BALLOON.slow) slowed++;
    pop ??= w.fx.find((f) => f.kind === 'qvballoonpop') ? i : null;
  }
  assert.ok(w.mobs[0].hp < hp[0], 'the first is hit');
  assert.equal(w.mobs[1].hp, hp[1], 'only the first');
  assert.equal(up, 0, 'never off its feet');
  // (tugged the whole float, as long as a balloon carried one up before)
  assert.ok(pop != null && slowed / 60 > (BALLOON.rise + BALLOON.float) * 0.9, `slowed till the pop (${(slowed / 60).toFixed(2)} s)`);
  assert.equal(w.mobs[0].slowK, 1, 'its own pace again after the pop');
  assert.equal(w.mobs[1].slowK ?? 1, 1, 'the other untouched');
  assert.equal((w.balloons ?? []).length, 0);
});

test('on the duel\'s fighter: the balloon lifts it up, it floats slowly down, the balloon pops and it drops', () => {
  const w = arena([760, 820]);
  standIn(w.mobs[0]);
  tap(w);
  assert.equal(w.pose?.kind, 'qvballoon');
  assert.ok(cooldownLeft(w, 'balloonarrow') > 0, 'cooldown started');
  const hp = w.mobs.map((m) => m.hp);
  const path = [];
  let pop = null;
  for (let i = 0; i < 260; i++) {
    updateWorld(w, DT, idle);
    path.push(w.mobs[0].air ?? 0);
    pop ??= w.fx.find((f) => f.kind === 'qvballoonpop') ? i : null;
  }
  assert.ok(w.mobs[0].hp < hp[0], 'the first is hit');
  assert.equal(w.mobs[1].hp, hp[1], 'only the first');
  assert.equal(w.mobs[1].air ?? 0, 0, 'the other stays down');
  const top = Math.max(...path);
  assert.ok(top > BALLOON.lift - 6, `lifted up (${Math.round(top)})`);
  const peak = path.indexOf(top);
  // Floating down slowly: from the top to the pop takes about the float's time.
  assert.ok(pop != null && (pop - peak) / 60 > BALLOON.float * 0.8, `a slow float down (${pop - peak} frames)`);
  // Never held still: it's always going up or coming down (bobbing aside) until it drops.
  for (let i = peak + 6; i < pop - 2; i += 6) assert.ok(path[i] < path[i - 6] + 4, `coming down (${i})`);
  assert.equal(w.mobs[0].air ?? 0, 0, 'down again after the pop');
  assert.equal((w.balloons ?? []).length, 0);
});

test('a miss floats its balloon away alone; a boss is too heavy: it strains and pops', () => {
  const w = arena([]);
  tap(w);
  run(w, 1);
  assert.ok(w.fx.some((f) => f.kind === 'qvballoonaway'), 'floats off');
  const b = arena([760], 600, true);
  tap(b);
  let up = 0;
  let pop = false;
  for (let i = 0; i < 120; i++) {
    updateWorld(b, DT, idle);
    up = Math.max(up, b.mobs[0].air ?? 0);
    pop ||= b.fx.some((f) => f.kind === 'qvballoonpop');
  }
  assert.equal(up, 0, 'the boss stays put');
  assert.ok(pop, 'and the balloon pops');
});

test('she can walk off once it is away; knocked out of the draw, nothing flies', () => {
  const w = arena([760]);
  tap(w);
  run(w, BALLOON.free + 0.02);
  const x = w.body.x;
  run(w, 0.3, keys(['ArrowLeft']));
  assert.ok(w.body.x < x - 20, 'she walks off');
  const v = arena([760]);
  tap(v);
  run(v, 0.2);
  v.pose = null;
  run(v, 1.5);
  assert.ok(!v.fx.some((f) => f.kind.startsWith('qvballoon')), 'nothing flies');
  assert.equal(v.mobs[0].air ?? 0, 0);
});

test('the pose draws every frame, and its effects and icon draw', () => {
  const d = BALLOON.dur;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('qvballoon', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
  }
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  const mob = { x: 0, y: 0, air: 20 };
  for (let i = 0; i <= 40; i++) {
    const p = i / 40;
    for (const kind of ['qvballoonarrow', 'qvballoonpop', 'qvballoonaway']) assert.equal(drawArcherFx(ctx, { kind, x: 0, y: 0, ox: -40, dir: 1, t: p * 2, dur: 2, seed: p }, 0, 0, p), true, kind);
    for (const heavy of [false, true]) assert.equal(drawArcherFx(ctx, { kind: 'qvballoon', x: 0, y: 0, sx: 4, sy: -30, mob, h: 30, e: p * 2, bl: { heavy }, dir: -1, t: p, dur: 1e6, seed: 0.6 }, 0, 0, 0), true);
  }
  assert.ok(Array.isArray(SKILL_ART.balloonarrow()), 'has its icon');
});
