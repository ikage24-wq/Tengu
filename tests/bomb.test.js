// Bomb Arrow, the Archer's first hotbar skill (2026-12-05, the player's pick from the trick arrows).
// world/bomb.js, data/bomb.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { BOMB } from '../src/data/bomb.js';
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
  c.skills.bombarrow = 1;
  c.hotkeys.KeyQ = { skill: 'bombarrow' };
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

test('with nothing in the way it lobs in an arc, sticks in the floor ahead, fizzes, then pops', () => {
  const w = arena([]);
  tap(w);
  assert.equal(w.pose?.kind, 'qvbomb');
  assert.ok(cooldownLeft(w, 'bombarrow') > 0, 'cooldown started');
  run(w, BOMB.loose - 0.05);
  assert.ok(!w.fx.some((f) => f.kind === 'qvbombarrow'), 'still on the string before the loose');
  let top = 0;
  let landed = null;
  let pop = null;
  for (let i = 0; i < 180 && !pop; i++) {
    updateWorld(w, DT, idle);
    const a = w.fx.find((f) => f.kind === 'qvbombarrow' && f.t < f.dur);
    if (a) top = Math.max(top, w.map.groundY - a.y);
    if (a?.stuck && !landed) landed = { x: a.x, at: w.now };
    pop = w.fx.find((f) => f.kind === 'qvbombpop');
  }
  assert.ok(top > 24, `a lob, up over chest height (${Math.round(top)} px)`);
  assert.ok(landed && landed.x - 600 > 220 && landed.x - 600 < 380, `lands a good way ahead (${Math.round(landed?.x - 600)})`);
  assert.ok(pop, 'it pops');
  assert.ok(Math.abs(w.now - landed.at - BOMB.fuse) < 0.05, 'after the fuse');
  assert.equal(w.bomb, null, 'done');
});

test('it sticks in the first monster it meets, rides along on it, and the pop knocks everything round it away', () => {
  const w = arena([760, 800, 1100]);
  tap(w);
  const was = w.mobs.map((m) => m.hp);
  let stuck = null;
  let up = 0;
  let away = 0;
  for (let i = 0; i < 160; i++) {
    updateWorld(w, DT, idle);
    const a = w.fx.find((f) => f.kind === 'qvbombarrow' && f.t < f.dur);
    if (a?.stuck && !stuck) stuck = a.x;
    up = Math.max(up, w.mobs[1].air ?? 0);
    away = Math.max(away, w.mobs[1].x - 800);
  }
  assert.ok(stuck != null && Math.abs(stuck - 760) < 30, `stuck in the first one (${Math.round(stuck)})`);
  assert.ok(w.mobs[0].hp < was[0] && w.mobs[1].hp < was[1], 'both near ones hit');
  assert.equal(w.mobs[2].hp, was[2], 'the far one is not');
  // (2026-12-12, the player: monsters only flinch, never knocked up. world/mobs.js onlyFlinches.)
  assert.equal(up, 0, `on its feet (${Math.round(up)})`);
  assert.ok(away > 10, `knocked away from it (${Math.round(away)})`);
});

test('she can walk off once it is away, and it still pops; knocked out of the draw, nothing flies', () => {
  const w = arena([]);
  tap(w);
  run(w, BOMB.free + 0.02);
  const x = w.body.x;
  run(w, 0.3, keys(['ArrowLeft']));
  assert.ok(w.body.x < x - 20, 'she walks off');
  run(w, 1.5);
  assert.ok(w.fx.some((f) => f.kind === 'qvbombpop'), 'it still pops');
  const v = arena([]);
  tap(v);
  run(v, 0.2);
  v.pose = null;
  run(v, 2);
  assert.ok(!v.fx.some((f) => f.kind === 'qvbombarrow' || f.kind === 'qvbombpop'), 'nothing flies');
  assert.equal(v.bomb, null);
});

test('the pose draws every frame with the bomb on the string, and its effects and icon draw', () => {
  const d = BOMB.dur;
  let bombed = 0;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('qvbomb', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
    if (mv.bomb && mv.nock) bombed++;
  }
  assert.ok(bombed > 4, 'the bomb sits on the nocked arrow');
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (const kind of ['qvbombarrow', 'qvbombthunk', 'qvbombpop']) {
    for (let p = 0; p <= 1; p += 0.05) assert.equal(drawArcherFx(ctx, { kind, x: 0, y: 0, r: 90, dir: 1, ang: 0.3, stuck: p > 0.5, fuse: p, t: p, dur: 1, seed: 0.3 }, 0, 0, p), true, kind);
  }
  assert.ok(Array.isArray(SKILL_ART.bombarrow()), 'has its icon');
});
