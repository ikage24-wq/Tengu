// Battle Shout, the Warrior's taunt (2026-12-04, the player: "its a taunt agro move"; picked: pull
// them all in, she takes less damage while they come, an angry little yell). world/shout.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap, hurtPlayer } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { SHOUT } from '../src/data/shout.js';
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
  c.skills.battleshout = 1;
  c.hotkeys.KeyQ = { skill: 'battleshout' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = !opts.mortal;
  w.spawner.slots = [];
  w.mobs = [];
  w.map.springs = [];
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 60 };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: 600, y: w.map.groundY, facing: 1, onGround: true });
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}
const cast = (w) => updateWorld(w, DT, keys([], ['KeyQ']));

test('every monster in earshot, even a peaceful one, turns and comes running at her; one far off does not', () => {
  const w = arena([780, 420, 1400]);
  cast(w);
  assert.ok(w.shout, 'yelling');
  assert.ok(cooldownLeft(w, 'battleshout') > 0, 'cooldown started');
  run(w, SHOUT.yell + SHOUT.wave + 0.05);
  const [a, b, far] = w.mobs;
  assert.ok(a.tauntUntil > w.now && b.tauntUntil > w.now, 'both near ones taunted');
  assert.ok(!(far.tauntUntil > w.now), 'the far one never heard it');
  const d0 = [Math.abs(a.x - 600), Math.abs(b.x - 600)];
  run(w, 1.5);
  assert.ok(Math.abs(a.x - 600) < d0[0] - 30 && Math.abs(b.x - 600) < d0[1] - 30, `both came at her (${d0} -> ${Math.round(Math.abs(a.x - 600))},${Math.round(Math.abs(b.x - 600))})`);
});

test('while they come she takes less damage from every hit', () => {
  // (The same roll both times: a blow's damage has a little spread, core/formulas.js damageTaken.)
  const rnd = Math.random;
  Math.random = () => 1;
  const plain = arena([], { mortal: true });
  const h0 = plain.char.hp;
  hurtPlayer(plain, 400, plain.body.x + 30);
  const took = h0 - plain.char.hp;
  const w = arena([], { mortal: true });
  cast(w);
  run(w, SHOUT.dur + 0.1);
  const h1 = w.char.hp;
  hurtPlayer(w, 400, w.body.x + 30);
  const took2 = h1 - w.char.hp;
  Math.random = rnd;
  assert.ok(took2 <= took * 0.82, `less damage (${took2} vs ${took})`);
});

test('walking cuts the end short once she is free, and she never slides', () => {
  const w = arena([]);
  cast(w);
  run(w, SHOUT.free - 0.1);
  const x = w.body.x;
  assert.ok(Math.abs(w.body.x - 600) < 0.5, 'planted through the yell');
  run(w, 0.4, keys(['ArrowRight']));
  assert.equal(w.shout, null, 'cut short');
  assert.ok(w.body.x > x + 10, 'walked off');
});

test('the drawing: every frame finite; she leans into the yell', () => {
  const D = SHOUT.dur;
  for (let f = 0; f <= D * 60; f++) {
    const mv = moveAt('wrshout', f / 60 / D, D);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
  }
  const y = moveAt('wrshout', (SHOUT.yell + 0.12) / D, D);
  assert.ok(y.tilt > 0.08 && y.face?.mouth === 'yell', 'yelling, leaning in');
});
