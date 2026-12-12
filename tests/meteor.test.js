// Meteor Bonk, the Mage's first hotbar skill (2026-12-04, the player picked it, then: a big dramatic
// summon, a fixed spot ahead, pops them up and leaves a crater). world/meteor.js, data/meteor.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap, hurtPlayer } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { METEOR, meteorLevel } from '../src/data/meteor.js';
import { cooldownLeft } from '../src/world/combat.js';
import { moveAt } from '../src/render/moves.js';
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
  c.skills.meteorbonk = 1;
  c.hotkeys.KeyQ = { skill: 'meteorbonk' };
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

test('she summons it: the ring opens, the meteor drops on the spot ahead, everything near it is hit, on its feet', () => {
  const spot = 600 + METEOR.ahead;
  const w = arena([spot - 30, spot + 40, 1100]);
  tap(w);
  assert.equal(w.pose?.kind, 'mgsummon');
  assert.ok(cooldownLeft(w, 'meteorbonk') > 0, 'cooldown started');
  run(w, METEOR.circle + 0.05);
  assert.ok(w.fx.some((f) => f.kind === 'mgring'), 'the ring of fire');
  run(w, METEOR.drop - METEOR.circle);
  assert.ok(w.fx.some((f) => f.kind === 'mgrock'), 'the meteor');
  assert.ok(w.mobs.every((m) => m.hp === 1e9), 'nothing hit before it lands');
  let up = false;
  for (let i = 0; i < 40; i++) {
    updateWorld(w, DT, idle);
    if (w.mobs[0].air > 0 || w.mobs[1].air > 0) up = true;
  }
  assert.ok(w.mobs[0].hp < 1e9 && w.mobs[1].hp < 1e9, 'both near the spot hit');
  // (2026-12-12, the player: monsters only flinch, never knocked up. world/mobs.js onlyFlinches.)
  assert.ok(!up, 'on their feet');
  assert.equal(w.mobs[2].hp, 1e9, 'one far off is not');
  assert.ok(w.fx.some((f) => f.kind === 'mgcrater'), 'a crater');
  assert.ok(Math.abs(w.body.x - 600) < 8, 'she summons it from where she stands');
});

test('once it is on its way she can walk off, and it still comes down', () => {
  const w = arena([600 + METEOR.ahead]);
  tap(w);
  run(w, METEOR.free + 0.02);
  run(w, 0.1, keys(['ArrowLeft']));
  assert.notEqual(w.pose?.kind, 'mgsummon', 'walked out of it');
  assert.ok(w.body.x < 600, 'walking');
  run(w, METEOR.land);
  assert.ok(w.mobs[0].hp < 1e9, 'it landed anyway');
});

test('held: she keeps the staff up, the circle grows a ring of light per step, and it hits harder and wider when let go', () => {
  const spot = 600 + METEOR.ahead;
  const hit = (holdFor) => {
    const w = arena([spot - 30, spot + 40]);
    tap(w);
    const s = w.meteor;
    const hold = keys(['KeyQ']);
    run(w, holdFor, hold);
    const ring = w.fx.find((f) => f.kind === 'mgring');
    const mid = { pose: w.pose?.kind, rock: w.fx.some((f) => f.kind === 'mgrock'), rings: ring?.lv.length ?? -1 };
    run(w, METEOR.dur);
    return { ...mid, lost: w.mobs.map((m) => 1e9 - m.hp), crater: w.fx.find((f) => f.kind === 'mgcrater') ?? null, ring: s.ring };
  };
  // (The dice held still: a crit on the tapped one made it flaky in the full run.)
  const roll = Math.random;
  Math.random = () => 0.5;
  let tapped;
  let held;
  try {
    tapped = hit(0);
    held = hit(METEOR.raise + METEOR.extra * METEOR.charge + 0.05);
  } finally {
    Math.random = roll;
  }
  assert.equal(held.pose, 'mgsummon', 'still up there holding it');
  assert.ok(!held.rock, 'nothing drops while it is held');
  assert.equal(held.rings, METEOR.extra, 'three more rings round it');
  assert.equal(tapped.ring.lv.length, 0, 'tapped: just the circle');
  assert.equal(held.ring.dy, -METEOR.high, 'one circle, over the spot');
  assert.ok(held.lost.every((v, i) => v > tapped.lost[i] * 1.4), 'it hits much harder');
  assert.ok(held.crater.r > tapped.crater.r, 'and wider');
  assert.equal(meteorLevel(10), METEOR.extra, 'no more than the most, however long it is held');
});

test('knocked out of the summon before it drops: the ring fizzles and nothing falls', () => {
  const w = arena([600 + METEOR.ahead]);
  w.god = false;
  w.char.hp = 99999;
  tap(w);
  run(w, METEOR.circle + 0.05);
  w.pose = null;
  run(w, METEOR.dur);
  assert.equal(w.meteor, null);
  assert.ok(!w.fx.some((f) => f.kind === 'mgrock'), 'no meteor');
  assert.equal(w.mobs[0].hp, 1e9);
});

test('the drawing: every frame finite; the staff high overhead in both hands, then pointing ahead', () => {
  const d = METEOR.dur;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('mgsummon', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
  }
  const hd = d + METEOR.extra * METEOR.charge;
  for (let f = 0; f <= hd * 60; f++) {
    const mv = moveAt('mgsummon', f / 60 / hd, hd);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `held frame ${f}`);
  }
  const holding = moveAt('mgsummon', (METEOR.raise + 0.6) / hd, hd);
  assert.ok(holding.arm > 160 && Math.abs(holding.weapon) < 20 && holding.both > 0.9, 'held high all through the hold');
  const top = moveAt('mgsummon', (METEOR.raise + 0.1) / d, d);
  assert.ok(top.arm > 160 && Math.abs(top.weapon) < 20 && top.both > 0.9, 'held high in both hands');
  const go = moveAt('mgsummon', (METEOR.point + 0.05) / d, d);
  assert.ok(go.weapon > 40 && go.weapon < 110 && go.both < 0.1, 'one hand pointing it ahead');
  assert.ok(Array.isArray(SKILL_ART.meteorbonk()), 'has its icon');
});
