// The face kit (src/render/bossart/face.js) keeps the face rules: a shut-eyed face never fades in over an open one
// (lids close first, then one swap, the shut eye growing from a flat line), blinks come and go, a closing lid comes
// down onto the shut eye's curve (never a U with horns), and brows slant the way their names say.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { faceSwitch, blinker, closeLids, eyeGeom, browLine, EYE_FAMILIES } from '../src/render/bossart/face.js';

const T = { idle: {}, angry: {}, blink: { closed: 'down' }, happy: { closed: 'happy' }, hurt: { closed: 'hurt' } };
const play = (wants, blinks = []) => {
  const st = {};
  return wants.map((w, i) => faceSwitch(st, w, 1 / 60, T, { blink: blinks[i] ?? 0 }));
};

test('going to a shut-eyed face: lids close on the open face first, then one swap, growing from a line', () => {
  const R = play([...Array(5).fill('idle'), ...Array(30).fill('happy'), ...Array(30).fill('angry')]);
  let lastLid = 0;
  let swapped = false;
  for (const [i, r] of R.entries()) {
    if (!r.shut) {
      assert.ok(r.lid >= 0 && r.lid <= 0.93, `frame ${i}: lids ${r.lid}`);
      if (!swapped) lastLid = r.lid;
    } else if (!swapped) {
      swapped = true;
      assert.ok(lastLid > 0.85, `frame ${i}: swapped to the shut face with the lids only ${lastLid.toFixed(2)} down`);
      assert.ok(r.grow <= 0.45, `frame ${i}: the shut eye appeared at ${r.grow.toFixed(2)} of its curve, not from a line`);
    }
  }
  assert.ok(swapped, 'never reached the shut face');
  // (and back: flattens to a line before the open face comes back, its lids nearly shut)
  const back = R.findIndex((r, i) => i > 35 && !r.shut);
  assert.ok(R[back - 1].grow <= 0.45, `the shut eye was at ${R[back - 1].grow.toFixed(2)} of its curve when the open face came back`);
  assert.ok(R[back].lid > 0.8, `the open face came back with its lids only ${R[back].lid.toFixed(2)} down`);
  assert.equal(R.at(-1).name, 'angry');
  assert.equal(R.at(-1).lid, 0);
});

test('a blink: lids, then the blink face from a line, then open again; one drawing every frame', () => {
  const st = {};
  const seen = [];
  for (let i = -60; i < 900; i++) {
    const a = { now: i / 60 };
    const r = faceSwitch(st, 'idle', 1 / 60, T, { blink: blinker(st, a) });
    assert.ok(typeof r.name === 'string' && (r.shut ? r.lid === 0 : r.grow === 1), `frame ${i}: one drawing, wholly`);
    seen.push(r);
  }
  const shut = seen.filter((r) => r.shut);
  assert.ok(shut.length > 0, 'no blink in 15 s');
  assert.ok(shut.every((r) => r.name === 'blink'), 'a blink swapped in another face than its own blink face');
  assert.ok(shut.length < 40, `its eyes were shut ${shut.length} frames in 15 s: blinks too long`);
});

test("a closing lid comes down onto the shut eye's curve, and at the end the eye is shut", () => {
  for (const fam of EYE_FAMILIES) {
    const g0 = eyeGeom(fam, 0, 0, 10, 10, 1, {});
    const g1 = eyeGeom(fam, 0, 0, 10, 10, 1, { close: 1 });
    // (shut: top and bottom meet along their length)
    for (let i = 1; i < 4; i++) {
      const p = g1.top[i];
      const nearest = Math.min(...g1.bot.map((q) => Math.abs(q[0] - p[0]) < 2.6 ? Math.abs(q[1] - p[1]) : Infinity));
      assert.ok(nearest < 1.2, `${fam}: shut, its lids are ${nearest.toFixed(2)} apart`);
    }
    // (no horns: shut, every top lid point is at or below the higher corner's height minus a hair)
    const hi = Math.min(g1.top[0][1], g1.top[4][1]);
    for (const p of g1.top.slice(1, -1)) assert.ok(p[1] >= hi - 0.05, `${fam}: a shut lid rose above its corners`);
    assert.ok(g0.top[2][1] < g1.top[2][1], `${fam}: closing didn't bring the lid down`);
  }
  // (a lid that's eased half way sits between)
  const top = [[0, 0], [3, -4], [6, -5], [9, -4], [12, 0]];
  const bot = [[12, 0], [9, 4], [6, 5], [3, 4], [0, 0]];
  const h = closeLids(top, bot, 0.5, 10);
  assert.ok(h.top[2][1] > -5 && h.top[2][1] < 2, 'half closed is half way');
});

test('brows: slant + is cross (inner end down), - worried (inner end up), whichever side', () => {
  for (const o of [1, -1]) {
    const cross = browLine(0, 0, 10, o, 1);
    const worried = browLine(0, 0, 10, o, -1);
    assert.ok(cross[0][1] > cross.at(-1)[1], `o ${o}: a cross brow's inner end isn't down`);
    assert.ok(worried[0][1] < worried.at(-1)[1], `o ${o}: a worried brow's inner end isn't up`);
  }
});
