// Arrow Rain, the Archer's second hotbar skill (2026-12-05, the player's pick from the trick
// arrows). world/rain.js, data/rain.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { RAIN } from '../src/data/rain.js';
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
  c.skills.arrowrain = 1;
  c.hotkeys.KeyQ = { skill: 'arrowrain' };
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

test('one arrow up, and a shower rains over the stretch ahead, nicking everything under it again and again', () => {
  const ahead = 600 + RAIN.ahead;
  const w = arena([ahead - 60, ahead + 40, ahead + 200, 560]);
  tap(w);
  assert.equal(w.pose?.kind, 'qvrain');
  assert.ok(cooldownLeft(w, 'arrowrain') > 0, 'cooldown started');
  run(w, RAIN.loose - 0.05);
  assert.ok(!w.fx.some((f) => f.kind === 'qvrain'), 'nothing before the loose');
  const was = w.mobs.map((m) => m.hp);
  const hits = w.mobs.map(() => 0);
  let first = null;
  let rain = null;
  for (let i = 0; i < 200; i++) {
    updateWorld(w, DT, idle);
    rain ??= w.fx.find((f) => f.kind === 'qvrain');
    w.mobs.forEach((m, j) => {
      if (m.hp < was[j]) {
        hits[j]++;
        if (first == null) first = w.now;
      }
      was[j] = m.hp;
    });
  }
  assert.ok(Math.abs(rain.x - ahead) < 2, 'centred the reach ahead');
  assert.ok(hits[0] >= 5 && hits[1] >= 5, `the ones under it are hit again and again (${hits})`);
  assert.equal(hits[2], 0, 'not the one past it');
  assert.equal(hits[3], 0, 'not the one behind her');
  assert.equal(w.arrowRain, null, 'done');
});

test('she can walk off once it is away and it rains on; knocked out of the draw, nothing flies', () => {
  const w = arena([750]);
  tap(w);
  run(w, RAIN.free + 0.02);
  const x = w.body.x;
  run(w, 0.3, keys(['ArrowLeft']));
  assert.ok(w.body.x < x - 20, 'she walks off');
  const hp = w.mobs[0].hp;
  run(w, 1.5);
  assert.ok(w.mobs[0].hp < hp, 'it still rains on them');
  const v = arena([]);
  tap(v);
  run(v, 0.2);
  v.pose = null;
  run(v, 2);
  assert.ok(!v.fx.some((f) => f.kind === 'qvrain'), 'nothing flies');
  assert.equal(v.arrowRain, null);
});

test('the pose draws every frame, the bow up at the sky at the loose, and its effects and icon draw', () => {
  const d = RAIN.dur;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('qvrain', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
    assert.ok((mv.lift ?? 0) >= 0, `never sinks into the floor (frame ${f})`);
  }
  const at = moveAt('qvrain', RAIN.loose / d - 0.01, d);
  assert.ok(at.weapon < -20 && at.nock, `aimed up with the arrow on (${Math.round(at.weapon)})`);
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (let p = 0; p <= 1; p += 0.02) assert.equal(drawArcherFx(ctx, { kind: 'qvrain', x: 0, y: 0, ox: -150, oy: -30, top: -210, w: 170, dir: 1, t: p * 2.5, dur: 2.5, seed: 0.3 }, 0, 0, p), true);
  assert.ok(Array.isArray(SKILL_ART.arrowrain()), 'has its icon');
});
