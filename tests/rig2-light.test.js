// Rig 2's lighting maths (docs/rigging.md section 19, 2026-11-30): shading bands that turn shadows cool and lights
// warm without ever going grey, black or out of range; inks never near black; light falloff; flicker that's
// seeded and smooth (never Math.random or the real clock); the hour's colour grade at every hour, the weathers,
// windows and lamps on the clock; and characters that always stay readable.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ramp, toLch, toLab, lchHex, hexRgb, mix, hueTurn, shadeTurn, warmTurn, falloff, flicker, pulse, noise, hash, FLICKER,
  gradeAt, exposure, graded, softLight, windowLit, lampLit, atmos, charLightAt, READ_FLOOR, FLOOR, HUES, KEY, lightIn,
} from '../src/render/rig2/light.js';

const HEX = /^#[0-9a-f]{6}$/;
const dE = (p, q) => {
  const a = toLab(p);
  const b = toLab(q);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};
// Bases to shade: the game's kinds of colour (skins, the bases' lilac, hair, cloth, fur, metal), the extremes
// (white, grey, near black, pure hues), and a sweep round the wheel at several lightnesses and chromas.
const NAMED = ['#e2dcee', '#f6d3bf', '#ffe0c8', '#c98d6a', '#7a4a32', '#ffffff', '#808080', '#141018', '#2a2848', '#e8453c', '#6fbf4a', '#3f6fd8', '#ffd84a', '#8a5a3c', '#ffb6d0', '#c9a3ff', '#5fd3c8', '#f7f7d0', '#ff8a3c', '#d9d9e8'];
const SWEEP = [];
for (let h = 0; h < 360; h += 20) for (const L of [0.35, 0.55, 0.72, 0.86, 0.94]) for (const C of [0.03, 0.08, 0.14]) SWEEP.push(lchHex([L, C, h]));
const BASES = [...NAMED, ...SWEEP];
// (how far a hue sits from a target along the wheel, the short way)
const far = (h, tgt) => Math.abs(hueTurn(h, tgt));

test('colours survive the trip into OKLCh and back', () => {
  for (const c of NAMED) {
    const back = hexRgb(lchHex(toLch(c)));
    hexRgb(c).forEach((v, i) => assert.ok(Math.abs(v - back[i]) <= 1, `${c} -> ${lchHex(toLch(c))}`));
  }
});

test('a colour asked for out of gamut keeps its lightness and hue, losing only chroma', () => {
  for (let h = 0; h < 360; h += 15) {
    for (const L of [0.15, 0.4, 0.7, 0.95]) {
      const out = lchHex([L, 0.4, h]);
      assert.match(out, HEX);
      const [L2, C2, h2] = toLch(out);
      assert.ok(Math.abs(L2 - L) < 0.012, `lightness kept ${L} -> ${L2}`);
      // (very dark colours land on few whole sRGB steps, so their hue rounds a little more)
      if (C2 > 0.03) assert.ok(far(h2, h) < (L >= 0.3 ? 3 : 8), `hue kept ${h} -> ${h2}`);
    }
  }
});

test('shading bands: every colour real, in order of value, shadows never grey or black', () => {
  for (const b of BASES) {
    for (const skin of [0, 1]) {
      const r = ramp(b, { skin });
      for (const [k, v] of Object.entries(r)) assert.match(v, HEX, `${b} ${k}`);
      const [L] = toLch(b);
      const Ls = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, toLch(v)[0]]));
      for (const k of ['deep', 'shade', 'term']) {
        const [Lk, Ck] = toLch(r[k]);
        assert.ok(Ck >= 0.03, `${b} ${k} goes grey: ${r[k]} chroma ${Ck.toFixed(3)}`);
        // (a pale terminator is held in by what sRGB can show at its lightness: still clearly tinted)
        if (Lk >= 0.3) assert.ok(Ck >= (k === 'term' ? 0.035 : 0.045), `${b} ${k} too grey: ${r[k]} chroma ${Ck.toFixed(3)}`);
        assert.ok(Lk >= FLOOR.minL - 0.005, `${b} ${k} goes black: ${r[k]}`);
      }
      if (L > 0.2 && L < 0.97) {
        const e = 0.004;
        assert.ok(Ls.deep < Ls.shade + e && Ls.shade < Ls.term + e && Ls.term < L + e, `${b} darks in order`);
        assert.ok(L <= Ls.light + e && Ls.light <= Ls.high + e, `${b} lights in order`);
        assert.ok(L - Ls.shade > 0.05, `${b} shade a clear step`);
      }
    }
  }
});

test('shadows turn cool toward violet, lights warm toward gold, always opposite ways', () => {
  for (const b of BASES) {
    const [, C, h] = toLch(b);
    const r = ramp(b);
    const hs = toLch(r.shade)[2];
    const hd = toLch(r.deep)[2];
    if (C < 0.02) {
      // (a grey takes the cool hue for its shade outright)
      assert.ok(far(hs, HUES.shade) < 12, `${b} grey shade ${r.shade} not cool`);
      continue;
    }
    assert.ok(far(hs, HUES.shade) <= far(h, HUES.shade) + 1.5, `${b} shade ${r.shade} not toward violet`);
    assert.ok(far(hd, HUES.shade) <= far(hs, HUES.shade) + 1.5, `${b} deep ${r.deep} not cooler than its shade`);
    const toCool = hueTurn(h, shadeTurn(h, 22));
    const toWarm = hueTurn(h, warmTurn(h, 10));
    assert.ok(toCool * toWarm <= 0, `${b} shade and light turn the same way`);
    // (the light's hue moves toward the warm hue along its own arc, unless chroma had to go)
    const r2 = toLch(r.light);
    if (r2[1] > 0.03) assert.ok(far(r2[2], HUES.warm) <= far(h, HUES.warm) + 2, `${b} light ${r.light} not warm`);
  }
  // Named cases the eye knows: yellow shades to orange, never olive; blue lights toward cyan; skin shades rosy.
  assert.ok(hueTurn(toLch('#ffd84a')[2], toLch(ramp('#ffd84a').shade)[2]) < 0, 'yellow shades toward orange');
  assert.ok(hueTurn(toLch('#3f6fd8')[2], toLch(ramp('#3f6fd8').light)[2]) < 0, 'blue lights toward cyan');
  assert.ok(hueTurn(toLch('#f6d3bf')[2], toLch(ramp('#f6d3bf').shade)[2]) < 0, 'skin shades toward rose');
});

test('the terminator is warmer and richer than its neighbours, most on skin', () => {
  for (const b of BASES) {
    const [, C] = toLch(b);
    if (C < 0.02) continue;
    const plain = ramp(b, { skin: 0 });
    const skin = ramp(b, { skin: 1 });
    const [, Ct] = toLch(plain.term);
    const [, Cs, hs] = toLch(skin.term);
    // (dark oranges and browns are held in by sRGB at the terminator's lightness: as rich as it allows)
    const [Lt, , ht] = toLch(plain.term);
    const capT = toLch(lchHex([Lt, 0.5, ht]))[1];
    assert.ok(Ct >= Math.min(C * 0.97, capT) - 0.006 || Ct >= 0.1, `${b} terminator ${plain.term} not richer than its base`);
    // (skin tones richer outright; other hues as rich as sRGB allows at the warmer hue)
    // (as rich as the plain one, or as rich as sRGB can show at its lightness and warmer hue)
    const cap = toLch(lchHex([toLch(skin.term)[0], 0.5, hs]))[1];
    assert.ok(Cs >= Math.min(Ct, cap) - 0.006, `${b} skin terminator not richer`);
    assert.ok(far(hs, HUES.term) <= far(toLch(plain.term)[2], HUES.term) + 1, `${b} skin terminator not warmer`);
  }
});

test('inks: each part its own deeper colour with a touch of plum, never near black; lighter lit, deeper shaded', () => {
  for (const b of BASES) {
    const r = ramp(b);
    const L = (c) => toLch(c)[0];
    for (const k of ['ink', 'inkLit', 'inkShade']) {
      assert.ok(L(r[k]) >= FLOOR.inkL - 0.025, `${b} ${k} ${r[k]} near black`);
      assert.ok(toLch(r[k])[1] >= 0.04, `${b} ${k} ${r[k]} grey`);
    }
    assert.ok(L(r.inkShade) < L(r.ink) && L(r.ink) < L(r.inkLit), `${b} ink order`);
    if (toLch(b)[1] > 0.02) assert.ok(far(toLch(r.ink)[2], HUES.ink) <= far(toLch(b)[2], HUES.ink) + 1, `${b} ink not toward plum`);
  }
});

test('a light falls off softly: full at the source, none at its reach, never rising', () => {
  for (const R of [40, 120, 300]) {
    assert.equal(falloff(0, R), 1);
    assert.equal(falloff(R, R), 0);
    assert.equal(falloff(R * 1.5, R), 0);
    let last = 1;
    let half = null;
    for (let d = 0; d <= R; d += R / 400) {
      const f = falloff(d, R);
      assert.ok(f >= 0 && f <= 1, `in range at ${d}`);
      assert.ok(f <= last + 1e-12, `never rises at ${d}`);
      if (half === null && f < 0.5) half = d / R;
      last = f;
    }
    assert.ok(falloff(R * 0.97, R) < 0.01, 'reaches nothing smoothly, no rim');
    assert.ok(half > 0.2 && half < 0.5, `a soft core, half strength at ${half}`);
    // (a smaller core gives a tighter, inverse-square-like pool)
    assert.ok(falloff(R * 0.3, R, R * 0.1) < falloff(R * 0.3, R, R * 0.3));
  }
});

test('flicker is seeded, smooth and in range, never Math.random or the real clock', () => {
  const rnd = Math.random;
  const now = Date.now;
  const perf = globalThis.performance?.now;
  Math.random = () => {
    throw new Error('Math.random used');
  };
  Date.now = () => {
    throw new Error('Date.now used');
  };
  if (perf) globalThis.performance.now = Date.now;
  try {
    for (const kind of Object.keys(FLICKER)) {
      const depth = FLICKER[kind].depth;
      for (const seed of [1, 7, 42]) {
        let last = flicker(kind, seed, 0);
        let lo = 1;
        let hi = 0;
        let jump = 0;
        for (let i = 1; i <= 144 * 20; i++) {
          const t = i / 144;
          const v = flicker(kind, seed, t);
          assert.equal(v, flicker(kind, seed, t), 'the same time gives the same value');
          assert.ok(v <= 1 + 1e-12 && v >= 1 - depth - 1e-12, `${kind} in range: ${v}`);
          jump = Math.max(jump, Math.abs(v - last));
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
          last = v;
        }
        // (no strobing: at 144 fps a torch moves at most a few hundredths a frame; lamps and magic barely)
        const most = { torch: 0.03, fire: 0.03, candle: 0.012, lamp: 0.004, window: 0.003, magic: 0.004, steady: 0 }[kind];
        assert.ok(jump <= most, `${kind} jumps ${jump.toFixed(4)} a frame`);
        if (depth) assert.ok(hi - lo >= depth * 0.3, `${kind} really flickers: ${(hi - lo).toFixed(3)}`);
      }
    }
    // (two lights of a kind never flicker in step)
    let diff = 0;
    for (let i = 0; i < 600; i++) diff += Math.abs(flicker('torch', 1, i / 60) - flicker('torch', 2, i / 60));
    assert.ok(diff / 600 > 0.02, 'different seeds, different flicker');
    for (let i = 0; i < 200; i++) {
      const v = noise(5, i * 0.137);
      assert.ok(v >= 0 && v <= 1);
      const k = hash(3, i);
      assert.ok(k >= 0 && k < 1);
    }
  } finally {
    Math.random = rnd;
    Date.now = now;
    if (perf) globalThis.performance.now = perf;
  }
});

test('magic glows breathe slowly, each at its own pace', () => {
  for (const seed of [2, 9, 31]) {
    // (a slow pulse: its peaks at least 3 s apart)
    const peaks = [];
    let a = pulse(seed, 0);
    let b = pulse(seed, 1 / 60);
    for (let i = 2; i < 60 * 30; i++) {
      const c = pulse(seed, i / 60);
      if (b > a && b >= c) peaks.push(i / 60);
      a = b;
      b = c;
    }
    for (let i = 1; i < peaks.length; i++) assert.ok(peaks[i] - peaks[i - 1] > 2.5, `peaks ${peaks[i - 1]} and ${peaks[i]} too close`);
    assert.ok(peaks.length >= 5, 'it does breathe');
  }
  assert.notEqual(pulse(1, 2), pulse(2, 2));
});

const HOURS = Array.from({ length: 24 * 16 + 1 }, (_, i) => i / 16);
test('the hour grade: real colours at every hour, smooth from one step to the next, night darker than day', () => {
  let last = null;
  for (const h of HOURS) {
    const g = gradeAt(h);
    for (const k of ['amb', 'tint', 'key', 'rim', 'shadow', 'fog', 'lift', ...g.sky.map((_, i) => i)]) {
      const v = typeof k === 'number' ? g.sky[k] : g[k];
      assert.match(v, HEX, `${h} ${k}`);
    }
    const e = exposure(g);
    assert.ok(e >= 0.22 && e <= 0.55, `${h}: exposure ${e}`);
    for (const k of ['keyAmt', 'rimAmt', 'lamps', 'windows', 'stars', 'haze', 'tintAmt']) assert.ok(g[k] >= 0 && g[k] <= 1, `${h} ${k} ${g[k]}`);
    if (last) {
      assert.ok(Math.abs(e - exposure(last)) < 0.025, `${h}: no jump in brightness`);
      assert.ok(dE(g.amb, last.amb) < 0.035, `${h}: no jump in colour`);
    }
    last = g;
  }
  assert.equal(gradeAt(24), gradeAt(0), 'the day comes round');
  assert.equal(gradeAt(12.01), gradeAt(12), 'stepped in sixteenths (cached)');
  const day = exposure(gradeAt(12));
  for (const h of [0, 2, 21, 23]) assert.ok(exposure(gradeAt(h)) < day - 0.15, `${h} darker than noon`);
  // (night is cool: blue-violet; dawn, golden hour and sunset warm: more red-yellow than noon)
  const [, , nh] = toLch(graded(gradeAt(1), '#808080'));
  assert.ok(nh > 250 && nh < 300, `night is blue: hue ${nh}`);
  // (judged on what the grade does to the art: a mid-grey graded)
  const warmth = (g) => toLab(graded(g, '#808080'))[1] + toLab(graded(g, '#808080'))[2];
  for (const h of [5.4, 16.9, 18]) assert.ok(warmth(gradeAt(h)) > warmth(gradeAt(12)) + 0.03, `${h} warmer than noon`);
  // (and in the warm hours the brightness part stays near neutral, so complementary colours never meet in the
  // multiply and go to mud; dusk and night are meant to be cool)
  for (const h of [5.4, 6.6, 15.4, 16.9, 18]) assert.ok(toLch(gradeAt(h).amb)[1] < 0.06, `${h} ambient near neutral`);
  // (big things' shadows run long when the sun is low)
  assert.ok(gradeAt(16.9).len > gradeAt(12).len * 2);
  // (the key light keeps to the upper left at every hour: one light, one style)
  assert.ok(KEY.dir[0] < 0 && KEY.dir[1] < 0);
});

test('lamps and windows on the clock: windows light up one by one at dusk, lamps come on together', () => {
  const firsts = [];
  for (let seed = 0; seed < 60; seed++) {
    assert.equal(windowLit(12, seed), 0, 'no window lit at noon');
    assert.equal(windowLit(15.5, seed), 0);
    let first = null;
    for (let h = 16; h <= 20.5; h += 1 / 64) {
      if (first === null && windowLit(h, seed) > 0.5) first = h;
    }
    assert.ok(first !== null, `window ${seed} lights up`);
    firsts.push(first);
  }
  assert.ok(Math.min(...firsts) >= 17.6 && Math.max(...firsts) <= 19.25, 'all at dusk');
  assert.ok(Math.max(...firsts) - Math.min(...firsts) > 0.8, 'each at its own moment');
  const litAt = (h) => Array.from({ length: 100 }, (_, s) => windowLit(h, s)).filter((v) => v > 0.5).length;
  assert.ok(litAt(21) >= 95, 'evening: nearly every window lit');
  assert.ok(litAt(2.5) >= 50 && litAt(2.5) <= 85, 'late night: some have gone to bed');
  assert.equal(litAt(9), 0, 'morning: all off');
  for (let s = 0; s < 20; s++) {
    assert.equal(lampLit(12, s), 0);
    assert.equal(lampLit(23, s), 1);
    assert.equal(lampLit(3, s), 1);
  }
  assert.ok(gradeAt(12).lamps === 0 && gradeAt(0).lamps === 1);
});

test('weather: rain darker and cooler, snow brighter and cooler', () => {
  for (const h of HOURS) {
    const clear = gradeAt(h);
    const rain = gradeAt(h, { weather: 'rain' });
    const snow = gradeAt(h, { weather: 'snow' });
    assert.ok(exposure(rain) < exposure(clear), `${h}: rain darker`);
    assert.ok(exposure(snow) > exposure(rain) + 0.03, `${h}: snow brighter than rain`);
    assert.ok(rain.haze >= clear.haze, `${h}: rain hazier`);
    for (const g of [rain, snow]) for (const k of ['amb', 'fog', 'rim', 'lift']) assert.match(g[k], HEX);
    if (h >= 7 && h <= 17) {
      assert.ok(exposure(snow) >= exposure(clear), `${h}: snow at least as bright`);
      const b = (g) => toLab(graded(g, '#9a9a9a'))[2];
      assert.ok(b(rain) < b(clear), `${h}: rain cooler`);
      assert.ok(b(snow) < b(clear), `${h}: snow cooler`);
      assert.ok(rain.keyAmt < clear.keyAmt, `${h}: the sun hidden in rain`);
    }
  }
});

test('characters always read: their ambient never below the floor, a rim at night, coloured shadows', () => {
  for (const weather of ['clear', 'rain', 'snow', 'cloud']) {
    for (const h of HOURS.filter((_, i) => i % 4 === 0)) {
      const g = gradeAt(h, { weather });
      const e = charLightAt(g, [], 0, 0, 50, h * 300);
      assert.ok(toLch(e.amb)[0] >= READ_FLOOR - 0.006, `${weather} ${h}: ambient ${e.amb} too dark`);
      for (const k of ['shade', 'deep', 'term', 'rim', 'bounce', 'amb']) assert.match(e[k], HEX);
      const [sL, sC, sh] = toLch(e.shade);
      assert.ok(sC >= 0.05 && sL >= 0.6, `${weather} ${h}: shade tint ${e.shade} grey or dark`);
      assert.ok(far(sh, HUES.shade) < 30, `${weather} ${h}: shade tint not cool`);
      const [cL, cC] = toLch(e.contact.col);
      assert.ok(cL >= 0.15 && cC >= 0.05, `${weather} ${h}: contact shadow ${e.contact.col} black or grey`);
    }
  }
  assert.ok(charLightAt(gradeAt(0)).rimAmt > charLightAt(gradeAt(12)).rimAmt + 0.3, 'a stronger rim at night');
});

test('a lamp lights the side facing it, by distance, steadily for the same moment', () => {
  const g = gradeAt(22);
  const lamp = { x: 100, y: -60, r: 160, col: '#ffcf8a', amt: 1, kind: 'lamp', seed: 4 };
  let last = Infinity;
  for (let x = 100; x >= -100; x -= 10) {
    const e = charLightAt(g, [lamp], x, 0, 50, 3.25);
    const amt = e.locals[0]?.amt ?? 0;
    assert.ok(amt <= last + 1e-9, `farther is never brighter (${x})`);
    last = amt;
    if (e.locals[0]) {
      const [dx, dy] = e.locals[0].dir;
      assert.ok(Math.abs(Math.hypot(dx, dy) - 1) < 1e-9, 'a unit direction');
      if (x < 100) assert.ok(dx > 0, 'points at the lamp');
    }
    assert.deepEqual(e, charLightAt(g, [lamp], x, 0, 50, 3.25), 'the same moment, the same light');
  }
  assert.equal(charLightAt(g, [lamp], -400, 0, 50, 0).locals.length, 0, 'out of reach');
  const many = Array.from({ length: 6 }, (_, i) => ({ ...lamp, x: i * 15, seed: i }));
  assert.ok(charLightAt(g, many, 0, 0, 50, 0).locals.length <= 2, 'the two strongest kept');
  const off = charLightAt(g, [{ ...lamp, on: 0 }], 90, 0, 50, 0);
  assert.equal(off.locals.length, 0, 'a lamp switched off gives nothing');
});

test('the key light seen from a bone, turned or mirrored', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
  const [x0, y0] = lightIn([1, 0, 0, 1, 0, 0]);
  near(x0, KEY.dir[0] / Math.hypot(...KEY.dir));
  near(y0, KEY.dir[1] / Math.hypot(...KEY.dir));
  // (a bone turned a quarter clockwise on screen sees the light a quarter the other way)
  const [x1, y1] = lightIn([0, 1, -1, 0, 0, 0]);
  near(x1, y0);
  near(y1, -x0);
  const [x2, y2] = lightIn([-1, 0, 0, 1, 0, 0]);
  near(x2, -x0);
  near(y2, y0);
  // (scale doesn't matter, only the way)
  const [x3, y3] = lightIn([3, 0, 0, 3, 7, 9]);
  near(x3, x0);
  near(y3, y0);
});

test('far layers fade toward the haze, more with depth', () => {
  const g = gradeAt(10);
  const c = '#5f9c55';
  assert.equal(atmos(c, 0, g), mix(c, g.fog, 0));
  let last = dE(c, g.fog);
  for (let d = 0.1; d <= 1; d += 0.1) {
    const v = atmos(c, d, g);
    assert.match(v, HEX);
    const e = dE(v, g.fog);
    assert.ok(e <= last + 1e-9, `closer to the haze at depth ${d}`);
    last = e;
  }
});

test('the soft-light blend keeps a colour in range and leaves it alone at grey', () => {
  for (let cb = 0; cb <= 1.0001; cb += 0.05) {
    for (let cs = 0; cs <= 1.0001; cs += 0.05) {
      const v = softLight(cb, cs);
      assert.ok(v >= -1e-9 && v <= 1 + 1e-9, `${cb} ${cs}`);
    }
    assert.ok(Math.abs(softLight(cb, 0.5) - cb) < 1e-12, 'grey leaves it as it is');
  }
  // (graded at full day is the art as drawn)
  for (const c of ['#e2dcee', '#9fd07e', '#ea8478']) assert.equal(graded(gradeAt(12), c), c);
});
