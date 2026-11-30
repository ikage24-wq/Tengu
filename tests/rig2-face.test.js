// Rig 2's face rig (docs/rigging.md section 7, 2026-11-30): every control in range, every expression and
// mouth shape made of real controls, blinks and darts the same every time (seeded) and never jumping,
// talking keys from the words, lids following the gaze, a blink shutting the eyes; every ARKit shape covered;
// the big cartoon set kept off the hero; the eye-shut swap, mouth-style swaps and marks never blending or
// jumping; expressions easing into each other with a light bounce.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FACE, FACE_DEFAULTS, FACE_RANGE, FACE_PUSH, EXPRESSIONS, BIG_EXPRESSIONS, VISEMES, ARKIT, MOUTH_STYLES, MARKS, visemeTrack, visemesAt, blinkAt, dartAt, faceAt, eyeShut, SHUT_AT, pinch, swapAt, PINCH, markAt, markSize, markLife, moodAt } from '../src/render/rig2/face.js';

const IDS = new Set(FACE.map(([id]) => id));

test('every expression and mouth shape is made of real face controls', () => {
  for (const [name, ex] of Object.entries({ ...EXPRESSIONS, ...BIG_EXPRESSIONS, ...VISEMES })) for (const id of Object.keys(ex)) assert.ok(IDS.has(id), `${name}: ${id}`);
  assert.ok(FACE.length >= 60, 'the full control set');
  assert.ok(Object.keys(EXPRESSIONS).length >= 25, 'the everyday expressions');
});

test("every one of ARKit's 52 shapes has its control, and the cartoon extras are there", () => {
  assert.equal(Object.keys(ARKIT).length, 52);
  for (const [k, id] of Object.entries(ARKIT)) assert.ok(IDS.has(id), `${k} -> ${id}`);
  for (const id of ['cornerInL', 'cornerInR', 'stretchL', 'stretchR', 'eyeScaleL', 'eyeScaleR', 'eyePop', 'mouthStyle', ...MARKS]) assert.ok(IDS.has(id), id);
  assert.equal(MOUTH_STYLES.length, 9);
  const [, lo, , hi] = FACE.find(([id]) => id === 'mouthStyle');
  assert.equal(hi - lo + 1, MOUTH_STYLES.length);
});

test('blinks and darts are seeded, smooth, and blinks come every few seconds', () => {
  let blinks = 0;
  let was = 0;
  let last = blinkAt(5, 0);
  let lastD = dartAt(5, 0);
  for (let t = 0; t < 120; t += 1 / 240) {
    const b = blinkAt(5, t);
    assert.ok(b >= 0 && b <= 1);
    assert.ok(Math.abs(b - last) < 0.12, `blink never jumps (t ${t.toFixed(3)})`);
    if (b > 0.95 && was <= 0.95) blinks++;
    was = b;
    last = b;
    const d = dartAt(5, t);
    assert.ok(Math.hypot(d[0] - lastD[0], d[1] - lastD[1]) < 0.06, `a dart moves over frames, not in one jump (t ${t.toFixed(3)})`);
    lastD = d;
  }
  assert.ok(blinks >= 20 && blinks <= 50, `${blinks} blinks in two minutes`);
  assert.equal(blinkAt(9, 33.3), blinkAt(9, 33.3));
  // (two faces don't blink together: their first blinks come at different moments)
  const first = (seed) => {
    let tt = 0;
    while (blinkAt(seed, tt) < 0.5) tt += 0.001;
    return Math.round(tt * 1000);
  };
  assert.notEqual(first(1), first(2));
});

test('scared faces blink more, sleepy ones slower, and a cue can add a blink', () => {
  const count = (o) => {
    let n = 0;
    let was = 0;
    for (let t = 0; t < 120; t += 1 / 120) {
      const b = blinkAt(5, t, o);
      if (b > 0.95 && was <= 0.95) n++;
      was = b;
    }
    return n;
  };
  assert.ok(count({ scared: 1 }) > count({}) * 1.4, 'more blinks when scared');
  const shutFor = (o) => {
    let n = 0;
    for (let t = 0; t < 120; t += 1 / 120) if (blinkAt(5, t, o) > 0.5) n++;
    return n / count(o);
  };
  assert.ok(shutFor({ sleepy: 1 }) > shutFor({}) * 2, 'slower blinks when sleepy');
  assert.ok(blinkAt(5, 10.09, { extra: [10] }) > 0.9, 'a keyed blink');
  // (a scared face's extra blinks ease in with how scared it is, never popping)
  for (let s = 0; s <= 1; s += 0.05) assert.ok(Math.abs(blinkAt(5, 7.3, { scared: s }) - blinkAt(5, 7.3, { scared: s + 0.01 })) < 0.2);
});

test('talking turns words into mouth shapes', () => {
  const tr = visemeTrack('Moo, hello!');
  assert.equal(tr[0].v, 'MBP');
  assert.ok(tr.some((k) => k.v === 'O'));
  assert.equal(tr.at(-1).v, 'rest');
  const mid = visemesAt(tr, tr[1].t + 0.06);
  assert.ok((mid.mouthOpenY ?? 0) > 0.3, 'the O opens the mouth');
  for (const ch of 'abcdefghijklmnopqrstuvwxyz') assert.ok(visemeTrack(ch)[0].v in VISEMES, ch);
  assert.ok(visemeTrack('shh').some((k) => k.v === 'SH'), 'sh is a funnel');
  assert.ok(visemeTrack('the').some((k) => k.v === 'L'), 'th shows the tongue');
  assert.ok(visemeTrack('five').some((k) => k.v === 'FV'));
  assert.ok(visemeTrack('wow').some((k) => k.v === 'WQ'));
});

test('talking blends through the mouth shapes, never jumping between two in a frame', () => {
  const tr = visemeTrack('Hi! Who wants a big, juicy peach? Me, me! Shh, the fox is asleep.');
  for (const fps of [60, 30]) {
    let last = visemesAt(tr, 0);
    for (let t = 0; t < tr.at(-1).t + 0.3; t += 1 / fps) {
      const m = visemesAt(tr, t);
      for (const id of new Set([...Object.keys(m), ...Object.keys(last)])) assert.ok(Math.abs((m[id] ?? 0) - (last[id] ?? 0)) <= (fps === 60 ? 0.3 : 0.55), `${id} at ${fps} fps, t ${t.toFixed(3)}`);
      last = m;
    }
  }
  const end = visemesAt(tr, tr.at(-1).t + 0.3);
  assert.ok((end.mouthOpenY ?? 0) < 0.01, 'the mouth closes after the words');
});

test('the face stays in range, the lids follow the gaze, and a blink shuts the eyes', () => {
  for (const mood of Object.keys(EXPRESSIONS)) {
    const c = faceAt({ seed: 3, t: 1.234, mood });
    for (const [id, min, , max] of FACE) {
      const lo = id.startsWith('eyeOpen') ? -0.5 : min;
      const hi = id.startsWith('eyeOpen') || id === 'mouthOpenY' ? 1.5 : max;
      assert.ok(c[id] >= lo - 1e-9 && c[id] <= hi + 1e-9, `${mood}: ${id} ${c[id]}`);
    }
  }
  const up = faceAt({ seed: 3, t: 0.5, gaze: [0, 0.8], alive: false });
  const down = faceAt({ seed: 3, t: 0.5, gaze: [0, -0.8], alive: false });
  assert.ok(down.eyeOpenL < up.eyeOpenL, 'looking down lowers the lids');
  // (find a moment mid-blink)
  let t = 0;
  while (blinkAt(3, t) < 0.99) t += 0.002;
  assert.ok(faceAt({ seed: 3, t }).eyeOpenL < 0.02, 'shut mid-blink');
  assert.equal(FACE_DEFAULTS.eyeOpenL, 1);
  const cv = faceAt({ alive: false, converge: 0.7 });
  assert.ok(cv.eyeLookInL > 0.6 && cv.eyeLookInR > 0.6, 'a close target turns both eyes in');
});

test('the big cartoon set is for monsters and bosses only, never the hero', () => {
  for (const [name] of Object.entries(BIG_EXPRESSIONS)) {
    assert.ok(!(name in EXPRESSIONS), `${name} is only in the big set`);
    // (on a monster it may go past the normal ranges, never past the pushed ones)
    const m = faceAt({ seed: 2, t: 0.5, mood: name, alive: false });
    for (const [id, [lo, hi]] of Object.entries(FACE_PUSH)) assert.ok(m[id] >= lo - 1e-9 && m[id] <= hi + 1e-9, `${name}: ${id} ${m[id]}`);
    // (on the hero it's dropped altogether: she keeps her own face)
    const h = faceAt({ seed: 2, t: 0.5, mood: name, alive: false, hero: true });
    const calm = faceAt({ seed: 2, t: 0.5, mood: 'calm', alive: false, hero: true });
    for (const [id] of FACE) assert.equal(h[id], calm[id], `${name} on the hero: ${id}`);
  }
  const pushed = Object.keys(BIG_EXPRESSIONS).filter((name) => {
    const m = faceAt({ mood: name, alive: false });
    return Object.entries(FACE_RANGE).some(([id, [lo, hi]]) => m[id] < lo - 1e-9 || m[id] > hi + 1e-9);
  });
  assert.ok(pushed.length >= 4, `pushed past the normal ranges: ${pushed}`);
  // (no squash, stretch or pop on the hero even when a move's keys ask, nothing pushed)
  const h = faceAt({ over: { eyeScaleL: 1, eyeScaleR: -1, eyePop: 1, browLY: 1.6, jawDrop: 1.5 }, hero: true, alive: false, cartoon: 1 });
  assert.equal(h.eyeScaleL, 0);
  assert.equal(h.eyeScaleR, 0);
  assert.equal(h.eyePop, 0);
  assert.ok(h.browLY <= 1 && h.jawDrop <= 1);
  // (a monster's own keys may push when asked)
  assert.ok(faceAt({ over: { browLY: 1.6 }, alive: false, cartoon: 1 }).browLY > 1.5);
});

test("an eye shuts the game's way: lids down to a sliver, then the shut line growing from flat, never both", () => {
  let last = eyeShut(1);
  let swaps = 0;
  for (let o = 1; o >= -0.5; o -= 0.002) {
    const s = eyeShut(o);
    if (s.drawn === 'open') assert.ok(s.lid <= 1 - SHUT_AT + 1e-9 && s.grow === 0);
    if (s.drawn !== last.drawn) {
      swaps++;
      assert.ok(s.grow < 0.05, 'the shut line starts flat');
      assert.ok(last.lid > 0.85, 'the lids had nearly met');
    } else assert.ok(s.grow >= last.grow - 1e-9 && s.squeeze >= last.squeeze - 1e-9);
    last = s;
  }
  assert.equal(swaps, 1);
  assert.equal(eyeShut(0).grow, 1);
  assert.equal(eyeShut(-0.5).squeeze, 1);
  // (any two drawings swap at their smallest: one or the other, never both)
  for (let v = 0; v <= 1.0001; v += 0.01) {
    const p = pinch(v);
    assert.ok(!(p.a > 0 && p.b > 0), `pinch ${v}`);
  }
});

test('mouth styles swap through a pinch, never two at once or a jump in size', () => {
  const keys = [{ t: 0.5, v: 1 }, { t: 1.5, v: 2 }, { t: 2.5, v: 0 }];
  let last = swapAt(keys, 0);
  let swaps = 0;
  let peak = 0;
  for (let t = 0; t < 3.5; t += 1 / 240) {
    const s = swapAt(keys, t);
    assert.ok(Math.abs(s.k - last.k) < 0.1, `its size never jumps (t ${t.toFixed(3)})`);
    if (s.v !== last.v) {
      swaps++;
      assert.ok(s.k <= PINCH + 0.06 && last.k <= PINCH + 0.06, 'swapped at the pinch');
    }
    peak = Math.max(peak, s.k);
    last = s;
  }
  assert.equal(swaps, 3);
  assert.ok(peak > 1.02 && peak < 1.1, `a light bounce (${peak})`);
  // (an expression easing in swaps its mouth style once, at the pinch)
  let prev = faceAt({ mood: { calm: 1 }, alive: false });
  let n = 0;
  for (let w = 0; w <= 1.0001; w += 0.01) {
    const f = faceAt({ mood: { calm: 1 - w, furious: w }, alive: false });
    if (f.mouthStyle !== prev.mouthStyle) {
      n++;
      assert.ok(f.styleK < 0.25 && prev.styleK < 0.25, `swapped at the pinch (w ${w.toFixed(2)})`);
    }
    assert.ok(Math.abs(f.styleK - prev.styleK) < 0.12, 'its size eases');
    prev = f;
  }
  assert.equal(n, 1);
  assert.equal(prev.mouthStyle, 2);
  assert.equal(faceAt({ over: { mouthStyle: 3 }, alive: false }).mouthStyle, 3);
});

test('marks pop in with a light bounce, hold, and ease away; their life is seeded and smooth', () => {
  let last = 0;
  let peak = 0;
  for (let t = 0; t < 3; t += 1 / 240) {
    const s = markSize(markAt(t, 0.5, 2));
    assert.ok(Math.abs(s - last) < 0.07, `no jump (t ${t.toFixed(3)})`);
    peak = Math.max(peak, s);
    last = s;
  }
  assert.ok(peak > 1.02 && peak < 1.15, `a light bounce (${peak})`);
  assert.equal(markAt(0.2, 0.5, 2), 0);
  assert.equal(markAt(1.5, 0.5, 2), 1);
  assert.equal(markAt(2.6, 0.5, 2), 0);
  let L = markLife(0, 3);
  for (let t = 0; t < 10; t += 1 / 240) {
    const n = markLife(t, 3);
    assert.ok(Math.abs(n.anger - L.anger) < 0.02 && Math.abs(n.swirl - L.swirl) < 0.05 && Math.abs(n.tears - L.tears) < 0.02);
    L = n;
  }
  assert.deepEqual(markLife(4.2, 9), markLife(4.2, 9));
  assert.notDeepEqual(markLife(4.2, 9), markLife(4.2, 10));
});

test('expressions ease into each other with a light bounce, never jumping', () => {
  const keys = [{ t: 0, mood: 'calm' }, { t: 1, mood: 'happy' }, { t: 1.15, mood: 'angry' }, { t: 2.5, mood: { sad: 0.5, scared: 0.5 } }];
  let last = faceAt({ mood: moodAt(keys, 0), alive: false });
  let peak = 0;
  for (let t = 0; t < 4; t += 1 / 120) {
    const mix = moodAt(keys, t);
    const f = faceAt({ mood: mix, alive: false });
    for (const [id] of FACE) if (id !== 'mouthStyle') assert.ok(Math.abs(f[id] - last[id]) < 0.15, `${id} at ${t.toFixed(3)}`);
    if (t > 1.15 && t < 2.5) peak = Math.max(peak, mix.angry ?? 0);
    last = f;
  }
  assert.ok(peak > 1.005 && peak < 1.08, `a light bounce (${peak})`);
  const end = moodAt(keys, 4);
  assert.ok(Math.abs(end.sad - 0.5) < 1e-6 && Math.abs(end.scared - 0.5) < 1e-6);
});
