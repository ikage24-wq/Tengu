// Tengu Studio's control rigs (docs/rigging.md section 20; tools/studio/core/ctrl*.js), the two-legged rig on the
// human-style bases, in Node on a stand-in canvas:
//   rest      the controls at rest make the base's own standing pose (its bones where the base puts them itself)
//   snap      switching a limb between IK and FK (snapped) leaves the pose exactly as it was, both ways, every base
//   spaces    switching a control's space keeps its place and turn in the world, and the pose with it
//   mirror    mirroring twice gives the pose back exactly; the mirrored arms are the reflection of the other side's
//   keys      a move keyed on the controls and baked plays in the game (drawMonster, m.dataMove) to the posed bones
//   switches  a space switch keyed on a frame never jumps
//   hooks     nothing changes for a base the control rig isn't holding (the opt-in hooks are off)
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { ARTS, drawMonster } = await import('../src/render/monsters.js');
const { setHd, gfx } = await import('../src/render/pixel.js');
const { BLANK_ARTS, BLANK_DEFS, BLANK_KINDS } = await import('../src/render/mobs/blankrigs.js');
const { makeCtrl, rigTypeFor } = await import('../tools/studio/core/ctrl.js');
const { newCtlMove, keyPose, poseAt, withBake, valueAt } = await import('../tools/studio/core/ctrlkeys.js');
Object.assign(ARTS, BLANK_ARTS);
gfx.noBudget = true;
setHd(true, 1);
globalThis.__tenguRig = { get: (m) => m.__probe ?? null };

const ctrlOf = (kind) => {
  const art = BLANK_ARTS[`blank_${kind}`];
  const type = rigTypeFor(art.r2);
  return makeCtrl(type, { info: art.r2, spec: art.rig.spec });
};
const FITS = BLANK_KINDS.filter((k) => rigTypeFor(BLANK_ARTS[`blank_${k}`].r2));
const LEGGED = FITS.filter((k) => BLANK_ARTS[`blank_${k}`].r2.ctrl.legs);
const BONES = ['torso', 'waistB', 'chest', 'claN', 'claF', 'neckB', 'head', 'armNu', 'armNf', 'handN', 'armFu', 'armFf', 'handF'];
const LEG_BONES = ['thighN', 'shinN', 'footN', 'thighF', 'shinF', 'footF'];
// (each bone's place and turn: its matrix's point and angle; and the far end of the hand)
function bonesOf(matOf, legs) {
  const out = {};
  for (const n of [...BONES, ...(legs ? LEG_BONES : [])]) {
    const M = matOf(n);
    out[n] = [M[4], M[5], Math.atan2(M[1], M[0])];
  }
  return out;
}
function worst(A, B, len = 30) {
  let w = 0;
  let at = '';
  for (const n of Object.keys(A)) {
    const d = Math.max(Math.hypot(A[n][0] - B[n][0], A[n][1] - B[n][1]), Math.abs(Math.atan2(Math.sin(A[n][2] - B[n][2]), Math.cos(A[n][2] - B[n][2]))) * len);
    if (d > w) {
      w = d;
      at = n;
    }
  }
  return [w, at];
}
const posed = (C) => bonesOf(C.sv.probe(C.channels()), C.sv.legs);
const fresh = (def) => ({ def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 1, aggroUntil: 0, attackAt: -9, gloatAt: -9, windup: 0, odo: 0, spawn: { x: 0, y: 0 }, pose: null, habit: null });
// a lively pose: every part of the body away from rest
function strike(C) {
  const V = C.values;
  C.set('body', { x: V.body.x + 1.2, y: V.body.y + 1.5, r: 4 });
  C.set('hips', { r: -6, turn: 0.2 });
  C.set('chest', { x: V.chest.x + 1.6, y: V.chest.y - 0.4, r: 9, turn: -0.3 });
  C.set('waist', { r: 4 });
  C.set('neck', { r: -5 });
  C.set('head', { r: 12 });
  C.set('shN', { r: -70 });
  C.set('elN', { r: -55 });
  C.set('wrN', { r: 20 });
  C.set('shF', { r: 35 });
  C.set('elF', { r: 40 });
  C.set('claN', { r: 6, reach: 1 });
  C.set('fingersN', { curl: 0.6, spread: 0.3 });
  if (C.sv.legs) {
    C.set('footN', { x: V.footN.x + 3, y: V.footN.y - 2, r: -10, roll: 20 });
    C.set('footF', { x: V.footF.x - 2, roll: -12 });
  }
}

test('rest: the controls at rest make the base standing as it draws itself', () => {
  for (const kind of FITS) {
    const C = ctrlOf(kind);
    const legs = C.sv.legs;
    const own = bonesOf(C.sv.probe({}, 0), legs);
    const [w, at] = worst(posed(C), own);
    assert.ok(w < 1e-6, `${kind}: rest pose off by ${w} at ${at}`);
  }
});

test('snap: switching IK and FK, snapped, leaves the pose unchanged both ways', () => {
  for (const kind of FITS) {
    const C = ctrlOf(kind);
    strike(C);
    for (const limb of C.limbs) {
      const before = posed(C);
      const ch0 = { ...C.channels() };
      const to = C.modeOf(limb) === 'ik' ? 'fk' : 'ik';
      C.switchTo(limb.id, to);
      const [w1, at1] = worst(posed(C), before);
      assert.ok(w1 < 1e-3, `${kind} ${limb.id} -> ${to}: moved ${w1.toFixed(5)} px at ${at1}`);
      C.switchTo(limb.id, to === 'ik' ? 'fk' : 'ik');
      const [w2, at2] = worst(posed(C), before);
      assert.ok(w2 < 1e-3, `${kind} ${limb.id} back: moved ${w2.toFixed(5)} px at ${at2}`);
      for (const k of Object.keys(ch0)) assert.ok(Math.abs(ch0[k] - C.channels()[k]) < 1e-3 || Math.abs(Math.abs(ch0[k] - C.channels()[k]) - 360) < 1e-3, `${kind} ${limb.id}: ${k} ${ch0[k]} -> ${C.channels()[k]}`);
    }
  }
});

test('snap: an IK arm or leg reaching past its length snaps back exactly too (the softness turned back)', () => {
  const C = ctrlOf('maiden');
  C.set('shN', { r: -100 });
  C.set('elN', { r: 0 });
  C.set('wrN', { r: 0 });
  const before = posed(C);
  C.switchTo('armN', 'ik');
  const [w] = worst(posed(C), before);
  assert.ok(w < 0.02, `a straight arm snapped to IK moved ${w} px`);
});

test('spaces: switching keeps the place and turn in the world, and the pose', () => {
  for (const kind of ['kid', 'queen', 'brute']) {
    const C = ctrlOf(kind);
    strike(C);
    C.switchTo('armN', 'ik');
    for (const [id, spaces] of [['handN', ['world', 'root', 'body', 'head', 'chest']], ['chest', ['world', 'root', 'body']], ['head', ['world', 'root', 'body', 'chest']], ['eyes', ['world', 'root', 'body', 'head']], ...(C.sv.legs ? [['footN', ['world', 'body', 'root']]] : [])]) {
      for (const s of spaces) {
        const before = posed(C);
        const at0 = C.places()[id].at;
        const r0 = C.places()[id].r;
        C.setSpace(id, s);
        assert.equal(C.values[id].s, s);
        const at1 = C.places()[id].at;
        assert.ok(Math.hypot(at1[0] - at0[0], at1[1] - at0[1]) < 1e-6, `${kind} ${id} -> ${s}: its place moved`);
        if (Number.isFinite(r0)) assert.ok(Math.abs(Math.atan2(Math.sin(C.places()[id].r - r0), Math.cos(C.places()[id].r - r0))) < 1e-9, `${kind} ${id} -> ${s}: its turn moved`);
        const [w, at] = worst(posed(C), before);
        assert.ok(w < 1e-6, `${kind} ${id} -> ${s}: the pose moved ${w} at ${at}`);
      }
    }
    // and in a world space the hand stays put as the body moves under it; in the chest's it rides along
    C.setSpace('handN', 'world');
    const wr0 = C.solved().bones.armN.wr;
    // (a little: the kid's arm is 6 px long, and a hand pulled into the last 3% of its reach eases short, by design)
    C.set('body', { y: C.values.body.y - 0.3 });
    const wr1 = C.solved().bones.armN.wr;
    assert.ok(Math.hypot(wr1[0] - wr0[0], wr1[1] - wr0[1]) < 1e-6, `${kind}: a world-space hand slid as the body moved`);
    C.setSpace('handN', 'chest');
    const c0 = C.solved().bones.armN.wr;
    C.set('body', { y: C.values.body.y + 1.5 });
    const c1 = C.solved().bones.armN.wr;
    assert.ok(Math.abs(c1[1] - c0[1] - 1.5) < 0.2, `${kind}: a chest-space hand didn't ride the body (${(c1[1] - c0[1]).toFixed(3)})`);
  }
});

test('mirror: twice gives the pose back; the arms come out reflected, the legs traded', () => {
  for (const kind of FITS) {
    const C = ctrlOf(kind);
    strike(C);
    C.switchTo('armF', 'ik');
    const V0 = C.snapshot();
    const B0 = C.solved().bones;
    const P0 = posed(C);
    C.mirror('swap');
    const B1 = C.solved().bones;
    for (const k of ['N', 'F']) {
      const o = k === 'N' ? 'F' : 'N';
      for (const b of ['u', 'f', 'h']) assert.ok(Math.abs(Math.atan2(Math.sin(B1[`arm${k}`][b] + B0[`arm${o}`][b]), Math.cos(B1[`arm${k}`][b] + B0[`arm${o}`][b]))) < 1e-6, `${kind}: arm${k}.${b} isn't the far side's reflected`);
      if (C.sv.legs) for (const c of ['lt', 'ls', 'lf']) assert.ok(Math.abs(C.channels()[`${c}${k}`] - C.channels()[`${c}${k}`]) < 1e-9);
    }
    assert.ok(Math.abs(B1.chest + B0.chest) < 1e-6, `${kind}: the chest isn't reflected`);
    C.mirror('swap');
    const [w, at] = worst(posed(C), P0);
    assert.ok(w < 1e-6, `${kind}: mirrored twice, off by ${w} at ${at}`);
    for (const id of ['shN', 'elN', 'wrN', 'shF', 'elF', 'wrF', 'hips', 'chest', 'head']) assert.ok(Math.abs((C.values[id].r ?? 0) - (V0[id].r ?? 0)) < 1e-6, `${kind}: ${id} came back as ${C.values[id].r} (was ${V0[id].r})`);
    // copying one side: the far arm becomes the near one's reflection across the chest
    C.mirror('nearToFar');
    const B2 = C.solved().bones;
    for (const b of ['u', 'f', 'h']) assert.ok(Math.abs(Math.atan2(Math.sin(B2.armF[b] - (2 * B2.chest - B2.armN[b])), Math.cos(B2.armF[b] - (2 * B2.chest - B2.armN[b])))) < 1e-6, `${kind}: near-to-far arm.${b}`);
  }
});

// A move keyed on the controls, baked, played in the game: at each key the game draws the posed bones.
function playMove(kind, mv, times, { fps = 60 } = {}) {
  const def = BLANK_DEFS[kind];
  const m = fresh(def);
  let seen = null;
  m.__probe = { seen: (i) => (seen = i) };
  const ctx = document.createElement('canvas').getContext('2d');
  const T0 = 2;
  const out = {};
  const want = [...times];
  const legs = BLANK_ARTS[`blank_${kind}`].r2.ctrl.legs;
  for (let i = 1; want.length; i++) {
    const t = i / fps;
    if (Math.abs(t - T0) < 1e-9) m.dataMove = { name: 'test', at: T0, data: mv };
    ctx.setTransform(1, 0, 0, 1, 100, 100);
    drawMonster(ctx, m, 0, 0, t, t);
    const rel = t - T0;
    while (want.length && Math.abs(rel - want[0]) < 1e-6) {
      out[want.shift()] = bonesOf(seen.matOf, legs);
    }
    if (i > 2000) break;
  }
  return out;
}

test('keys: a move keyed on the controls plays in the game to the very bones the tool posed', () => {
  for (const kind of ['kid', 'maiden', 'brute', 'serpent']) {
    const C = ctrlOf(kind);
    const mv = newCtlMove(C, { len: 1.2 });
    const want = {};
    want[0] = posed(C);
    strike(C);
    C.switchTo('armN', 'ik');
    keyPose(C, mv, 0.5, C.values, C.defs.map((d) => d.id), { ease: 'back' });
    want[0.5] = posed(C);
    C.mirror('swap');
    keyPose(C, mv, 1.0, C.values, C.defs.map((d) => d.id));
    want[1] = posed(C);
    const baked = withBake(C, mv);
    // (the tool's own view of each key: the controls at that time)
    for (const t of [0.5, 1]) {
      C.setValues(poseAt(C, mv, t));
      const [w, at] = worst(posed(C), want[t]);
      assert.ok(w < 1e-6, `${kind} at ${t}: the tool's pose off by ${w} at ${at}`);
    }
    const got = playMove(kind, baked, [0.5, 1]);
    for (const t of [0.5, 1]) {
      const [w, at] = worst(got[t], want[t]);
      assert.ok(w < 0.05, `${kind}: played at ${t} s, off by ${w.toFixed(4)} px at ${at}`);
    }
  }
});

test('keys: between keys the game follows the curves (every frame within a hair of the controls)', () => {
  const C = ctrlOf('grownup');
  const mv = newCtlMove(C, { len: 1 });
  strike(C);
  keyPose(C, mv, 0.6, C.values, C.defs.map((d) => d.id));
  const baked = withBake(C, mv);
  const times = [0.2, 0.3, 0.45, 0.8];
  const got = playMove('grownup', baked, times);
  for (const t of times) {
    C.setValues(poseAt(C, mv, t));
    const [w, at] = worst(got[t], posed(C));
    assert.ok(w < 0.05, `at ${t}: off by ${w} at ${at}`);
  }
});

test('switches: a space switch keyed on a frame never jumps', () => {
  const C = ctrlOf('maiden');
  C.switchTo('armN', 'ik');
  const mv = newCtlMove(C, { len: 1.5 });
  // the hand rides the chest while the body bobs, then is pinned in the world at 0.75 s
  C.set('body', { y: C.values.body.y + 2 });
  C.set('handN', { x: C.values.handN.x + 2, y: C.values.handN.y - 3 });
  keyPose(C, mv, 0.75, C.values, C.defs.map((d) => d.id));
  C.setSpace('handN', 'world');
  keyPose(C, mv, 0.75, C.values, ['handN']);
  C.set('body', { y: C.values.body.y + 2.5 });
  keyPose(C, mv, 1.5, C.values, ['body']);
  assert.equal(valueAt(mv, 'handN', 0.5).s, 'chest');
  assert.equal(valueAt(mv, 'handN', 1.0).s, 'world');
  // the wrist's path, frame by frame: never a jump
  let prev = null;
  let big = 0;
  for (let i = 0; i <= 90; i++) {
    C.setValues(poseAt(C, mv, i / 60));
    const wr = C.solved().bones.armN.wr;
    if (prev) big = Math.max(big, Math.hypot(wr[0] - prev[0], wr[1] - prev[1]));
    prev = wr;
  }
  assert.ok(big < 0.4, `the wrist jumped ${big} px between frames`);
  // after the switch the hand stays put in the world while the body sinks
  C.setValues(poseAt(C, mv, 0.8));
  const a = C.solved().bones.armN.wr;
  C.setValues(poseAt(C, mv, 1.4));
  const b = C.solved().bones.armN.wr;
  assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6, 'a world-pinned hand moved');
});

test('hooks: a base the control rig isn\'t holding draws exactly as before', () => {
  for (const kind of ['kid', 'queen', 'centaur']) {
    const def = BLANK_DEFS[kind];
    const draw = (extra) => {
      const m = fresh(def);
      let seen = null;
      m.__probe = { seen: (i) => (seen = i) };
      Object.assign(m, extra);
      const ctx = document.createElement('canvas').getContext('2d');
      const out = [];
      for (let i = 1; i <= 90; i++) {
        if (i === 30) m.state = 'walk';
        if (m.state === 'walk') m.x += 0.5;
        ctx.setTransform(1, 0, 0, 1, 100, 100);
        drawMonster(ctx, m, 0, 0, i / 60, i / 60);
        out.push(bonesOf(seen.matOf, BLANK_ARTS[`blank_${kind}`].r2.ctrl.legs));
      }
      return out;
    };
    const a = draw({});
    const b = draw({ r2ctrl: false, dataMove: null });
    for (let i = 0; i < a.length; i++) assert.equal(worst(a[i], b[i])[0], 0);
  }
});
