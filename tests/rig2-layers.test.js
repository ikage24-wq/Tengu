// Rig 2's animation layers (src/render/rig2/layers.js, docs/rigging.md section 12, 2026-11-30): a stack of layers
// each with a body-part mask, override or additive, weights eased, inertia blending on every change (the old
// motion's speed carries on and fades into the new one: no snap, and the new pose keeps its own timing). Then the
// human-style bases wired to it (m.r2layers): carrying in both hands while walking keeps the walk's legs exactly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLayers, SLOTS } from '../src/render/rig2/layers.js';

const GROUPS = { arms: ['shN', 'elN', 'shF', 'elF'], legs: ['fxN', 'fxF'], look: ['head'] };
// A walk on the legs and arms (the base), at time t.
const walk = (t) => ({ shN: 20 * Math.sin(t * 7), elN: -10, shF: -20 * Math.sin(t * 7), elF: 10, fxN: 3 * Math.sin(t * 7), fxF: -3 * Math.sin(t * 7), head: 0 });
function run(L, secs, fps, at = () => {}) {
  const out = [];
  for (let i = 0; i <= Math.round(secs * fps); i++) {
    const t = i / fps;
    at(t, L);
    out.push({ t, p: L.apply(walk(t), t, i ? 1 / fps : 0) });
  }
  return out;
}

test('a masked layer moves only its own body parts; override replaces by weight, additive adds', () => {
  const L = makeLayers({ groups: GROUPS });
  L.play('carry', { pose: { shN: -40, elN: -70, shF: -35, elF: -80, fxN: 99 }, mask: 'arms', blend: 'fade', fade: 0 }, 0);
  L.play('shiver', { clip: () => ({ head: 2, shN: 1 }), mode: 'additive', slot: 'additive', mask: ['look'], weight: 0.5, blend: 'fade', fade: 0 }, 0);
  const p = L.apply(walk(0.3), 0.3, 1 / 60);
  assert.equal(p.shN, -40);
  assert.equal(p.elF, -80);
  assert.equal(p.fxN, walk(0.3).fxN, 'the legs keep the walk');
  assert.equal(p.head, 1, 'additive: half of 2 added');
  assert.ok(SLOTS.indexOf('additive') > SLOTS.indexOf('action'));
  // (a weighted mask: half the chest's share)
  const M = makeLayers({ groups: GROUPS });
  M.play('lean', { pose: { shN: 10, head: 10 }, mask: { arms: 1, head: 0.5 }, blend: 'fade', fade: 0 }, 0);
  const q = M.apply({ shN: 0, head: 0 }, 0, 0);
  assert.equal(q.shN, 10);
  assert.equal(q.head, 5);
});

test('weights ease in and out smoothly, never snapping', () => {
  const L = makeLayers({ groups: GROUPS });
  const fps = 60;
  const out = run(L, 2, fps, (t, S) => {
    if (Math.abs(t - 0.5) < 1e-9) S.play('carry', { pose: { shN: -60 }, mask: 'arms', blend: 'fade', fade: 0.3 }, t);
    if (Math.abs(t - 1.3) < 1e-9) S.weight('carry', 0, 0.3, t);
  });
  for (let i = 2; i < out.length; i++) {
    const [a, b, c] = [out[i - 2].p.shN, out[i - 1].p.shN, out[i].p.shN];
    // (the walk itself bends this channel up to 20 * 7^2 / 60^2 = 0.27 a frame; the fades add a little)
    assert.ok(Math.abs(c - 2 * b + a) < 1.6, `a jolt of ${(c - 2 * b + a).toFixed(2)} at ${out[i].t.toFixed(3)}`);
  }
  assert.ok(Math.abs(out.find((o) => Math.abs(o.t - 1) < 1e-9).p.shN + 60) < 1e-9, 'fully in');
  assert.ok(Math.abs(out.at(-1).p.shN - walk(2).shN) < 1e-9, 'fully out');
});

test('inertia blending: a new move carries the old motion on, its value and speed continuous, then plays on its own timing', () => {
  const fps = 120;
  const L = makeLayers({ groups: GROUPS, blend: 0.2 });
  // (a fast swing on the arms, then a new move on them at 1 s: a held pose)
  const swing = (t) => ({ shN: 80 * Math.sin(t * 6) });
  L.play('swing', { clip: swing, mask: 'arms', blend: 'fade', fade: 0 }, 0);
  const out = run(L, 1.6, fps, (t, S) => {
    if (Math.abs(t - 1) < 1e-9) S.play('swing', { pose: { shN: -30 }, mask: 'arms' }, t);
  });
  const i0 = out.findIndex((o) => o.t >= 1 - 1e-9);
  const v = (i) => (out[i].p.shN - out[i - 1].p.shN) * fps;
  // (value: no jump; speed: the old one carried across the switch)
  assert.ok(Math.abs(out[i0].p.shN - out[i0 - 1].p.shN) < Math.abs(v(i0 - 1)) / fps + 1, 'no jump at the switch');
  assert.ok(Math.abs(v(i0) - v(i0 - 1)) < Math.abs(v(i0 - 1)) * 0.15 + 2, `speed carried on: ${v(i0 - 1).toFixed(1)} -> ${v(i0).toFixed(1)}`);
  // (the new move exactly itself once the blend is done)
  for (const o of out.filter((q) => q.t > 1.21)) assert.ok(Math.abs(o.p.shN + 30) < 1e-9, `${o.t}: ${o.p.shN}`);
  // (no jolt anywhere: second differences small for this speed)
  for (let i = 2; i < out.length; i++) assert.ok(Math.abs(out[i].p.shN - 2 * out[i - 1].p.shN + out[i - 2].p.shN) < 0.8, `jolt at ${out[i].t.toFixed(3)}`);
  // (a cross-fade instead would have started the new pose slowly: inertia keeps its timing; and stopping a layer
  // flows back to what's under it the same way)
  const S = makeLayers({ groups: GROUPS, blend: 0.2 });
  S.play('hold', { pose: { shN: -50 }, mask: 'arms', blend: 'fade', fade: 0 }, 0);
  const back = run(S, 1, fps, (t, X) => {
    if (Math.abs(t - 0.5) < 1e-9) X.stop('hold', { blend: 'inertia' }, t);
  });
  for (let i = 2; i < back.length; i++) assert.ok(Math.abs(back[i].p.shN - 2 * back[i - 1].p.shN + back[i - 2].p.shN) < 1, `jolt stopping at ${back[i].t.toFixed(3)}`);
  assert.ok(Math.abs(back.at(-1).p.shN - walk(1).shN) < 1e-9, 'back to the walk');
  assert.equal(S.active('hold'), false);
});

test('angles blend the short way round', () => {
  const L = makeLayers({ groups: { arms: ['wa'] }, angles: ['wa'] });
  L.play('aim', { pose: { wa: 350 }, mask: 'arms', weight: 0.5, blend: 'fade', fade: 0 }, 0);
  const p = L.apply({ wa: 10 }, 0, 0);
  assert.ok(Math.abs(p.wa - 0) < 1e-9 || Math.abs(p.wa - 360) < 1e-9, `${p.wa}`);
});

test('declared layers: new names start, missing ones stop, a new start time restarts, rebuilt poses just update', () => {
  const L = makeLayers({ groups: GROUPS });
  let n = 0;
  const orig = L.play;
  L.play = (...args) => {
    n++;
    return orig(...args);
  };
  for (let i = 0; i < 30; i++) L.sync([{ name: 'carry', pose: { shN: -40 - i * 0.01 }, mask: 'arms' }], i / 60);
  assert.equal(n, 1, 'a pose rebuilt each frame is one layer');
  L.sync([{ name: 'carry', pose: { shN: -40 }, mask: 'arms', at: 1 }], 1);
  assert.equal(n, 2, 'a new start time restarts it');
  L.sync([], 1.1);
  assert.equal(L.active('carry'), false);
});

// ---------- On the human-style bases ----------
test('the human-style bases: carrying in both hands while walking keeps the walk on the legs and hips exactly', { timeout: 60000 }, async () => {
  const { installFakeScreen } = await import('./support/fake-screen.js');
  installFakeScreen();
  const { ARTS, drawMonster } = await import('../src/render/monsters.js');
  const { setHd, gfx } = await import('../src/render/pixel.js');
  const { BLANK_ARTS, BLANK_DEFS, CARRY } = await import('../src/render/mobs/blankrigs.js');
  Object.assign(ARTS, BLANK_ARTS);
  gfx.noBudget = true;
  setHd(true, 1);
  for (const a of Object.values(BLANK_ARTS)) a.noHop = true;
  globalThis.__tenguRig = { get: (m) => m.__probe ?? null };
  const fps = 60;
  const play = (kind, layers) => {
    const def = BLANK_DEFS[kind];
    const m = { def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'walk', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 1, aggroUntil: 0, attackAt: -9, gloatAt: -9, windup: 0, odo: 0, pose: null };
    let seen = null;
    m.__probe = { seen: (i) => (seen = i) };
    const ctx = document.createElement('canvas').getContext('2d');
    const out = [];
    for (let i = 1; i <= 3 * fps; i++) {
      const t = i / fps;
      m.x += def.speed * 0.6 * (1 / fps);
      m.r2layers = layers(t);
      drawMonster(ctx, m, 0, 0, t + 100, t + 100);
      const M = (p) => seen.matOf(p);
      out.push({ t, legs: ['thighN', 'shinN', 'footN', 'thighF', 'shinF', 'footF'].map((p) => M(p).slice()), torso: M('torso').slice(), hand: [M('handN')[4], M('handN')[5]], handF: [M('handF')[4], M('handF')[5]] });
    }
    return out;
  };
  for (const kind of ['kid', 'grownup']) {
    const plain = play(kind, () => null);
    // (carrying from 0.8 s to 2.2 s, eased in and out by inertia)
    const carry = play(kind, (t) => (t > 0.8 && t < 2.2 ? [{ name: 'carry', pose: CARRY, mask: 'arms' }] : []));
    for (let i = 0; i < plain.length; i++) {
      for (let j = 0; j < 6; j++) for (let k = 0; k < 6; k++) assert.ok(Math.abs(plain[i].legs[j][k] - carry[i].legs[j][k]) < 1e-9, `${kind}: the legs changed at ${plain[i].t.toFixed(2)}`);
      for (let k = 0; k < 6; k++) assert.ok(Math.abs(plain[i].torso[k] - carry[i].torso[k]) < 1e-9, `${kind}: the hips changed`);
    }
    // (both hands up in front while carrying, and no jolt as they come up and go down)
    const mid = carry.find((o) => o.t > 1.6);
    const plainMid = plain.find((o) => o.t > 1.6);
    assert.ok(mid.hand[1] < plainMid.hand[1] - 1 && mid.handF[1] < plainMid.handF[1] - 1, `${kind}: the hands didn't come up to carry`);
    for (let i = 2; i < carry.length; i++) {
      for (const key of ['hand', 'handF']) {
        const [a, b, c] = [carry[i - 2][key], carry[i - 1][key], carry[i][key]];
        const jolt = Math.hypot(c[0] - 2 * b[0] + a[0], c[1] - 2 * b[1] + a[1]);
        const [p0, p1, p2] = [plain[i - 2][key], plain[i - 1][key], plain[i][key]];
        const own = Math.hypot(p2[0] - 2 * p1[0] + p0[0], p2[1] - 2 * p1[1] + p0[1]);
        assert.ok(jolt < own + 0.6, `${kind}: the ${key} jolted ${jolt.toFixed(2)} px at ${carry[i].t.toFixed(2)}`);
      }
    }
  }
});
