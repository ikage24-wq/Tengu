// Tengu Studio's two-legged control rig (docs/rigging.md section 20; tools/studio/core/ctrlbiped.js), each control
// doing what it says, on the human-style bases in Node:
//   foot roll  back onto the heel the heel stays put, forward onto the ball the ball does, past the break the toe tip
//   poles      dragged across the limb, the elbow swings over without a jump
//   shrug      an arm raised past the shoulder lifts its collarbone (auto), not with auto off
//   fingers    the master's curl, spread and fist reach every joint; each finger's own turn adds on top
//   eyes       at rest they look ahead; the aim moved, they follow; in the world's space they hold a point as the head turns
//   spine      the chest box's turn is the chest's; moving it bends the waist toward it
//   head       following the world, it keeps its turn as the chest leans; following the chest, it rides along
//   root       moving the root carries everything, the feet with it
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
await import('../src/render/monsters.js');
const { BLANK_ARTS } = await import('../src/render/mobs/blankrigs.js');
const { makeCtrl, rigTypeFor } = await import('../tools/studio/core/ctrl.js');

const ctrlOf = (kind) => {
  const art = BLANK_ARTS[`blank_${kind}`];
  return makeCtrl(rigTypeFor(art.r2), { info: art.r2, spec: art.rig.spec });
};
const near = (p, q, tol = 1e-6) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= tol;
const angNear = (a, b, tol = 1e-6) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) <= tol;

test('foot roll: each pivot stays where it is on the ground as the foot rolls about it', () => {
  for (const kind of ['kid', 'maiden', 'brute']) {
    const C = ctrlOf(kind);
    const flat = C.solved().bones.legN;
    C.set('footN', { roll: -20 });
    let b = C.solved().bones.legN;
    assert.ok(near(b.heel, flat.heel, 1e-6), `${kind}: rolled back, the heel moved`);
    assert.ok(b.ball[1] < flat.ball[1] - 0.1, `${kind}: rolled back, the toes didn't lift`);
    C.set('footN', { roll: 25 });
    b = C.solved().bones.legN;
    assert.ok(near(b.ball, flat.ball, 1e-6), `${kind}: rolled forward, the ball moved`);
    assert.ok(b.heel[1] < flat.heel[1] - 0.1, `${kind}: rolled forward, the heel didn't lift`);
    // past the break: the ball as far as the break, then on up about the toe tip
    C.set('footN', { roll: 35 });
    const atBreak = C.solved().bones.legN;
    C.set('footN', { roll: 60 });
    b = C.solved().bones.legN;
    assert.ok(near(b.toe, atBreak.toe, 1e-6), `${kind}: past the break, the toe tip moved`);
    // the heel, ball and toe pivots on their own; the bank lifts the ankle a touch, never sideways
    // (+ rocks it back onto the heel, as the roll's back half does; the other way the ankle would have to go below the
    // leg's reach)
    C.set('footN', { roll: 0, heel: 15 });
    assert.ok(near(C.solved().bones.legN.heel, flat.heel, 1e-6), `${kind}: the heel pivot moved the heel`);
    C.set('footN', { heel: 0, toe: 20 });
    assert.ok(near(C.solved().bones.legN.toe, flat.toe, 1e-6), `${kind}: the toe pivot moved the toe`);
    C.set('footN', { toe: 0, bank: 20 });
    const bk = C.solved().bones.legN;
    assert.ok(bk.ankle[1] < flat.ankle[1] && Math.abs(bk.ankle[0] - flat.ankle[0]) < 1e-6, `${kind}: the bank should lift the ankle straight up`);
  }
});

test('poles: dragged across the arm, the elbow swings over, never jumping', () => {
  const C = ctrlOf('maiden');
  C.switchTo('armN', 'ik');
  C.set('handN', { x: C.values.handN.x + 4, y: C.values.handN.y - 6 });
  const s0 = C.solved();
  const p0 = { ...C.values.elbowN };
  // the pole's place on the far side of the shoulder-to-hand line
  const sh = s0.bones.armN.sh;
  const wr = s0.bones.armN.wr;
  const el = s0.bones.armN.el;
  const mid = [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2];
  const other = [2 * mid[0] - el[0], 2 * mid[1] - el[1]];
  const F = C.spaceFrame('elbowN');
  const toLocal = (p) => {
    const dx = p[0] - F.x;
    const dy = p[1] - F.y;
    return [dx * Math.cos(-F.r) - dy * Math.sin(-F.r), dx * Math.sin(-F.r) + dy * Math.cos(-F.r)];
  };
  const a = toLocal(other);
  let prev = el;
  let big = 0;
  for (let i = 1; i <= 120; i++) {
    const u = i / 120;
    C.set('elbowN', { x: p0.x + (a[0] - p0.x) * u, y: p0.y + (a[1] - p0.y) * u });
    const e = C.solved().bones.armN.el;
    big = Math.max(big, Math.hypot(e[0] - prev[0], e[1] - prev[1]));
    prev = e;
  }
  const crossOf = (p) => (p[0] - sh[0]) * (wr[1] - sh[1]) - (p[1] - sh[1]) * (wr[0] - sh[0]);
  assert.ok(Math.sign(crossOf(prev)) !== Math.sign(crossOf(el)), 'the elbow never came over to the pole');
  assert.ok(big < 0.6, `the elbow jumped ${big.toFixed(3)} px in one step of the pole`);
});

test('shrug: an arm raised past the shoulder lifts its collarbone; with the auto-shrug off it stays', () => {
  const C = ctrlOf('grownup');
  C.set('shN', { r: -150 });
  const up = C.channels().shrugN;
  assert.ok(up > 8, `raised, the collarbone shrugged only ${up}`);
  C.set('claN', { auto: 0 });
  assert.ok(Math.abs(C.channels().shrugN) < 1e-9, 'auto-shrug off, it still shrugged');
  C.set('claN', { auto: 1, r: 5 });
  assert.ok(Math.abs(C.channels().shrugN - (up + 5)) < 1e-9, 'its own shrug adds to the auto one');
  C.set('shN', { r: 0 });
  assert.ok(Math.abs(C.channels().shrugN - 5) < 1e-9, 'hanging, only its own shrug');
});

test('fingers: the master curls, spreads and makes a fist; each finger turns on top', () => {
  const C = ctrlOf('maiden');
  C.set('fingersF', { curl: 1 });
  const ch = C.channels();
  for (const n of ['index', 'middle', 'ring', 'pinky']) for (let j = 1; j <= 3; j++) assert.ok(ch[`fF_${n}${j}`] > 55, `fF_${n}${j} curled only ${ch[`fF_${n}${j}`]}`);
  C.set('fingersF', { curl: 0, spread: 1 });
  assert.ok(C.channels().fF_index1 < 0 && C.channels().fF_pinky1 > 0, 'spread fans index and pinky apart');
  C.set('fingersF', { spread: 0, fist: 1 });
  assert.ok(C.channels().fF_middle2 > 100, 'a fist folds every finger');
  C.set('fingersF', { fist: 0 });
  C.set('fF_index2', { r: 30 });
  assert.equal(C.channels().fF_index2, 30);
  // the finger bones drawn over the hand turn with them: the tip of a curled finger comes back toward the palm
  const open = C.places().fingersF.fingers.index;
  C.set('fingersF', { curl: 1 });
  const shut = C.places().fingersF.fingers.index;
  assert.ok(Math.hypot(shut[3][0] - shut[0][0], shut[3][1] - shut[0][1]) < Math.hypot(open[3][0] - open[0][0], open[3][1] - open[0][1]) * 0.8, 'a curled finger reaches less far');
});

test('eyes: ahead at rest, they follow the aim, and in the world they hold a point as the head turns', () => {
  const C = ctrlOf('kid');
  let ch = C.channels();
  for (const k of ['eyeBallX', 'eyeBallY', 'gazeLX', 'gazeLY', 'gazeRX', 'gazeRY']) assert.ok(Math.abs(ch[k]) < 1e-9, `${k} not ahead at rest`);
  C.set('eyes', { x: C.values.eyes.x + 6 });
  ch = C.channels();
  assert.ok(ch.eyeBallX > 0.2 && Math.abs(ch.eyeBallY) < 0.05, 'aimed to the side, the eyes look to the side');
  C.set('eyes', { x: C.values.eyes.x - 6, y: C.values.eyes.y - 6 });
  assert.ok(C.channels().eyeBallY > 0.2, 'aimed up, the eyes look up');
  // each eye on its own
  C.set('eyes', { y: C.values.eyes.y + 6 });
  C.set('eyeN', { x: C.values.eyeN.x - 3 });
  ch = C.channels();
  assert.ok(ch.gazeLX < -0.1 && Math.abs(ch.gazeRX) < 1e-9, 'one eye aimed in, the other still ahead');
  // the aim in the world: the head turns, the eyes turn back to keep the point
  C.set('eyeN', { x: C.values.eyeN.x + 3 });
  C.set('eyes', { x: C.values.eyes.x + 4 });
  C.setSpace('eyes', 'world');
  const before = C.solved().at.eyeN.p;
  C.set('head', { r: 25 });
  assert.ok(near(C.solved().at.eyeN.p, before), 'a world aim moved with the head');
  assert.ok(Math.abs(C.channels().eyeBallX) > 0.05, 'the eyes still look at it');
});

test('spine: the chest box turns the chest exactly and pulls it toward where it is moved', () => {
  const C = ctrlOf('queen');
  const c0 = C.solved().bones.chestC;
  C.set('chest', { r: 12 });
  const s = C.solved();
  assert.ok(angNear(s.bones.chest, (12 * Math.PI) / 180 + C.spaceFrame('chest').r), 'the chest isn\'t at the box\'s turn');
  C.set('chest', { r: 0, x: C.values.chest.x + 6 });
  const c1 = C.solved().bones.chestC;
  assert.ok(c1[0] - c0[0] > 2, `the chest didn't follow the box forward (${(c1[0] - c0[0]).toFixed(2)} px)`);
  assert.ok(Math.abs(C.channels().waist) > 3, 'the waist didn\'t bend to bring it there');
  // the FK circles turn on top: the waist's carries the chest with it
  const chest0 = C.solved().bones.chest;
  C.set('waist', { r: 10 });
  assert.ok(angNear(C.solved().bones.chest, chest0 + (10 * Math.PI) / 180), 'the waist FK should turn the chest with it');
});

test('head: following the world it keeps its turn as the chest leans; following the chest it rides along', () => {
  const C = ctrlOf('maiden');
  C.setSpace('head', 'world');
  const h0 = C.solved().bones.head;
  C.set('chest', { r: 14 });
  assert.ok(angNear(C.solved().bones.head, h0), 'a world-following head turned with the chest');
  C.set('chest', { r: 0 });
  C.setSpace('head', 'chest');
  const h1 = C.solved().bones.head;
  C.set('chest', { r: 14 });
  assert.ok(angNear(C.solved().bones.head, h1 + (14 * Math.PI) / 180, 1e-6), 'a chest-following head didn\'t ride along');
});

test('root: moving the root carries the whole body, the feet with it; the body moves the hips over planted feet', () => {
  const C = ctrlOf('creature');
  const b0 = C.solved().bones;
  C.set('root', { x: 5, y: -2 });
  const b1 = C.solved().bones;
  for (const k of ['hips', 'ribs', 'headO']) assert.ok(near(b1[k], [b0[k][0] + 5, b0[k][1] - 2]), `${k} didn't move with the root`);
  assert.ok(near(b1.legN.ankle, [b0.legN.ankle[0] + 5, b0.legN.ankle[1] - 2]), 'the foot didn\'t move with the root');
  C.set('root', { x: 0, y: 0 });
  C.set('body', { y: C.values.body.y + 2 });
  const b2 = C.solved().bones;
  assert.ok(near(b2.legN.ankle, b0.legN.ankle), 'a planted IK foot moved with the body');
  assert.ok(b2.hips[1] > b0.hips[1] + 1.9, 'the hips didn\'t sink');
});
