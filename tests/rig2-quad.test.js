// Rig 2's four-legged walkers (docs/rigging.md sections 2, 3, 9b, 11, 14; 2026-11-30): the dog/wolf/fox, cat/tiger
// cub/lynx and lamb/foal/kid goat bases on real bones (src/render/rig2/quadrig.js). Each has the full skeleton,
// chained joint to joint; its rest pose stands square (legs straight under their shoulders and hips, the back level,
// the neck 40 degrees up, the head level, the tail straight back); its legs bend the right way and never stretch;
// its standing head sits exactly where the family draws it; a planted paw stays put walking; its loose parts (tail,
// ears) swing the same at 30 and 144 frames a second and settle when it stands still.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen, fakeCanvas } from './support/fake-screen.js';

installFakeScreen();
// (the game's own monster module first, so the bases load in the order the game loads them)
const { drawMonster } = await import('../src/render/monsters.js');
const { setHd, gfx } = await import('../src/render/pixel.js');
const { BEAST_ARTS, BEAST_DEFS, BEAST_KINDS, BEAST_PRESETS } = await import('../src/render/mobs/blankbeast.js');
const { CAT_ARTS, CAT_DEFS, CAT_KINDS, CAT_PRESETS } = await import('../src/render/mobs/blankcat.js');
const { HOOF_ARTS, HOOF_DEFS, HOOF_KINDS, HOOF_PRESETS } = await import('../src/render/mobs/blankhoof.js');
const { ARTS } = await import('../src/render/monsters.js');
const { LEGS } = await import('../src/render/rig2/quadrig.js');

setHd(true, 1);
gfx.noBudget = true;
Object.assign(ARTS, BEAST_ARTS, CAT_ARTS, HOOF_ARTS);
for (const a of [...Object.values(BEAST_ARTS), ...Object.values(CAT_ARTS), ...Object.values(HOOF_ARTS)]) a.noHop = true;
const DEFS = { ...BEAST_DEFS, ...CAT_DEFS, ...HOOF_DEFS };
const PRESETS = { ...BEAST_PRESETS, ...CAT_PRESETS, ...HOOF_PRESETS };
const KINDS = [...BEAST_KINDS, ...CAT_KINDS, ...HOOF_KINDS];
globalThis.__tenguRig = { get: (m) => m.__probe ?? null };

const D2R = Math.PI / 180;
const wrap = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const fresh = (def) => ({ def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 1, aggroUntil: 0, attackAt: -9, gloatAt: -9, windup: 0, odo: 0, pose: null });
const ctx = fakeCanvas().getContext('2d');

// A run on exact timing (the distance walked and the swing's moment as functions of the time, so every frame rate
// sees the same motion): still, walking, trotting, a swing, still. Each frame: every bone's joint and angle, the
// loose parts' swings.
const odoAt = (t, v) => v * (0.6 * Math.min(1.6, Math.max(0, t - 0.8)) + 1.8 * Math.min(1.2, Math.max(0, t - 2.4)));
function run(kind, fps, { end = 6, pose = null, script = true } = {}) {
  const m = fresh(DEFS[kind]);
  m.pose = pose;
  let seen = null;
  m.__probe = { seen: (info) => (seen = info) };
  const frames = [];
  for (let k = 1; k / fps <= end + 1e-9; k++) {
    const t = k / fps;
    if (script) {
      const x = odoAt(t, m.def.speed);
      m.state = t > 0.8 && t < 3.6 ? 'walk' : 'idle';
      m.x = x;
      m.odo = x;
      m.windup = t >= 3.6 && t < 4.0 ? 4.0 - t : 0;
      m.attackAt = 104.0;
    }
    drawMonster(ctx, m, 0, 0, 100 + t, 100 + t);
    const f = { t, x: m.x, M: {}, ph: { ...(seen?.a?.mo?.rig?.r2ph ?? {}) } };
    for (const p of seen.spec.parts) if (p.parent || p.name === 'pelvis') f.M[p.name] = seen.matOf(p);
    frames.push(f);
  }
  return { frames, spec: seen.spec };
}
const org = (M) => [M[4], M[5]];
const ang = (M) => Math.atan2(M[1], M[0]);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

test('each four-legged base has the whole skeleton, chained joint to joint', () => {
  for (const kind of KINDS) {
    const { spec } = run(kind, 60, { end: 0.1, script: false });
    const names = new Set(spec.parts.map((p) => p.name));
    const want = ['pelvis', 'loin', 'ribs', 'neck1', 'neck2', 'skull', 'earN', 'earF', 'tail0', 'tail1'];
    for (const k of LEGS) want.push(`${k}Up`, `${k}Mid`, `${k}Low`, `${k}Paw`, ...(k.startsWith('fore') ? [`${k}Scap`] : []));
    for (const n of want) assert.ok(names.has(n), `${kind} has ${n}`);
    for (const p of spec.parts) if (p.parent) assert.ok(names.has(p.parent), `${kind}: ${p.name}'s parent ${p.parent}`);
    // (the root is the pelvis; the legs hang from the pelvis and the shoulder blades, the blades and the neck from the ribs)
    const parent = Object.fromEntries(spec.parts.map((p) => [p.name, p.parent]));
    assert.equal(parent.pelvis, null);
    assert.equal(parent.loin, 'pelvis');
    assert.equal(parent.ribs, 'loin');
    assert.equal(parent.neck1, 'ribs');
    assert.equal(parent.skull, 'neck2');
    assert.equal(parent.hindNUp, 'pelvis');
    assert.equal(parent.foreNUp, 'foreNScap');
    assert.equal(parent.foreNScap, 'ribs');
    assert.equal(parent.tail0, 'pelvis');
  }
});

test('the rest pose stands square: legs under their joints, back level, neck 40 degrees up, head level, tail back', () => {
  for (const kind of KINDS) {
    const { frames } = run(kind, 60, { end: 0.3, pose: 'bind', script: false });
    const M = frames.at(-1).M;
    for (const b of ['pelvis', 'loin', 'ribs', 'skull']) assert.ok(Math.abs(wrap(ang(M[b]))) < 1e-6, `${kind} ${b} level`);
    for (const b of ['neck1', 'neck2']) assert.ok(Math.abs(wrap(ang(M[b]) + 40 * D2R)) < 1e-6, `${kind} ${b} 40 degrees up`);
    for (let i = 1; M[`tail${i}`]; i++) assert.ok(Math.abs(wrap(ang(M[`tail${i}`]) - Math.PI)) < 1e-6, `${kind} tail${i} straight back`);
    for (const k of LEGS) {
      const T = org(M[`${k}Up`]);
      const P = org(M[`${k}Paw`]);
      assert.ok(Math.abs(P[0] - T[0]) < 0.6, `${kind} ${k}: the foot under its joint (${(P[0] - T[0]).toFixed(2)} px)`);
      // (the elbow folds back, the knee forward: each middle joint on its own side of the line from the top to the wrist/hock)
      const J1 = org(M[`${k}Mid`]);
      const J2 = org(M[`${k}Low`]);
      const side = (J1[0] - T[0]) * (J2[1] - T[1]) - (J1[1] - T[1]) * (J2[0] - T[0]);
      if (k.startsWith('fore')) assert.ok(side < 0, `${kind} ${k}: the elbow behind`);
      else assert.ok(side > 0, `${kind} ${k}: the knee ahead`);
    }
  }
});

test('legs never stretch and never flip, walking, trotting and in a swing', () => {
  for (const kind of KINDS) {
    const { frames } = run(kind, 60);
    const first = frames[0].M;
    const len = (M, a, b) => dist(org(M[a]), org(M[b]));
    for (const k of LEGS) {
      const L0 = [len(first, `${k}Up`, `${k}Mid`), len(first, `${k}Mid`, `${k}Low`), len(first, `${k}Low`, `${k}Paw`)];
      for (const f of frames) {
        const L = [len(f.M, `${k}Up`, `${k}Mid`), len(f.M, `${k}Mid`, `${k}Low`), len(f.M, `${k}Low`, `${k}Paw`)];
        L.forEach((v, i) => assert.ok(Math.abs(v - L0[i]) < 1e-6, `${kind} ${k} bone ${i} keeps its length at ${f.t.toFixed(2)}`));
        for (const M of Object.values(f.M)) assert.ok(M.every(Number.isFinite), `${kind}: a finite pose at ${f.t.toFixed(2)}`);
      }
    }
  }
});

test("the standing head sits where the family draws it; the skull turns about its base", () => {
  for (const kind of KINDS) {
    const { spec } = run(kind, 60, { end: 0.1, script: false });
    const Q = spec.quad;
    const P = PRESETS[kind];
    const s = P.scale;
    const a0 = P.neck.ang * D2R;
    const drawn = [s * (P.neck.base[0] + P.neck.len * Math.cos(a0)), s * (P.neck.base[1] + P.neck.len * Math.sin(a0))];
    const { hp, B } = Q.head([0, 0], 0, a0, 0);
    assert.ok(dist(hp, drawn) < 1e-9, `${kind}: the head where the drawn neck puts it`);
    // (a nod turns the face about the skull's base: the base stays put, the head's middle moves)
    const nod = Q.head([0, 0], 0, a0, 0.3);
    assert.ok(dist(nod.B, B) < 1e-9, `${kind}: the skull's base stays put`);
    assert.ok(dist(nod.hp, hp) > 0.3, `${kind}: the head turns about its base, not its middle`);
  }
});

test('a planted paw stays put in the world while it walks', () => {
  for (const kind of KINDS) {
    const { frames } = run(kind, 60);
    for (const k of LEGS) {
      const walking = frames.filter((f) => f.t > 1.2 && f.t < 2.35);
      const low = Math.max(...walking.map((f) => org(f.M[`${k}Paw`])[1]));
      let x0 = null;
      let worst = 0;
      for (const f of walking) {
        const P = org(f.M[`${k}Paw`]);
        if (P[1] > low - 0.03) {
          const wx = f.x + P[0];
          x0 ??= wx;
          worst = Math.max(worst, Math.abs(wx - x0));
        } else x0 = null;
      }
      assert.ok(worst < 1, `${kind} ${k}: a planted paw drifts ${worst.toFixed(2)} px`);
    }
  }
});

test('tails and ears swing the same at 30 and 144 frames a second, and settle', () => {
  for (const kind of KINDS) {
    const a = run(kind, 30).frames;
    const b = run(kind, 144).frames;
    const lens = {};
    const { spec } = run(kind, 60, { end: 0.1, script: false });
    for (const [n, d] of Object.entries(spec.quad.PH)) if (d.segs) d.segs.forEach((l, i) => (lens[n === 'tail' ? `tail${i + 1}` : n] = l));
    let worst = 0;
    let at = '';
    for (const fa of a) {
      const fb = b.reduce((best, x) => (Math.abs(x.t - fa.t) < Math.abs(best.t - fa.t) ? x : best));
      for (const [n, v] of Object.entries(fa.ph)) {
        if (fb.ph[n] == null || !lens[n]) continue;
        const px = Math.abs(wrap(v - fb.ph[n])) * lens[n];
        if (px > worst) [worst, at] = [px, `${n} at ${fa.t.toFixed(2)}`];
      }
    }
    assert.ok(worst < 0.5, `${kind}: loose parts within half a pixel (${worst.toFixed(2)} px, ${at})`);
    const mid = run(kind, 60).frames.filter((f) => f.t > 5.6);
    let move = 0;
    for (let i = 1; i < mid.length; i++) for (const [n, v] of Object.entries(mid[i].ph)) move = Math.max(move, Math.abs(wrap(v - (mid[i - 1].ph[n] ?? v))) / D2R);
    assert.ok(move < 0.05, `${kind}: settled (${move.toFixed(3)} degrees a frame)`);
  }
});
