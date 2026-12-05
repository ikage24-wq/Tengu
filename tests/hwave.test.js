// Healing Wave, the Mage's sixth hotbar skill (2026-12-05, the player: "let's give her a healing
// skill since that's the thing we're missing", "Healing for her party so she can be a support",
// "it should be a traditional heal, that you can cast not something you place, it just heals
// people around you").
// world/hwave.js, data/hwave.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { groundAt } from '../src/world/physics.js';
import { HWAVE } from '../src/data/hwave.js';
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
// A party member standing at x (a stand-in: world/dungeon.js groupOf reads these fields).
const pal = (w, x, hp = 300) => ({ id: `pal${x}`, name: 'Pal', party: true, map: w.map.id, body: { x, y: groundAt(w.map, x), h: 40 }, stats: { maxHp: 1000, wdef: 0 }, hp });
function arena(pals = [], x0 = 900) {
  const c = createCharacter('M', {});
  gainExp(c, 4e6);
  advanceJob(c, 'tidemage');
  c.equipment.weapon = makeEquip('staff_0', {});
  c.skills.healingwave = 1;
  c.hotkeys.KeyQ = { skill: 'healingwave' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.spawner.slots = [];
  w.mobs = [];
  w.map = { ...w.map, springs: [] };
  Object.assign(w.body, { x: x0, y: groundAt(w.map, x0), facing: 1, onGround: true });
  w.bots = { list: pals.map((x) => pal(w, x)) };
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}
const tap = (w) => updateWorld(w, DT, keys([], ['KeyQ']));
const P = skillAt('healingwave', 1);

test('she taps the staff down and heals herself a big chunk at once, nothing left behind', () => {
  const w = arena([]);
  w.char.hp = Math.round(w.stats.maxHp * 0.2);
  tap(w);
  assert.equal(w.pose?.kind, 'mghwave');
  assert.ok(cooldownLeft(w, 'healingwave') > 0, 'cooldown started');
  run(w, HWAVE.tap - 0.05);
  const before = w.char.hp;
  assert.ok(!w.fx.some((f) => f.kind === 'mghwburst'), 'nothing before the tap');
  run(w, 0.08);
  assert.ok(w.fx.some((f) => f.kind === 'mghwburst'), 'the wave');
  assert.ok(w.char.hp - before >= w.stats.maxHp * P.healPct * 0.95, `the heal (${w.char.hp - before})`);
  const old = new Set(w.fx.filter((f) => f.kind === 'mghwheal'));
  let more = 0;
  for (let i = 0; i < 180; i++) {
    updateWorld(w, DT, idle);
    more += w.fx.filter((f) => f.kind === 'mghwheal' && !old.has(f)).length;
  }
  assert.equal(more, 0, 'healed once, no trickle after');
  assert.equal(w.hwave, null, 'done');
});

test('her party round her is healed once; anyone too far off is not', () => {
  const w = arena([900 + 80, 900 - 120, 900 + 400]);
  const [near, near2, far] = w.bots.list;
  tap(w);
  run(w, HWAVE.tap + 0.03);
  assert.ok(near.hp >= 300 + 1000 * P.healPct, `the one by her (${near.hp})`);
  assert.ok(near2.hp >= 300 + 1000 * P.healPct, `the one behind her (${near2.hp})`);
  assert.equal(far.hp, 300, 'the one far off is not');
  const once = near.hp;
  run(w, 3);
  assert.equal(near.hp, once, 'once only');
});

test('it never heals monsters or overheals, and knocked out before the tap nothing happens', () => {
  const w = arena([]);
  const m = spawnMob(w.map, { mob: 'boarlet', x: 930, y: w.map.groundY });
  m.hp = 1;
  w.mobs.push(m);
  w.char.hp = w.stats.maxHp;
  tap(w);
  run(w, 1);
  assert.equal(m.hp, 1, 'the monster is not healed');
  assert.equal(w.char.hp, w.stats.maxHp, 'never over her max');
  const k = arena([]);
  k.char.hp = 10;
  tap(k);
  run(k, 0.1);
  k.pose = null;
  run(k, 1);
  assert.ok(k.char.hp < 10 + k.stats.maxHp * 0.1, `no heal (${k.char.hp})`);
  assert.ok(!k.fx.some((f) => f.kind === 'mghwburst'));
});

test('free after the cast, she can walk on', () => {
  const w = arena([]);
  tap(w);
  run(w, HWAVE.free + 0.02);
  const x = w.body.x;
  run(w, 0.3, keys(['ArrowLeft']));
  assert.ok(w.body.x < x - 20, 'walks off');
});

test('the pose draws every frame, and its effects and icon draw', () => {
  const d = HWAVE.dur;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('mghwave', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v ?? 0), `frame ${f}`);
    assert.ok((mv.lift ?? 0) >= 0, `never sinks into the floor (frame ${f})`);
    assert.ok(mv.arm <= 132, `the staff stays out in front of her head (frame ${f}: ${mv.arm})`);
  }
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (const kind of ['mghwburst', 'mghwfront', 'mghwgather', 'mghwheal']) {
    for (let p = 0; p <= 1; p += 0.05) assert.equal(drawMageFx(ctx, { kind, x: 0, y: 0, R: 150, h: 40, body: { x: 5, y: 0 }, t: p, dur: 1, seed: 0.3 }, 0, 0, p), true, kind);
  }
  assert.ok(Array.isArray(SKILL_ART.healingwave()), 'has its icon');
});
