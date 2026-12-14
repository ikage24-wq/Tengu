// Earthsplitter, the Warrior's one big blow (2026-12-04, the player picked "Big single hit", then:
// nothing knocks her out of it, a crater with a little shockwave, the sword stuck in the floor and
// tugged out, walking or jumping cutting that short). world/split.js, data/split.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap, hurtPlayer } from './support/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { SPLIT } from '../src/data/split.js';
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
  c.skills.earthsplitter = 1;
  c.hotkeys.KeyQ = { skill: 'earthsplitter' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = !opts.mortal;
  w.spawner.slots = [];
  w.mobs = [];
  w.map.springs = [];
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0, atk: 1 };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: 600, y: w.map.groundY, facing: 1, onGround: true });
  c.mp = 999;
  c.hp = c.maxHp ?? c.hp;
  run(w, 10 / 60);
  return w;
}
const cast = (w) => updateWorld(w, DT, keys([], ['KeyQ']));

test('one big chop on the one in front; the others next to the crater take a small bump; a crater is left', () => {
  const w = arena([636, 690, 900]);
  const hp0 = w.mobs.map((m) => m.hp);
  cast(w);
  assert.ok(w.split, 'started');
  assert.ok(cooldownLeft(w, 'earthsplitter') > 0, 'cooldown started');
  run(w, SPLIT.chop - 0.1);
  assert.ok(w.mobs.every((m, i) => m.hp === hp0[i]), 'nothing lands in the wind-up');
  run(w, 0.4);
  const lost = w.mobs.map((m, i) => hp0[i] - m.hp);
  assert.ok(lost[0] > 0 && lost[1] > 0, 'the one in front and the one by the crater are hit');
  assert.ok(lost[0] > lost[1] * 4, `the one in front takes nearly all of it (${lost[0]} vs ${lost[1]})`);
  assert.equal(lost[2], 0, 'one far off is untouched');
  assert.ok(w.fx.some((f) => f.kind === 'wrcrater'), 'a crater');
});

test('nothing knocks her out of the wind-up: hit, she takes the damage but stays put and still chops', () => {
  const w = arena([640], { mortal: true });
  cast(w);
  run(w, 0.2);
  const hp = w.char.hp;
  const x = w.body.x;
  hurtPlayer(w, 50, w.body.x + 30);
  assert.ok(w.char.hp < hp, 'took the damage');
  run(w, 0.1);
  assert.ok(Math.abs(w.body.x - x) < 0.5, 'not knocked back');
  assert.equal(w.pose?.kind, 'wrsplit', 'still winding up');
  const m = w.mobs[0];
  const mh = m.hp;
  run(w, SPLIT.chop - 0.3 + 0.1);
  assert.ok(m.hp < mh, 'the chop still lands');
});

test('the sword is stuck: she stays rooted to the tugs, then it pops out by itself and she is done', () => {
  const w = arena([]);
  cast(w);
  run(w, SPLIT.free - 0.05);
  const x = w.body.x;
  assert.ok(w.lockTimer > 0, 'still locked in the chop');
  run(w, SPLIT.dur);
  assert.equal(w.split, null, 'over');
  assert.ok(Math.abs(w.body.x - x) < 0.5, 'never slid');
});

test('walking out of the stuck sword cuts it short: she yanks it out and walks off', () => {
  const w = arena([]);
  cast(w);
  run(w, SPLIT.free + 0.05);
  assert.equal(w.pose?.kind, 'wrsplit');
  const x = w.body.x;
  run(w, 0.3, keys(['ArrowRight']));
  assert.equal(w.split, null, 'cut short');
  assert.notEqual(w.pose?.kind, 'wrsplit');
  assert.ok(w.body.x > x + 10, 'walked off');
  const crater = w.fx.find((f) => f.kind === 'wrcrater');
  assert.ok(crater?.out != null, 'the crater starts to fade');
});

test('the drawing: every frame finite; the blade sunk in the floor only while stuck', () => {
  const D = SPLIT.dur;
  for (let f = 0; f <= D * 60; f++) {
    const mv = moveAt('wrsplit', f / 60 / D, D);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
    const e = f / 60;
    if (e < SPLIT.plant - 0.02 || e > SPLIT.yank + 0.05) assert.ok(!mv.sink, `not sunk at ${e.toFixed(2)}`);
  }
  assert.ok(moveAt('wrsplit', (SPLIT.plant + 0.3) / D, D).sink, 'sunk while she holds it in the floor');
  const top = moveAt('wrsplit', SPLIT.top / D, D);
  assert.ok(top.arm > 150 && top.lift > 4, 'up on a hop, the sword over her head');
});
