// Whirligig, the Warrior's spin (2026-12-04, the player: "I want a crazy spin skill"; picked: hold
// to keep spinning, a slow drift with the arrows, a clean stop). world/whirl.js, data/whirl.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { WHIRL, WHIRL_TAP, whirlTurns, whirlDur, whirlSize } from '../src/data/whirl.js';
import { cooldownLeft } from '../src/world/combat.js';
import { moveAt } from '../src/render/moves.js';

const DT = 1 / 60;
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const idle = keys([]);
const run = (w, seconds, input = idle) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateWorld(w, DT, input);
};
function arena(mobs = []) {
  const c = createCharacter('W', {});
  gainExp(c, 4e6);
  advanceJob(c, 'warrior');
  c.equipment.weapon = makeEquip('sword_0', {});
  c.skills.whirligig = 1;
  c.hotkeys.KeyQ = { skill: 'whirligig' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0 };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: 600, y: w.map.groundY, facing: 1, onGround: true });
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}

test('the spin clock: starts at rest, never jumps, ends on a whole turn facing the way it began', () => {
  for (const spun of [WHIRL_TAP, 1.3, WHIRL.most]) {
    const D = whirlDur(spun);
    assert.ok(Math.abs(whirlTurns(0, D)) < 1e-12, 'starts at rest');
    let last = 0;
    let most = 0;
    for (let e = 1 / 240; e <= D; e += 1 / 240) {
      const a = whirlTurns(e, D);
      most = Math.max(most, (a - last) * 240);
      if (e > WHIRL.wind + 1e-6) assert.ok(a >= last - 1e-9, `never turns back once spinning (${e.toFixed(3)})`);
      last = a;
    }
    assert.ok(most < 6, `never faster than 6 turns a second (${most.toFixed(2)})`);
    const end = whirlTurns(D, D);
    assert.ok(Math.abs(end - Math.round(end)) < 1e-6 && end >= 2, `ends on a whole turn (${end})`);
  }
});

test('a tap spins twice round and stops; the cooldown starts; the blows land on both sides', () => {
  const w = arena([560, 640]);
  const [back, ahead] = w.mobs;
  const hb = back.hp;
  const ha = ahead.hp;
  updateWorld(w, DT, keys([], ['KeyQ']));
  assert.ok(w.whirl, 'spinning');
  assert.ok(cooldownLeft(w, 'whirligig') > 9, 'on cooldown');
  run(w, whirlDur(WHIRL_TAP) + 0.1);
  assert.equal(w.whirl, null, 'over');
  assert.ok(ahead.hp < ha && back.hp < hb, 'cut both ahead and behind');
  // (Its numbers stand over the monsters: a hit with no `stack` once put them at NaN, and the
  // number's glow crashed the drawing, freezing the game. 2026-12-04.)
  assert.ok(w.numbers.length && w.numbers.every((n) => Number.isFinite(n.x) && Number.isFinite(n.y)), 'numbers placed');
  assert.equal(w.body.facing, 1, 'facing the way she started');
  assert.ok(Math.abs(w.body.x - 600) < 4, 'a tap stays put');
});

test('held, she keeps spinning (up to its most), drifting slowly with the arrows; then a clean stop', () => {
  const w = arena([]);
  updateWorld(w, DT, keys([], ['KeyQ']));
  run(w, 2, keys(['KeyQ', 'ArrowLeft']));
  assert.ok(w.whirl && !w.whirl.letGo, 'still spinning while held');
  assert.equal(w.body.facing, 1, 'drifting left, still drawn round her start');
  const moved = 600 - w.body.x;
  assert.ok(moved > 40 && moved < 160, `drifted slowly (${Math.round(moved)} px in 2 s)`);
  run(w, 2, keys(['KeyQ']));
  assert.ok(w.whirl?.letGo || !w.whirl, 'stops by itself after its most');
  run(w, 1);
  assert.equal(w.whirl, null);
  // (Clean stop: free to attack at once.)
  updateWorld(w, DT, keys([], ['KeyZ']));
  assert.ok(w.pose && w.pose.kind !== 'wrwhirl2', 'attacks straight after');
});

test('walking (Q still held) once it has stopped ends the settle: she walks, never slides along standing still', () => {
  const w = arena([]);
  updateWorld(w, DT, keys([], ['KeyQ']));
  // Held past its most, still held with the arrow down as it stops.
  let slid = 0;
  for (let i = 0; i < 6 * 60; i++) {
    const x = w.body.x;
    const free = w.whirl && w.lockTimer <= 0;
    updateWorld(w, DT, keys(['KeyQ', 'ArrowRight']));
    const pose = w.pose?.kind === 'wrwhirl2' ? w.pose : null;
    // (Moving once it has stopped while the spin's settle still plays: sliding.)
    if (free && pose && Math.abs(w.body.x - x) > 0.1) slid++;
  }
  assert.equal(slid, 0, `slid ${slid} frames standing still`);
  assert.ok(!w.pose || w.pose.kind !== 'wrwhirl2', 'walked out of it');
});

test('held on, it winds up: faster and bigger the longer it goes, and a far monster gets caught only once it has grown', () => {
  const D = whirlDur(WHIRL.most);
  const rate = (e) => (whirlTurns(e + 0.05, D) - whirlTurns(e, D)) / 0.05;
  assert.ok(rate(2.6) > rate(0.6) * 1.3, `faster late (${rate(0.6).toFixed(2)} to ${rate(2.6).toFixed(2)} turns a second)`);
  assert.ok(whirlSize(0.6, D) < 1.05 && whirlSize(2.8, D) > 1.35, 'grows');
  const w = arena([600 + 125]);
  const m = w.mobs[0];
  let hp = m.hp;
  updateWorld(w, DT, keys([], ['KeyQ']));
  let early = 0;
  let late = 0;
  for (let i = 0; i < 170; i++) {
    updateWorld(w, DT, keys(['KeyQ']));
    if (m.hp < hp) (i < 50 ? early++ : late++);
    hp = m.hp;
    m.x = 600 + 125;
  }
  assert.equal(early, 0, 'out of reach at first');
  assert.ok(late >= 2, `caught once grown (${late})`);
});

test('a monster near her is cut every half turn it is on the swept side, and tugged in, never pushed away till the last', () => {
  const w = arena([660]);
  const m = w.mobs[0];
  let hits = 0;
  let hp = m.hp;
  const x0 = m.x;
  updateWorld(w, DT, keys([], ['KeyQ']));
  for (let i = 0; i < 90; i++) {
    updateWorld(w, DT, keys(['KeyQ']));
    if (m.hp < hp) hits++;
    hp = m.hp;
  }
  assert.ok(hits >= 3, `cut each turn (${hits} in 1.5 s)`);
  assert.ok(m.x <= x0 + 2, `tugged in, not pushed off (${Math.round(m.x - x0)} px)`);
  run(w, 1.5);
  assert.ok(m.x > x0 + 20, 'the last turn knocks it away');
});

test('the drawing: she really turns round (ahead, the other way, her back), never narrowed, the blade always in her hand', () => {
  const D = whirlDur(1.2);
  const views = new Set();
  let last = null;
  for (let f = 0; f <= D * 60; f++) {
    const mv = moveAt('wrwhirl2', f / 60 / D, D);
    assert.ok(mv.twirl == null, 'no narrowing turn');
    assert.ok(mv.turn === 1 || mv.turn === -1, `a whole side or the other (frame ${f})`);
    assert.ok(!mv.thrown, `the blade stays in her hand (frame ${f})`);
    assert.ok(mv.fore > 0.3 && mv.fore <= 1, `drawn short only toward the camera (frame ${f})`);
    const r = { view: 'side', frontLeg: [0, 0, 0], backLeg: [0, 0, 0], backArm: [0, 0], squat: 0 };
    mv.rig(r);
    const v = r.view === 'back' ? 'back' : mv.turn < 0 ? 'other' : 'ahead';
    views.add(v);
    // (Each turn goes ahead, the other way, her back, ahead: never straight from ahead to her back.)
    if (last && last !== v) assert.ok(`${last}>${v}` !== 'ahead>back' && `${last}>${v}` !== 'other>ahead', `turns round in order (frame ${f}: ${last} to ${v})`);
    last = v;
    // (Swept round the low way, never jumping: a blade angle step under 60 degrees a frame.)
  }
  assert.deepEqual([...views].sort(), ['ahead', 'back', 'other']);
});
