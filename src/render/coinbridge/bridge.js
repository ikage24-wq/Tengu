// The bridge Coinbridge stands on: its arches and piers down to the river, the paving and parapet along its back, the two
// great arches over the landing, the bank it starts from, the lamps, the ladders, and the ragged end where it stops.
//   Each arch is one piece, painted from its own stretch of the street (a list of points relative to its west foot at the
// river): the face with a hole in it, the far view showing through.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, lerp, clamp, ribbon } from '../bossart/kit.js';
import { INK, STONE, DUSK, COPPER, PATINA, GOLD, SILVER, BRONZE, WOOD, IRON, hash, rect, soft, smooth, ashlar, wall, course, voussoirs, coin, archface, stack, beam, planksDown, pane, bolt } from './paint.js';

const PIER = 27; // half a pier's width
const UNDER = 110; // how far below the river's line the stone is painted
const CROWN = 46; // the stone left over the top of an arch

const linePts = (prof) => prof.map(([x, y]) => [x, y]);
const yOn = (prof, x) => {
  for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], (x - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1));
  return prof.at(-1)[1];
};
// the arch's own shape, its feet at (x0, x1), springing at `sy`, its top at `ay`, its piers going on down to `down`
const openArch = (x0, x1, sy, ay, down) => {
  const p = new Path2D();
  p.moveTo(x0, down);
  p.lineTo(x0, sy);
  p.ellipse((x0 + x1) / 2, sy, (x1 - x0) / 2, sy - ay, 0, Math.PI, 0);
  p.lineTo(x1, down);
  p.closePath();
  return p;
};

// takes `path` back out of everything painted so far: the far view shows through
const cutOut = (P, path) => P.detail(path, '#000000', { comp: 'destination-out' });

// the paving along the street and the moulding under its edge, over a stretch `prof`
function paving(P, prof, seed, clipTop) {
  const strip = (a, b) => poly([...prof.map(([x, y]) => [x, y + a]), ...prof.slice().reverse().map(([x, y]) => [x, y + b])]);
  const w = prof.at(-1)[0];
  const road = strip(0, 12);
  P.detail(strip(-0.5, 12), lin(0, 0, w, 0, [[0, '#f8e2b4'], [0.5, '#f0d4a0'], [1, '#e8c896']]));
  for (let x = -6, k = 0; x < w; k++) {
    const l = 17 + 15 * hash(seed + k * 1.7);
    const [a, b] = [Math.max(0, x), Math.min(w, x + l)];
    if (b > a) {
      const t = hash(seed + k * 3.3);
      P.detail(poly([[a, yOn(prof, a)], [b, yOn(prof, b)], [b, yOn(prof, b) + 12], [a, yOn(prof, a) + 12]]), mixHex(STONE[1], t > 0.6 ? STONE[0] : t < 0.2 ? '#f0a888' : STONE[2], 0.4 * t + 0.1), { clip: road });
      if (x > 2) P.stroke([[a, yOn(prof, a) + 1], [a, yOn(prof, a) + 12]], rgba(STONE[3], 0.8), 1.3, { clip: road });
      // now and then a coin somebody dropped, trodden in edge-up between the stones
      if (t > 0.9 && b < w - 4) P.add(soft(b - 1, yOn(prof, b) + 1.4, 3, 7, 1.2), GOLD[1], true, { lw: 1, lc: GOLD[4] });
    }
    x += l;
  }
  P.stroke(prof.map(([x, y]) => [x, y + 1.6]), rgba('#ffffff', 0.75), 1.5, { clip: road });
  P.stroke(prof.map(([x, y]) => [x, y + 11]), rgba(STONE[3], 0.55), 1.6, { clip: road });
  // the moulding: a roll, a hollow, a row of little blocks
  P.detail(strip(12, 20), lin(0, 0, 0, 1, [[0, STONE[1]], [1, STONE[1]]]));
  P.stroke(prof.map(([x, y]) => [x, y + 14.4]), STONE[0], 2.4);
  P.stroke(prof.map(([x, y]) => [x, y + 18.4]), STONE[2], 2.6);
  P.detail(strip(20, 23), rgba(STONE[3], 0.9));
  for (let x = 9; x < w - 4; x += 15) {
    const y = yOn(prof, x);
    P.detail(soft(x - 3.6, y + 21, 7.6, 8, 1), STONE[3]);
    P.detail(soft(x - 3.6, y + 20.6, 6, 6.6, 1), mixHex(STONE[1], STONE[2], 0.3));
  }
  P.stroke(prof.map(([x, y]) => [x, y]), INK, 1.8);
  P.stroke(prof.map(([x, y]) => [x, y + 12]), rgba(STONE[4], 0.8), 1.1);
  void clipTop;
}

// One arch: `prof` its stretch of street (x from 0 to its width, y up from the river at 0), `n` which one it is.
export const archOf = (prof) => {
  const w = prof.at(-1)[0];
  const [a, b] = [PIER, w - PIER];
  const ay = Math.max(...[a, w / 2, b].map((x) => yOn(prof, x))) + CROWN;
  const ry = Math.min((b - a) / 2, -ay - 16);
  return { a, b, ay, ry, sy: ay + ry };
};
export const span = (prof, n) => {
  const w = prof.at(-1)[0];
  const top = Math.min(...prof.map(([, y]) => y));
  return piece(`cb:span:${n}:${JSON.stringify(prof)}`, [-30, top - 8, w + 30, UNDER], (P) => {
    const { a, b, ay, ry, sy } = archOf(prof);
    const hole = openArch(a, b, sy, ay, UNDER + 4);
    const face = poly([...linePts(prof), [w, UNDER], [0, UNDER]]);
    // the face
    const g = lin(0, top, 0, 20, [[0, mixHex(STONE[1], STONE[0], 0.2)], [0.45, mixHex(STONE[1], STONE[2], 0.25)], [1, mixHex(STONE[2], DUSK[2], 0.55)]]);
    P.detail(face, g);
    ashlar(P, face, [0, top - 2, w, 60], { seed: n * 3 + 2, h: 17, w: 36, k: 0.8 });
    // water has been at the foot of it for a long time
    P.detail(rect(-2, -34, w + 4, 80), lin(0, -34, 0, 4, [[0, rgba('#5a8a78', 0)], [1, rgba('#3e6e70', 0.62)]]), { clip: face });
    P.detail(rect(-2, top - 4, w + 4, 80), lin(0, top + 12, 0, top + 64, [[0, rgba(STONE[4], 0.3)], [1, rgba(STONE[4], 0)]]), { clip: face });
    cutOut(P, hole);
    // the underside of the arch, in its own shade, seen round its right side
    const soffit = new Path2D(openArch(a - 1, b + 1, sy, ay, UNDER));
    soffit.addPath(openArch(a - 8, b - 19, sy + 3, ay + 7, UNDER + 6));
    P.detail(soffit, lin(0, ay, 0, 0, [[0, DUSK[3]], [0.5, DUSK[2]], [1, DUSK[1]]]), { rule: 'evenodd', clip: hole });
    for (let k = 0; k < 9; k++) {
      // (from the arch's front edge to its back one)
      const t = -0.1 - k * 0.17;
      const front = [(a + b) / 2 + Math.cos(t) * ((b - a) / 2), sy + Math.sin(t) * ry];
      const back = [(a + b - 27) / 2 + Math.cos(t) * ((b - a - 11) / 2), sy + 3 + Math.sin(t) * (ry - 4)];
      P.stroke([front, back], rgba(DUSK[4], 0.5), 1.2, { clip: hole });
    }
    for (let y = sy + 12; y < 30; y += 17) P.stroke([[b - 20, y + 2], [b + 1, y]], rgba(DUSK[4], 0.5), 1.2, { clip: hole });
    P.stroke([[b - 19, sy], [b - 19, UNDER]], rgba(DUSK[4], 0.6), 1.4, { clip: hole });
    voussoirs(P, (a + b) / 2, sy, (b - a) / 2, 17, 15, { ry, seed: n * 5 + 1 });
    for (const [x, s] of [[a, -1], [b, 1]]) for (let y = sy + 1, k = 0; y < 26; y += 15, k++) {
      const l = k % 2 ? 13 : 19;
      P.add(soft(s < 0 ? x - l : x, y, l, 14.4, 1.5), mixHex(STONE[1], STONE[2], 0.3 + 0.4 * hash(n + k) + (s > 0 ? 0.2 : 0)), true, { lw: 1.3, lc: STONE[4] });
    }
    paving(P, prof, n * 7 + 3);
  }, { out: INK });
};
// Between one arch and the next: a flat pier standing a little proud of the wall, with each its own small thing on it. (0, 0)
// the street over it, `h` down to the river.
const HALF = 17;
export const pilaster = (h, k) => piece(`cb:pilaster:${h}:${k}`, [-30, 24, 30, h], (P) => {
  const s = poly([[-HALF, 31], [HALF, 31], [HALF, h - 2], [-HALF, h - 2]]);
  wall(P, s, [-HALF, 31, HALF, h], { seed: k * 3 + 5, h: 17, w: 22, lw: 1.9, side: 0.34, C: [STONE[0], mixHex(STONE[1], STONE[0], 0.2), STONE[2], STONE[3], STONE[4]] });
  P.detail(rect(-HALF, h - 130, HALF * 2, 130), lin(0, h - 130, 0, h - 30, [[0, rgba(DUSK[2], 0)], [1, rgba('#3e6e70', 0.6)]]), { clip: s });
  course(P, -HALF - 4, 28, HALF * 2 + 8, 7);
  const y = 74;
  if (k % 4 === 0) {
    // the town's coin
    coin(P, 0, y, 20, { C: STONE, lw: 1.8, face: archface(STONE) });
  } else if (k % 4 === 1) {
    // ivy come down from the parapet
    for (const [x, l] of [[-12, 82], [2, 124], [13, 60]]) {
      const v = cr([[x, 32], [x + 3 * (hash(x) - 0.5), 32 + l * 0.5], [x + 5 * (hash(x + 9) - 0.5), 32 + l]], false, 6);
      P.stroke(v, '#3a6a58', 1.6);
      for (let j = 0; j < v.length; j++) P.add(ell(v[j][0] + (j % 2 ? 3 : -3), v[j][1], 4 - j / v.length, 2.8, j % 2 ? 0.6 : -0.6), j % 3 ? '#6cae7a' : '#94cc8a', true, { lw: 0.9, lc: '#24504c' });
    }
  } else if (k % 4 === 2) {
    // somebody lives in this one: a light on, a box of flowers
    pane(P, 0, y + 16, 15, 27, { seed: k });
    P.add(soft(-12, y + 18, 24, 7, 1.5), WOOD[1], true, { lw: 1.4, lc: WOOD[4] });
    for (let j = 0; j < 5; j++) P.add(ell(-9 + j * 4.5, y + 16 - 2 * (j % 2), 2.6, 2.6), ['#ff9aa8', '#fff4e0', '#ffd060'][j % 3], true, { lw: 0.9, lc: '#5a3048' });
  } else {
    // an iron mooring ring, and the mark on the stone where a hundred years of ropes went
    P.detail(poly([[-5, y + 12], [6, y + 10], [9, y + 46], [-7, y + 50]]), rgba(STONE[3], 0.3), { clip: s });
    P.items.push({ path: ell(0, y + 8, 8.6, 9.6), line: false, strokeOnly: IRON[4], slw: 5.6 });
    P.items.push({ path: ell(0, y + 8, 8.6, 9.6), line: false, strokeOnly: IRON[1], slw: 2.8 });
    P.add(soft(-5, y - 6, 10, 8, 2), IRON[2], true, { lw: 1.5, lc: IRON[4] });
  }
}, { out: INK });
// the paving over the two great arches, `w` of it: in front of the parapet and whatever stands there
export const deckway = (w) => piece(`cb:deckway:${w}`, [-2, -4, w + 2, 32], (P) => paving(P, [[0, 0], [w, 0]], 77), { out: INK });

// A pier's foot: a stone boat's bow pointed at the current, the water parting round it; (0, 0) at the river
export const pierfoot = () => piece('cb:pierfoot', [-52, -44, 52, UNDER], (P) => {
  const s = poly([[-PIER - 4, -30], [PIER + 4, -30], [PIER + 18, 2], [PIER + 18, UNDER], [-PIER - 18, UNDER], [-PIER - 18, 2]]);
  wall(P, s, [-46, -30, 46, UNDER], { C: [STONE[1], STONE[2], DUSK[1], DUSK[2], STONE[4]], seed: 4, h: 14, w: 26 });
  P.detail(rect(-50, -12, 100, 40), lin(0, -14, 0, 4, [[0, rgba('#3e6e70', 0)], [1, rgba('#2e5e68', 0.7)]]), { clip: s });
  course(P, -PIER - 8, -36, PIER * 2 + 16, 8);
}, { out: INK });

// The two great arches over the landing, seen from in front: (0, 0) the deck's west end at street height, `w` wide, `h` down
// to the landing. Behind the walkers.
export const great = (w, h) => piece(`cb:great:${w}:${h}`, [-12, -4, w + 12, h + 84], (P) => {
  const prof = [[0, 0], [w, 0]];
  const mid = 33; // half the middle pier
  const holes = [[4, w / 2 - mid], [w / 2 + mid, w - 4]];
  const ay = 62;
  const face = rect(-2, 0, w + 4, h + 78);
  const H = holes.map(([a, b]) => openArch(a, b, ay + 128, ay, h + 90));
  P.detail(face, lin(0, 0, 0, h, [[0, mixHex(STONE[1], STONE[0], 0.2)], [0.5, mixHex(STONE[1], STONE[2], 0.4)], [1, mixHex(STONE[2], DUSK[1], 0.6)]]));
  ashlar(P, face, [-2, 0, w + 2, h + 76], { seed: 41, h: 17, w: 36, k: 0.8 });
  P.detail(rect(-2, 12, w + 4, 60), lin(0, 14, 0, 66, [[0, rgba(STONE[4], 0.3)], [1, rgba(STONE[4], 0)]]), { clip: face });
  H.forEach((q) => cutOut(P, q));
  // the far mouth of each vault, lower and further in, and the shade between
  H.forEach((q, i) => {
    const [a, b] = holes[i];
    const vault = new Path2D(q);
    vault.addPath(openArch(a + 25, b - 25, ay + 150, ay + 34, h + 96));
    P.detail(vault, lin(0, ay, 0, h, [[0, DUSK[3]], [0.35, DUSK[2]], [1, mixHex(DUSK[1], DUSK[2], 0.4)]]), { rule: 'evenodd', clip: q });
    // the vault's courses running back into it
    for (let k = 0; k <= 22; k++) {
      const t = Math.PI + (Math.PI * k) / 22;
      const [cx, r] = [(a + b) / 2, (b - a) / 2];
      const [p0, p1] = [[cx + Math.cos(t) * r, ay + 128 + Math.sin(t) * 128], [cx + Math.cos(t) * (r - 25), ay + 150 + Math.sin(t) * 116]];
      P.stroke([p0, p1], rgba(DUSK[4], 0.42), 1.2, { clip: q });
    }
    for (const u of [0.36, 0.7]) {
      const [cx, r] = [(a + b) / 2, (b - a) / 2 - 25 * u];
      const l = [];
      for (let k = 0; k <= 24; k++) l.push([cx + Math.cos(Math.PI + (Math.PI * k) / 24) * r, ay + 128 + 22 * u + Math.sin(Math.PI + (Math.PI * k) / 24) * (128 - 12 * u)]);
      P.stroke([[l[0][0], h + 60], ...l, [l.at(-1)[0], h + 60]], rgba(DUSK[4], 0.4), 1.2, { clip: q });
    }
    for (let y = ay + 150; y < h + 50; y += 18) for (const [x, s] of [[a, 1], [b, -1]]) P.stroke([[x, y], [x + s * 25, y + 8]], rgba(DUSK[4], 0.4), 1.2, { clip: q });
    const lip = openArch(a + 25, b - 25, ay + 150, ay + 34, h + 96);
    P.items.push({ path: lip, line: false, strokeOnly: rgba('#ffe2a8', 0.65), slw: 2.6, clip: q });
    P.items.push({ path: lip, line: false, strokeOnly: rgba(INK, 0.7), slw: 1.2, clip: q });
  });
  holes.forEach(([a, b], i) => voussoirs(P, (a + b) / 2, ay + 128, (b - a) / 2, 20, 17, { ry: 128, seed: 9 + i }));
  // the middle pier: the first coin anybody paid toward the bridge, big as a cartwheel, let into the stone
  coin(P, w / 2, 100, 27, { lw: 2, face: archface() });
  for (let y = ay + 130, k = 0; y < h + 62; y += 16, k++) for (const s of [-1, 1]) {
    const l = k % 2 ? 14 : 20;
    P.add(soft(s < 0 ? w / 2 - mid : w / 2 + mid - l, y, l, 15.4, 1.5), mixHex(STONE[1], STONE[2], 0.3 + 0.4 * hash(k + s) + (s > 0 ? 0.25 : 0)), true, { lw: 1.3, lc: STONE[4] });
  }
  void prof;
}, { out: INK });

// The boards of the landing, `w` of them, on posts in the river: (0, 0) the floor's west end
export const landing = (w, n) => piece(`cb:landing:${w}:${n}`, [-3, -4, w + 3, 92], (P) => {
  for (let x = 24; x < w; x += 62) {
    const b = beam(P, [[x, 8], [x, 92]], 10, WOOD, { seed: x });
    P.detail(rect(x - 6, 34, 12, 60), lin(0, 34, 0, 64, [[0, rgba('#2e5e68', 0)], [1, rgba('#2e5e68', 0.7)]]), { clip: b });
  }
  beam(P, [[0, 14], [w, 14]], 7, WOOD, { seed: 4 });
  for (let x = 0, k = 0; x < w; k++) {
    const l = Math.min(w - x, 24 + 10 * hash(n + k * 1.3));
    const b = P.add(soft(x + 0.4, 0, l - 0.8, 9.6, 1), lin(0, 0, 0, 10, [[0, mixHex(WOOD[1], WOOD[0], 0.6)], [0.35, mixHex(WOOD[1], WOOD[2], 0.3 * hash(k + n))], [1, WOOD[2]]]), true, { lw: 1.5, lc: WOOD[4] });
    P.stroke([[x + 2, 1.6], [x + l - 3, 1.6]], rgba('#fff0d0', 0.6), 1.1, { clip: b });
    for (const q of [4, l - 4]) P.detail(ell(x + q, 5, 0.9, 0.9), WOOD[4]);
    x += l;
  }
}, { out: INK });

// The parapet along the back of the street, `w` wide, its line dropping `dy` over that: coins cut right through the stone
// the post a parapet ends on, a worn gold ball on its cap
const SNUG = 30;
export const railpost = () => piece('cb:railpost', [-12, -62, 12, SNUG], (P) => {
  wall(P, rect(-8, -40, 16, 40 + SNUG), [-8, -40, 8, SNUG], { seed: 12, h: 13, w: 17, lw: 1.8 });
  P.add(soft(-10, -45, 20, 7, 2), STONE[1], true, { lw: 1.8, lc: STONE[4] });
  P.add(ell(0, -51, 5.6, 5.6), lin(-5, -56, 5, -46, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.7, lc: GOLD[4] });
}, { out: INK });
export const parapet = (w, dy) => piece(`cb:parapet:${w}:${dy}`, [-3, Math.min(-32, dy - 32), w + 3, Math.max(0, dy) + 30], (P) => {
  const y = (x) => (dy * x) / w;
  const b = poly([[0, -24], [w, dy - 24], [w, dy + 28], [0, 28]]);
  const holes = [];
  const n = Math.max(1, Math.round((w - 20) / 25));
  for (let k = 0; k < n; k++) {
    const x = 10 + ((w - 20) * (k + 0.5)) / n;
    holes.push([x, y(x) - 13]);
  }
  const s = new Path2D(b);
  holes.forEach(([x, q]) => s.addPath(ell(x, q, 7.4, 7.4)));
  P.add(s, lin(0, -26, 0, 4, [[0, STONE[1]], [1, STONE[2]]]), true, { rule: 'evenodd', lw: 1.6, lc: STONE[4] });
  for (const [x, q] of holes) {
    const ring = new Path2D(ell(x, q, 9.6, 9.6));
    ring.addPath(ell(x, q, 7.2, 7.2));
    P.detail(ring, STONE[0], { rule: 'evenodd', clip: b });
    P.items.push({ path: ell(x, q, 8.4, 8.4), line: false, strokeOnly: rgba(STONE[3], 0.5), slw: 0.9 });
    // the arch of the town's coin left standing in each hole
    P.stroke(cr([[x - 6.6, q + 3.6], [x - 5, q - 1], [x, q - 3.6], [x + 5, q - 1], [x + 6.6, q + 3.6]], false, 4), STONE[2], 2.6);
    P.stroke(cr([[x - 6.6, q + 3.2], [x - 5, q - 1.6], [x, q - 4.2], [x + 5, q - 1.6]], false, 4), STONE[0], 1);
  }
  const cap = poly([[0, -31], [w, dy - 31], [w, dy - 23.5], [0, -23.5]]);
  P.add(cap, lin(0, -31, 0, -23, [[0, STONE[0]], [1, mixHex(STONE[1], STONE[2], 0.4)]]), true, { lw: 1.7, lc: STONE[4] });
  P.stroke([[0, -29.4], [w, dy - 29.4]], rgba('#ffffff', 0.7), 1.1, { clip: cap });
}, { out: INK });

// The bank the bridge sets off from: a stone river wall with a grassy top, the road over it. `prof` as in `span`.
export const bankside = (prof) => {
  const w = prof.at(-1)[0];
  const top = Math.min(...prof.map(([, y]) => y));
  return piece(`cb:bank:${JSON.stringify(prof)}`, [-4, top - 14, w + 34, UNDER], (P) => {
    const s = poly([...linePts(prof), [w + 4, -60], [w + 26, UNDER], [-2, UNDER], [-2, prof[0][1]]]);
    P.add(s, lin(0, top, 0, 30, [[0, STONE[2]], [0.5, mixHex(STONE[2], DUSK[1], 0.5)], [1, DUSK[2]]]), false);
    // big rough stones, not cut at all, laid by whoever was here first
    for (let y = top + 22, r = 0; y < UNDER; y += 23, r++) for (let x = -20 + (r % 2) * 17, k = 0; x < w + 26; k++) {
      const l = 32 + 20 * hash(r * 5 + k * 1.9);
      const q = 3 * hash(r + k * 3);
      const b = smooth([[x + 3, y + 2 + q], [x + l * 0.5, y], [x + l - 3, y + 2], [x + l - 1, y + 11], [x + l - 4, y + 21], [x + l * 0.5, y + 22], [x + 4, y + 20], [x + 1, y + 11]], 4);
      const t = hash(r * 2.3 + k);
      const dark = clamp((y - top) / (UNDER - top), 0, 1);
      P.add(b, lin(0, y, 0, y + 22, [[0, mixHex(mixHex(STONE[1], STONE[2], t), DUSK[2], dark * 0.7)], [1, mixHex(mixHex(STONE[2], DUSK[1], t), DUSK[3], dark * 0.6)]]), true, { lw: 1.4, lc: rgba(STONE[4], 0.75), clip: s, lineClip: s });
      P.stroke(cr([[x + 6, y + 5 + q], [x + l * 0.45, y + 3]], false, 3), rgba(STONE[0], 0.5), 1.5, { clip: s });
      x += l + 1;
    }
    P.detail(rect(-2, -20, w + 40, 60), lin(0, -20, 0, 6, [[0, rgba('#3e6e70', 0)], [1, rgba('#2e5e68', 0.7)]]), { clip: s });
    // turf hanging over its edge, the road on top
    const road = poly([...prof.map(([x, y]) => [x, y]), ...prof.slice().reverse().map(([x, y]) => [x, y + 10])]);
    const turf = []; // round tufts, no two the same size
    for (let x = w, k = 0; x > -8; k++) {
      const tw = 15 + 13 * hash(k * 3.7);
      const th = 6 + 6 * hash(k * 5.1);
      for (let j = 0; j < 8; j++) turf.push([x - tw * (j / 8), yOn(prof, Math.max(0, x - tw * (j / 8))) + 13 + th * Math.sqrt(1 - ((j - 4) / 4) ** 2)]);
      x -= tw;
    }
    P.add(poly([...prof, ...turf]), lin(0, top, 0, top + 30, [[0, '#a8d488'], [1, '#5c9c6c']]), true, { lw: 1.8, lc: '#234a48' });
    for (let x = 4; x < w; x += 13) P.stroke([[x, yOn(prof, x) + 13], [x + 2, yOn(prof, x) + 19]], rgba('#e4f4a8', 0.8), 1.5);
    P.detail(road, '#f0d8a4');
    for (let x = 0, k = 0; x < w; k++) {
      const l = 14 + 12 * hash(k * 2.1 + 5);
      const e = Math.min(w, x + l);
      const t = hash(k * 3.7);
      P.detail(poly([[x + 0.6, yOn(prof, x)], [e - 0.6, yOn(prof, e)], [e - 1.4, yOn(prof, e) + 9], [x + 1.4, yOn(prof, x) + 9]]), mixHex(STONE[1], t > 0.5 ? STONE[0] : STONE[2], 0.5 * t), { clip: road });
      if (x > 0) P.stroke([[x, yOn(prof, x)], [x, yOn(prof, x) + 9]], rgba(STONE[3], 0.7), 1.2, { clip: road });
      x += l;
    }
    P.stroke(prof.map(([x, y]) => [x, y + 1.6]), rgba('#ffffff', 0.7), 1.4, { clip: road });
    P.stroke(linePts(prof), INK, 1.8);
  }, { out: INK });
};

// Where the road stops: the last of the stones left toothed for the next arch, the half of it they'd begun. (0, 0) the
// street at the edge, `h` down to the river.
export const ragged = (h) => piece(`cb:ragged:${h}`, [-8, -20, 74, h + UNDER], (P) => {
  // courses sticking out by turns, where the next stones were to lock in
  for (let y = 13, k = 0; y < h + 60; y += 17, k++) {
    const l = (k % 2 ? 24 : 10) + 5 * hash(k) + (y < 120 ? Math.max(0, 30 - Math.abs(y - 70) * 0.4) * 0.8 : 0);
    const t = clamp(y / h, 0, 1);
    P.add(soft(-6, y, l + 6, 16.4, 1.6), lin(-6, 0, l, 0, [[0, mixHex(STONE[1], DUSK[1], t * 0.6)], [1, mixHex(STONE[2], DUSK[2], t * 0.6)]]), true, { lw: 1.7, lc: STONE[4] });
    P.stroke([[-5, y + 1.6], [l - 2, y + 1.6]], rgba(STONE[0], 0.7 * (1 - t * 0.6)), 1.2);
  }
  // the paving runs on a hand's breadth further than is wise
  P.add(poly([[-4, 0], [20, 0], [25, 5], [21, 12], [-4, 12]]), lin(0, 0, 0, 12, [[0, STONE[0]], [1, STONE[1]]]), true, { lw: 1.7, lc: STONE[4] });
  P.stroke([[8, 1], [9.5, 11]], rgba(STONE[3], 0.8), 1.2);
  // a tuft of grass nobody has told that this is a building site
  for (const [x, y, a] of [[20, 1, 0.5], [24, 4, 0.9], [17, 0, 0.1], [27, 61, 0.7], [30, 62, 1]]) P.stroke(cr([[x, y], [x + Math.sin(a) * 5, y - 7], [x + Math.sin(a) * 11, y - 11]], false, 4), '#6cae7a', 2);
}, { out: INK });

// A lamp on a column of old coins worn too smooth to spend
export const LAMP = -88;
export const coinlamp = () => piece('cb:lamp', [-14, -112, 14, 30], (P) => {
  stack(P, 0, 30, 18, 8, { h: 4.4, seed: 3, mix: [GOLD, BRONZE] });
  course(P, -10, -8, 20, 6);
  stack(P, 0, -8, 12.4, 15, { h: 4.2, seed: 8, mix: [GOLD, GOLD, BRONZE, SILVER] });
  P.stroke([[0, -70], [0, -78]], IRON[4], 4);
  const g = P.add(poly([[-7, -97], [7, -97], [5.2, -79], [-5.2, -79]]), lin(0, -97, 0, -79, [[0, '#ffdc90'], [0.6, '#fff4c8'], [1, '#ffcf70']]), true, { lw: 1.7, lc: IRON[4] });
  P.stroke([[0, -97], [0, -79]], rgba(IRON[4], 0.7), 1, { clip: g });
  P.add(soft(-6.4, -80, 12.8, 3.4, 1), IRON[2], true, { lw: 1.2, lc: IRON[4] });
  P.add(poly([[-9, -96], [0, -105], [9, -96]]), lin(-9, 0, 9, 0, [[0, PATINA[0]], [0.5, PATINA[1]], [1, PATINA[2]]]), true, { lw: 1.5, lc: PATINA[4] });
  P.add(ell(0, -106.6, 2.2, 2.2), GOLD[1], true, { lw: 1.1, lc: GOLD[4] });
}, { out: INK });

// a ladder `h` long, its top at 0: wood, or iron rungs let into the stone
export const ladder = (h, kind = 'ladder') => piece(`cb:${kind}:${h}`, [-16, -12, 16, h + 3], (P) => {
  const C = kind === 'ladder:iron' ? IRON : WOOD;
  if (kind === 'ladder:iron') {
    for (let y = 9; y < h; y += 13) {
      P.stroke(cr([[-9, y], [-8, y + 3], [8, y + 3], [9, y]], false, 3), C[4], 5);
      P.stroke(cr([[-9, y], [-8, y + 3], [8, y + 3], [9, y]], false, 3), C[1], 2.8);
      P.stroke([[-7, y + 2.2], [6, y + 2.2]], rgba(C[0], 0.9), 1);
    }
    for (const s of [-1, 1]) {
      P.stroke([[s * 10, -8], [s * 10, h]], C[4], 4.6);
      P.stroke([[s * 10, -8], [s * 10, h]], C[2], 2.6);
      P.stroke([[s * 10 - 0.8, -7], [s * 10 - 0.8, h]], rgba(C[0], 0.8), 0.9);
    }
  } else {
    for (const s of [-1, 1]) beam(P, [[s * 9.6, -9], [s * 10, h + 2]], 5, C, { seed: s });
    for (let y = 9, k = 0; y < h - 3; y += 13, k++) beam(P, [[-12, y + hash(k)], [12, y + hash(k + 3)]], 4.6, C, { lw: 1.4, seed: k, grain: false });
  }
}, { out: INK });

// Under the end of the bridge: a flat barge heaped with striped mattresses, tied up where people land. (0, 0) the middle of
// the top one, `w` across.
const TICK = [['#fff6e4', '#f0a0a0'], ['#f6fff6', '#8cc8c0'], ['#fffbe0', '#e8c060']];
export const mattress = (w) => piece(`cb:mattress:${w}`, [-w / 2 - 14, -16, w / 2 + 14, 70], (P) => {
  const hull = smooth([[-w / 2 - 10, 30], [w / 2 + 10, 30], [w / 2 + 4, 54], [w / 2 - 8, 62], [-w / 2 + 8, 62], [-w / 2 - 4, 54]], 4);
  P.add(hull, lin(0, 28, 0, 62, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 2.2, lc: WOOD[4] });
  for (const y of [39, 49]) P.stroke([[-w / 2 - 8, y], [w / 2 + 8, y]], rgba(WOOD[4], 0.6), 1.4, { clip: hull });
  P.stroke([[-w / 2 - 8, 32], [w / 2 + 8, 32]], rgba(WOOD[0], 0.8), 2, { clip: hull });
  const one = (x, y, l, h, [A, B], s) => {
    const m = P.add(smooth([[x - l / 2, y + 2], [x - l / 2 + 8, y - 0.5], [x, y + 0.6], [x + l / 2 - 8, y - 0.5], [x + l / 2, y + 2], [x + l / 2 + 2, y + h / 2], [x + l / 2, y + h - 2], [x, y + h], [x - l / 2, y + h - 2], [x - l / 2 - 2, y + h / 2]], 4), A, true, { lw: 1.9, lc: '#5a3048' });
    for (let k = 0; k < l / 9; k++) P.detail(rect(x - l / 2 + 3 + k * 9, y - 2, 4, h + 4), rgba(B, 0.85), { clip: m });
    P.detail(rect(x - l / 2 - 4, y + h * 0.6, l + 8, h), rgba('#7a4868', 0.28), { clip: m });
    P.stroke([[x - l / 2 + 5, y + 2.4], [x + l / 2 - 5, y + 2.4]], rgba('#ffffff', 0.85), 2, { clip: m });
    for (let k = 1; k < l / 26; k++) P.detail(ell(x - l / 2 + k * 26, y + h * 0.5, 1.6, 1.6), '#7a4868', { clip: m });
    void s;
  };
  const l = w / 2 - 4;
  one(-l / 2 + 2, 17, l + 6, 15, TICK[1], 1);
  one(l / 2 - 1, 17, l - 2, 15, TICK[2], 2);
  one(0, 0, w - 8, 18, TICK[0], 3);
}, { out: INK });
void [TAU, rad, ribbon, COPPER, SILVER, planksDown, bolt];
