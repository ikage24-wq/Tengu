// Ricochet Arrow, the Archer's fifth hotbar skill (2026-12-05, the player's pick from the second
// round of trick arrows). world/ricochet.js, data/ricochet.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { RICOCHET } from '../src/data/ricochet.js';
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
  c.skills.ricochetarrow = 1;
  c.hotkeys.KeyQ = { skill: 'ricochetarrow' };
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
const hits = (w, was) => w.mobs.map((m, i) => m.hp < was[i]);

test('it bonks the first one and hops on to the nearest new one each time, five bonks at most, a star at each', () => {
  const w = arena([760, 860, 960, 1040, 1130, 1220, 1300]);
  tap(w);
  assert.equal(w.pose?.kind, 'qvricochet');
  assert.ok(cooldownLeft(w, 'ricochetarrow') > 0, 'cooldown started');
  const was = w.mobs.map((m) => m.hp);
  let top = Infinity;
  const pings = new Set();
  for (let i = 0; i < 200; i++) {
    updateWorld(w, DT, idle);
    const a = w.fx.find((f) => f.kind === 'qvricochet' && f.t < f.dur);
    if (a?.stage === 'hop') top = Math.min(top, a.y);
    for (const f of w.fx) if (f.kind === 'qvricochetping') pings.add(f);
  }
  assert.deepEqual(hits(w, was), [true, true, true, true, true, false, false], 'the first five in order, never more');
  assert.ok(w.map.groundY - 15 - top > 20, `each hop arcs up (${Math.round(w.map.groundY - 15 - top)})`);
  assert.equal(pings.size, 5, 'a star at each bonk');
  assert.equal(w.ricochet, null, 'spent: it fell and faded');
});

test('it never bonks the same one twice, skips ones out of reach, and drops off with no one new near', () => {
  const w = arena([760, 800, 1200]);
  tap(w);
  const was = w.mobs.map((m) => m.hp);
  const seen = [];
  for (let i = 0; i < 200; i++) {
    const n = w.pending.length;
    updateWorld(w, DT, idle);
    for (const p of w.pending.slice(n)) seen.push(p.mob);
  }
  assert.deepEqual(hits(w, was), [true, true, false], 'the two near ones, not the far one');
  assert.equal(new Set(seen).size, seen.length, 'nobody twice');
  const m = arena([]);
  tap(m);
  run(m, 2.5);
  assert.equal(m.ricochet, null, 'a miss flies on, drops and fades');
});

test('she can walk off once it is away; knocked out of the draw, nothing flies', () => {
  const w = arena([760, 860]);
  tap(w);
  run(w, RICOCHET.free + 0.02);
  const x = w.body.x;
  run(w, 0.3, keys(['ArrowLeft']));
  assert.ok(w.body.x < x - 20, 'she walks off');
  const v = arena([760]);
  tap(v);
  run(v, 0.15);
  v.pose = null;
  run(v, 1);
  assert.ok(!v.fx.some((f) => f.kind === 'qvricochet'), 'nothing flies');
  assert.equal(v.ricochet, null);
});

test('the pose draws every frame, and its effects and icon draw', () => {
  const d = RICOCHET.dur;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('qvricochet', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
  }
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  for (const stage of ['fly', 'hop', 'drop']) {
    for (let p = 0; p <= 1; p += 0.05) {
      assert.equal(drawArcherFx(ctx, { kind: 'qvricochet', x: 0, y: 0, ox: -40, dir: 1, ang: 0.3, stage, bonk: p > 0.3 ? 0.3 : -1, rest: p > 0.7 ? 0.7 : -1, n: 2, t: p, dur: 1e6, seed: 0.3 }, 0, 0, p), true);
      assert.equal(drawArcherFx(ctx, { kind: 'qvricochetping', x: 0, y: 0, dir: -1, n: Math.round(p * 9) + 1, t: p, dur: 0.5, seed: 0.3 }, 0, 0, p), true);
    }
  }
  assert.ok(Array.isArray(SKILL_ART.ricochetarrow()), 'has its icon');
});
