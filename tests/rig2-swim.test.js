// Rig 2 for the water, legless and plant bases (docs/rigging.md section 9b, 2026-11-30): the fish, tentacle,
// mermaid, shell and veggie families rebuilt on real bones (render/mobs/blank<family>.js on render/rig2/swim.js).
// Checks the shared pieces (the physics wrapper never flings on a turn round, follow-the-leader and eased
// angles run the same at any frame rate, a two-bone shape lies along its bones), then plays every one of the
// 14 bases headless: its bones are there and joined, nothing goes off to infinity, its bind pose settles to
// stillness after it has walked and stopped, and its loose parts swing the same at 30 and 144 frames a
// second (within half a pixel, outside its attacks), and the names the bases' registry relies on stay.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { drawMonster, ARTS } = await import('../src/render/monsters.js');
const { makeLoose, lagChain, followAngles, arcPoint, layChain, relSwing } = await import('../src/render/rig2/swim.js');
const FAMILIES = {
  blankfish: ['FISH', ['roundfish', 'seahorse', 'whale']],
  blanktentacle: ['TENTACLE', ['octopus', 'jellyfish', 'starfish']],
  blankmermaid: ['MERMAID', ['mermaid', 'merkid']],
  blankshell: ['SHELL', ['snail', 'tortoise', 'seaturtle']],
  blankveggie: ['VEGGIE', ['root', 'mushroom', 'sprout']],
};
const DEFS = {};
for (const [file, [pre, kinds]] of Object.entries(FAMILIES)) {
  const mod = await import(`../src/render/mobs/${file}.js`);
  assert.deepEqual(mod[`${pre}_KINDS`], kinds, `${file} keeps its kinds`);
  for (const k of kinds) {
    assert.ok(mod[`${pre}_ARTS`][`blank_${k}`]?.rig, `${file} has blank_${k}'s art and rig`);
    assert.equal(mod[`${pre}_DEFS`][k]?.art, `blank_${k}`, `${file} has ${k}'s def`);
    DEFS[k] = mod[`${pre}_DEFS`][k];
  }
  Object.assign(ARTS, mod[`${pre}_ARTS`]);
}
const KINDS = Object.keys(DEFS);
for (const k of KINDS) ARTS[DEFS[k].art].noHop = true;

// ---------- The shared pieces ----------
test('the physics wrapper: a turn round never flings a loose part, a teleport starts it afresh', () => {
  const L = makeLoose({ s: { tail: { segs: [6, 6], strength: 140, damping: 12, inertia: 1, limit: 0.8 } } });
  const st = {};
  const m = { x: 0, y: 0 };
  let worst = 0;
  for (let f = 0; f < 240; f++) {
    // (swimming steadily one way, then the other, with the body facing the way it goes)
    const dir = f < 120 ? 1 : -1;
    m.x += dir * 0.5;
    const a = { dt: 1 / 60, flip: dir < 0 };
    L.begin(st, m, a);
    const out = L.step(st, a, 's', { tail: { root: [-4, -10], pose: [Math.PI, Math.PI] } }).tail;
    if (f > 30) worst = Math.max(worst, ...out.map(Math.abs));
  }
  assert.ok(worst < 0.01, `steady swimming, turned round: swing ${worst}`);
  // (a teleport: the state resets instead of whipping the tail round)
  m.x += 500;
  const a = { dt: 1 / 60, flip: true };
  L.begin(st, m, a);
  const out = L.step(st, a, 's', { tail: { root: [-4, -10], pose: [Math.PI, Math.PI] } }).tail;
  assert.ok(Math.max(...out.map(Math.abs)) < 1e-9, 'a teleport starts it afresh');
  assert.ok(Object.keys(st.r2ph).includes('tail0') && st.r2len.tail1 === 6, 'its swings and lengths are kept for the checks');
});

test('follow-the-leader and eased angles: the same at 30 and 144 frames a second, the short way round', () => {
  // (a quick but smooth turn: a frame rate can only sample what it's given, so the input eases)
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const run = (fps) => {
    const st = {};
    const out = [];
    for (let f = 0; f < fps * 1.5; f++) {
      const t = (f + 1) / fps;
      const k = ease((t - 0.3) / 0.25);
      out.push([t, lagChain(st, 'k', 0.6 * k, [0.02, 0.02, 0.02], 1 / fps)[2], followAngles(st, 'g', [3.1 + 0.083 * k], 0.04, 1 / fps)[0]]);
    }
    return out;
  };
  const a = run(30);
  const b = run(144);
  for (const [t, x, g] of a) {
    const q = b.reduce((best, r) => (Math.abs(r[0] - t) < Math.abs(best[0] - t) ? r : best));
    assert.ok(Math.abs(x - q[1]) < 0.06, `lag at ${t.toFixed(2)}: ${x} vs ${q[1]}`);
  }
  // (from 3.1 to -3.1 is 0.08 the short way: it never swings the long way round)
  for (const [, , g] of a) assert.ok(Math.abs(Math.sin(g) - Math.sin(3.1)) < 0.09 || Math.abs(Math.cos(g) + 1) < 0.01, `eased the short way: ${g}`);
  assert.ok(Math.abs(Math.atan2(Math.sin(a[a.length - 1][1] - 0.6), 1)) < 0.01, 'the lag arrives');
});

test('a shape along two bones: straight bones lay it straight, a bent tip bends it, lengths kept', () => {
  const f = arcPoint([0, 0], 0, 0, 10);
  assert.deepEqual(f(10, 0).map((v) => +v.toFixed(6)), [10, 0]);
  assert.deepEqual(f(5, 2).map((v) => +v.toFixed(6)), [5, 2]);
  const g = arcPoint([0, 0], 0, 0.6, 10);
  const tip = g(10, 0);
  assert.ok(tip[1] > 1 && Math.hypot(...tip) < 10, 'bent toward the tip, never longer');
  const B = {};
  layChain(B, 'arm', [1, 2], 0.5, [0.5, 0.8, 1.2], [3, 3, 2]);
  assert.deepEqual(B.arm0, { at: [1, 2], rot: 0 });
  assert.ok(Math.abs(B.arm1.rot - 0.3) < 1e-9 && B.arm1.at[0] === 3 && B.armTip.at[0] === 2);
  assert.deepEqual(relSwing([0.1, 0.3, 0.2]).map((v) => +v.toFixed(9)), [0.1, 0.2, -0.1]);
});

// ---------- Every base, played ----------
const fresh = (def) => ({ def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 1, aggroUntil: 0, attackAt: -9, gloatAt: -9, windup: 0, odo: 0, spawn: { x: 0, y: 0 }, pose: null, habit: null });
// (as the all-bases page's script, without the attack: still, walking, running, still)
function play(kind, fps, { bind = false, secs = 4.2 } = {}) {
  const def = DEFS[kind];
  const m = fresh(def);
  if (bind) m.pose = 'bind';
  let seen = null;
  globalThis.__tenguRig = { get: (mm) => mm.__probe ?? null };
  m.__probe = { seen: (i) => (seen = i) };
  const ctx = document.createElement('canvas').getContext('2d');
  const frames = [];
  let t = 0;
  while (t < secs) {
    const dt = 1 / fps;
    t += dt;
    m.state = 'idle';
    const v = t > 0.6 && t < 1.8 ? 0.6 : t >= 1.8 && t < 2.6 ? 1.8 : 0;
    if (v) {
      m.state = 'walk';
      m.x += def.speed * v * dt;
    }
    ctx.setTransform(1, 0, 0, 1, 200, 300);
    drawMonster(ctx, m, 0, 0, t + 100, t + 100);
    const f = { t, joints: {}, ph: { ...(seen?.a?.mo?.rig?.r2ph ?? {}) }, len: seen?.a?.mo?.rig?.r2len ?? {} };
    for (const p of seen.spec.parts) {
      if (p.s) continue;
      const M = seen.matOf(p);
      f.joints[p.name] = [M[4], M[5]];
    }
    frames.push(f);
  }
  return { frames, spec: seen.spec };
}

for (const kind of KINDS) {
  test(`${kind}: on real bones, joined, settling in its bind pose, the same at 30 and 144 fps`, () => {
    const { frames, spec } = play(kind, 60, { bind: true });
    // its bones: parts with no picture of their own, every one (but the root) hung on another bone
    const bones = spec.parts.filter((p) => !p.s);
    const names = new Set(bones.map((p) => p.name));
    assert.ok(bones.length >= 8, `${kind} has ${bones.length} bones`);
    const roots = bones.filter((p) => !p.parent);
    assert.equal(roots.length, 1, `${kind} has one root bone`);
    for (const p of bones) if (p.parent) assert.ok(names.has(p.parent), `${kind}: ${p.name}'s parent ${p.parent} is a bone`);
    // every joint finite, and near the body (nothing flung off)
    for (const f of frames) {
      for (const [n, [x, y]] of Object.entries(f.joints)) {
        assert.ok(Number.isFinite(x) && Number.isFinite(y), `${kind}: ${n} finite`);
        assert.ok(Math.abs(x - (f.joints[roots[0].name]?.[0] ?? 0)) < 200 && Math.abs(y) < 200, `${kind}: ${n} stays with the body`);
      }
    }
    // it has loose parts on the physics, and in its bind pose, walked and stopped, they come to rest
    const last = frames.filter((f) => f.t > 3.8);
    assert.ok(Object.keys(last[0].ph).length >= 2, `${kind} has loose parts on the physics`);
    let move = 0;
    for (let i = 1; i < last.length; i++) for (const [n, v] of Object.entries(last[i].ph)) move = Math.max(move, Math.abs(v - (last[i - 1].ph[n] ?? v)));
    assert.ok(move * 57.3 < 0.05, `${kind} settles: ${(move * 57.3).toFixed(3)} degrees a frame`);
    // (a joint never jumps from one frame to the next in its bind pose's walk)
    let pop = 0;
    for (let i = 2; i < frames.length; i++) {
      for (const [n, p] of Object.entries(frames[i].joints)) {
        const p1 = frames[i - 1].joints[n];
        const p2 = frames[i - 2].joints[n];
        if (p1 && p2) pop = Math.max(pop, Math.hypot(p[0] - 2 * p1[0] + p2[0], p[1] - 2 * p1[1] + p2[1]));
      }
    }
    assert.ok(pop < 3.5, `${kind}: worst frame-to-frame jump ${pop.toFixed(2)} px`);
    // its loose parts swing the same at 30 and 144 frames a second, playing as in the game
    const a = play(kind, 30).frames;
    const b = play(kind, 144).frames;
    let worst = 0;
    for (const fa of a) {
      const fb = b.reduce((best, x) => (Math.abs(x.t - fa.t) < Math.abs(best.t - fa.t) ? x : best));
      for (const [n, v] of Object.entries(fa.ph)) {
        if (fb.ph[n] == null) continue;
        worst = Math.max(worst, Math.abs(Math.atan2(Math.sin(v - fb.ph[n]), Math.cos(v - fb.ph[n]))) * (fa.len[n] ?? 0));
      }
    }
    assert.ok(worst < 0.5, `${kind}: loose parts within ${worst.toFixed(3)} px at 30 vs 144 fps`);
  });
}
