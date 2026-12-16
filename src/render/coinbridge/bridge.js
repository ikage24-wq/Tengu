// The bridge Coinbridge stands on: its arches and piers down to the river, the paving and parapet along its back, the two
// great arches over the landing, the bank it starts from, the lamps, the ladders, and the ragged end where it stops.
//   Each arch is one piece, painted from its own stretch of the street (a list of points relative to its west foot at the
// river): the face with a hole in it, the far view showing through.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, lerp, clamp, ribbon } from '../bossart/kit.js';
import { fringe, crown } from '../farkit.js';
import { SOFT, STONE, DUSK, COPPER, PATINA, GOLD, SILVER, BRONZE, WOOD, IRON, hash, tuft, blooms, brackets, rect, soft, smooth, ashlar, wall, course, voussoirs, coin, archface, stack, beam, planksDown, pane, bolt } from './paint.js';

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
const cutOut = (P, path) => P.detail(path, '#402e3a', { comp: 'destination-out' });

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
      if (t > 0.9 && b < w - 4) P.add(soft(b - 1, yOn(prof, b) + 1.4, 3, 7, 1.2), GOLD[1], true, { lw: 1 });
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
  // (and what carries it: a rounded bracket every couple of steps)
  const n = Math.max(1, Math.round(w / 34));
  for (let k = 0; k < n; k++) {
    const x = (w * (k + 0.5)) / n;
    const y = yOn(prof, x) + 20;
    P.detail(ell(x + 1.4, y + 2.6, 9, 8.6), rgba(STONE[3], 0.4), { blur: 1 });
    brackets(P, x - 9, x + 9, y, { w: 8.4, line: false });
  }
  P.stroke(prof.map(([x, y]) => [x, y]), STONE[4], 1.5);
  P.stroke(prof.map(([x, y]) => [x, y + 12]), rgba(STONE[3], 0.8), 1.3);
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
    P.detail(rect(-2, -34, w + 4, 80), lin(0, -34, 0, 4, [[0, rgba('#8aa0c4', 0)], [1, rgba('#6484b8', 0.62)]]), { clip: face });
    P.detail(rect(-2, top - 4, w + 4, 80), lin(0, top + 12, 0, top + 64, [[0, rgba(STONE[4], 0.3)], [1, rgba(STONE[4], 0)]]), { clip: face });
    cutOut(P, hole);
    // the underside of the arch, in its own shade, seen round its right side
    const soffit = new Path2D(openArch(a - 1, b + 1, sy, ay, UNDER));
    soffit.addPath(openArch(a - 8, b - 19, sy + 3, ay + 7, UNDER + 6));
    P.detail(soffit, lin(0, ay, 0, 0, [[0, DUSK[3]], [0.5, DUSK[2]], [1, DUSK[1]]]), { rule: 'evenodd', clip: hole });
    for (let k = 0; k < 6; k++) {
      // (broad rounds of stone going back into it, catching a little light off the water)
      const on = (t) => [[(a + b) / 2 + Math.cos(t) * ((b - a) / 2), sy + Math.sin(t) * ry], [(a + b - 27) / 2 + Math.cos(t) * ((b - a - 11) / 2), sy + 3 + Math.sin(t) * (ry - 4)]];
      const [p, q] = [on(-0.06 - k * 0.27), on(-0.2 - k * 0.27)];
      P.detail(poly([p[0], p[1], q[1], q[0]]), rgba(DUSK[0], 0.2), { clip: hole, blur: 1.2 });
    }
    P.detail(rect(b - 22, sy + 4, 24, 16), rgba(DUSK[0], 0.2), { clip: hole, blur: 1.2 });
    voussoirs(P, (a + b) / 2, sy, (b - a) / 2, 17, 15, { ry, seed: n * 5 + 1 });
    for (const [x, s] of [[a, -1], [b, 1]]) for (let y = sy + 1, k = 0; y < 26; y += 15, k++) {
      const l = k % 2 ? 13 : 19;
      P.add(soft(s < 0 ? x - l : x, y, l, 14.4, 1.5), mixHex(STONE[1], STONE[2], 0.3 + 0.4 * hash(n + k) + (s > 0 ? 0.2 : 0)), true, { lw: 1.3 });
    }
    paving(P, prof, n * 7 + 3);
  }, SOFT);
};
// Between one arch and the next: a flat pier standing a little proud of the wall, with each its own small thing on it. (0, 0)
// the street over it, `h` down to the river.
const HALF = 17;
export const pilaster = (h, k) => piece(`cb:pilaster:${h}:${k}`, [-30, 24, 30, h], (P) => {
  const s = poly([[-HALF, 31], [HALF, 31], [HALF, h - 2], [-HALF, h - 2]]);
  wall(P, s, [-HALF, 31, HALF, h], { seed: k * 3 + 5, h: 17, w: 22, lw: 1.9, side: 0.34, C: [STONE[0], mixHex(STONE[1], STONE[0], 0.2), STONE[2], STONE[3], STONE[4]] });
  P.detail(rect(-HALF, h - 130, HALF * 2, 130), lin(0, h - 130, 0, h - 30, [[0, rgba(DUSK[2], 0)], [1, rgba('#6484b8', 0.6)]]), { clip: s });
  course(P, -HALF - 4, 28, HALF * 2 + 8, 7);
  const y = 74;
  if (k % 4 === 0) {
    // the town's coin
    coin(P, 0, y, 20, { C: STONE, lw: 1.8, face: archface(STONE) });
  } else if (k % 4 === 1) {
    // ivy come down from the parapet
    for (const [x, l, n] of [[-9, 74, 9], [9, 52, 7], [1, 112, 13]]) for (let j = n; j >= 0; j--) {
      const u = j / n;
      crown(P, x + 4 * Math.sin(j * 1.3 + x), 32 + l * u, 6.4 * (1 - 0.6 * u), 4, 5, 4.6 * (1 - 0.45 * u), ['#d0f0a0', '#84c890', '#4c9c8c'], j + x, { line: true, gloss: 0.34 });
    }
  } else if (k % 4 === 2) {
    // somebody lives in this one: a light on, a box of flowers
    pane(P, 0, y + 16, 15, 27, { seed: k });
    blooms(P, 0, y + 19, 25, ['#ff9aa8', '#ffffff', '#ffd468'], k);
  } else {
    // an iron mooring ring, and the mark on the stone where a hundred years of ropes went
    P.detail(poly([[-5, y + 12], [6, y + 10], [9, y + 46], [-7, y + 50]]), rgba(STONE[3], 0.3), { clip: s });
    P.items.push({ path: ell(0, y + 8, 8.6, 9.6), line: false, strokeOnly: IRON[4], slw: 5.6 });
    P.items.push({ path: ell(0, y + 8, 8.6, 9.6), line: false, strokeOnly: IRON[1], slw: 2.8 });
    P.add(soft(-5, y - 6, 10, 8, 2), IRON[2], true, { lw: 1.5 });
  }
}, SOFT);
// the paving over the two great arches, `w` of it: in front of the parapet and whatever stands there
export const deckway = (w) => piece(`cb:deckway:${w}`, [-2, -4, w + 2, 32], (P) => paving(P, [[0, 0], [w, 0]], 77), SOFT);

// A pier's foot: a stone boat's bow pointed at the current, the water parting round it; (0, 0) at the river
export const pierfoot = () => piece('cb:pierfoot', [-52, -44, 52, UNDER], (P) => {
  const s = poly([[-PIER - 4, -30], [PIER + 4, -30], [PIER + 18, 2], [PIER + 18, UNDER], [-PIER - 18, UNDER], [-PIER - 18, 2]]);
  wall(P, s, [-46, -30, 46, UNDER], { C: [STONE[1], STONE[2], DUSK[1], DUSK[2], STONE[4]], seed: 4, h: 14, w: 26 });
  P.detail(rect(-50, -12, 100, 40), lin(0, -14, 0, 4, [[0, rgba('#6484b8', 0)], [1, rgba('#5478b0', 0.7)]]), { clip: s });
  course(P, -PIER - 8, -36, PIER * 2 + 16, 8);
}, SOFT);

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
    // the vault's rounds of stone running back into it, soft and broad
    const [cx, r] = [(a + b) / 2, (b - a) / 2];
    for (let k = 0; k < 9; k++) {
      const on = (t) => [[cx + Math.cos(t) * r, ay + 128 + Math.sin(t) * 128], [cx + Math.cos(t) * (r - 25), ay + 150 + Math.sin(t) * 116]];
      const [p, v] = [on(Math.PI + (Math.PI * (k + 0.1)) / 9), on(Math.PI + (Math.PI * (k + 0.56)) / 9)];
      P.detail(poly([p[0], p[1], v[1], v[0]]), rgba(DUSK[0], k > 5 ? 0.24 : 0.14), { clip: q, blur: 1.6 });
    }
    for (let y = ay + 156; y < h + 50; y += 38) for (const [x, s] of [[a, 1], [b, -1]]) P.detail(poly([[x, y], [x + s * 25, y + 8], [x + s * 25, y + 25], [x, y + 17]]), rgba(DUSK[0], s < 0 ? 0.24 : 0.12), { clip: q, blur: 1.6 });
    const lip = openArch(a + 25, b - 25, ay + 150, ay + 34, h + 96);
    P.items.push({ path: lip, line: false, strokeOnly: rgba('#ffe2a8', 0.65), slw: 2.6, clip: q });
    P.items.push({ path: lip, line: false, strokeOnly: rgba(DUSK[4], 0.5), slw: 1.2, clip: q });
  });
  holes.forEach(([a, b], i) => voussoirs(P, (a + b) / 2, ay + 128, (b - a) / 2, 20, 17, { ry: 128, seed: 9 + i }));
  // the middle pier: the first coin anybody paid toward the bridge, big as a cartwheel, let into the stone
  coin(P, w / 2, 100, 27, { lw: 2, face: archface() });
  for (let y = ay + 130, k = 0; y < h + 62; y += 16, k++) for (const s of [-1, 1]) {
    const l = k % 2 ? 14 : 20;
    P.add(soft(s < 0 ? w / 2 - mid : w / 2 + mid - l, y, l, 15.4, 1.5), mixHex(STONE[1], STONE[2], 0.3 + 0.4 * hash(k + s) + (s > 0 ? 0.25 : 0)), true, { lw: 1.3 });
  }
  void prof;
}, SOFT);

// The boards of the landing, `w` of them, on posts in the river: (0, 0) the floor's west end
export const landing = (w, n) => piece(`cb:landing:${w}:${n}`, [-3, -4, w + 3, 92], (P) => {
  for (let x = 24; x < w; x += 62) {
    const b = beam(P, [[x, 8], [x, 92]], 10, WOOD, { seed: x });
    P.detail(rect(x - 6, 34, 12, 60), lin(0, 34, 0, 64, [[0, rgba('#5478b0', 0)], [1, rgba('#5478b0', 0.7)]]), { clip: b });
  }
  beam(P, [[0, 14], [w, 14]], 7, WOOD, { seed: 4 });
  for (let x = 0, k = 0; x < w; k++) {
    const l = Math.min(w - x, 24 + 10 * hash(n + k * 1.3));
    const b = P.add(soft(x + 0.4, 0, l - 0.8, 9.6, 1), lin(0, 0, 0, 10, [[0, mixHex(WOOD[1], WOOD[0], 0.6)], [0.35, mixHex(WOOD[1], WOOD[2], 0.3 * hash(k + n))], [1, WOOD[2]]]), true, { lw: 1.5 });
    P.stroke([[x + 2, 1.6], [x + l - 3, 1.6]], rgba('#fff0d0', 0.6), 1.1, { clip: b });
    for (const q of [4, l - 4]) P.detail(ell(x + q, 5, 0.9, 0.9), WOOD[4]);
    x += l;
  }
}, SOFT);

// the post a parapet ends on, a worn gold ball on its cap
const SNUG = 30;
export const railpost = () => piece('cb:railpost', [-12, -62, 12, SNUG], (P) => {
  wall(P, rect(-8, -40, 16, 40 + SNUG), [-8, -40, 8, SNUG], { seed: 12, h: 13, w: 17, lw: 1.8 });
  P.add(soft(-10, -45, 20, 7, 2), STONE[1], true, { lw: 1.8 });
  P.add(ell(0, -51, 5.6, 5.6), lin(-5, -56, 5, -46, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.7 });
}, SOFT);
// The parapet along the back of the street, `w` wide, its line dropping `dy` over that: a coin cut right through the stone in
// the middle of each length of it (one, well apart: a row of round holes close together is hard to look at)
export const parapet = (w, dy) => piece(`cb:parapet:${w}:${dy}`, [-3, Math.min(-32, dy - 32), w + 3, Math.max(0, dy) + 30], (P) => {
  const y = (x) => (dy * x) / w;
  const b = poly([[0, -24], [w, dy - 24], [w, dy + 28], [0, 28]]);
  const holes = [];
  const n = Math.max(1, Math.round((w - 20) / 90));
  for (let k = 0; k < n; k++) {
    const x = 10 + ((w - 20) * (k + 0.5)) / n;
    holes.push([x, y(x) - 13]);
  }
  const s = new Path2D(b);
  holes.forEach(([x, q]) => s.addPath(ell(x, q, 7.4, 7.4)));
  P.add(s, lin(0, -26, 0, 4, [[0, STONE[1]], [1, STONE[2]]]), true, { rule: 'evenodd', lw: 1.6 });
  for (const [x, q] of holes) {
    const ring = new Path2D(ell(x, q, 9.8, 9.8));
    ring.addPath(ell(x, q, 7.2, 7.2));
    P.detail(ring, lin(x - 8, q - 9, x + 8, q + 9, [[0, STONE[2]], [0.5, STONE[1]], [1, '#ffffff']]), { rule: 'evenodd', clip: b });
    // (how thick the stone is, seen round its left side)
    const deep = new Path2D(ell(x, q, 7.4, 7.4));
    deep.addPath(ell(x + 2.2, q + 1, 6.4, 6.6));
    P.detail(deep, STONE[3], { rule: 'evenodd', clip: ell(x, q, 7.4, 7.4) });
  }
  const cap = poly([[0, -31], [w, dy - 31], [w, dy - 23.5], [0, -23.5]]);
  P.add(cap, lin(0, -31, 0, -23, [[0, STONE[0]], [1, mixHex(STONE[1], STONE[2], 0.4)]]), true, { lw: 1.7 });
  P.stroke([[0, -29.4], [w, dy - 29.4]], rgba('#ffffff', 0.7), 1.1, { clip: cap });
}, SOFT);

// The bank the bridge sets off from: a stone river wall with a grassy top, the road over it. `prof` as in `span`.
export const bankside = (prof) => {
  const w = prof.at(-1)[0];
  const top = Math.min(...prof.map(([, y]) => y));
  return piece(`cb:bank:${JSON.stringify(prof)}`, [-4, top - 14, w + 34, UNDER], (P) => {
    const s = poly([...linePts(prof), [w + 4, -60], [w + 26, UNDER], [-2, UNDER], [-2, prof[0][1]]]);
    P.add(s, lin(0, top, 0, 30, [[0, STONE[2]], [0.5, mixHex(STONE[3], DUSK[2], 0.5)], [1, DUSK[3]]]), false);
    // big rough stones, not cut at all, laid by whoever was here first: fat and worn, sunk into the bank they hold up
    const at2 = (y) => clamp((y - top) / (UNDER - top), 0, 1);
    for (let y = top + 12, r = 0; y < UNDER; r++) {
      const h = 25 + 9 * hash(r * 3.1);
      for (let x = -30 + 24 * hash(r * 7), k = 0; x < w + 26; k++) {
        const l = 34 + 40 * hash(r * 5 + k * 1.9);
        const q = (j) => 3.4 * (hash(r * 11 + k * 3 + j) - 0.5);
        const b = smooth([[x + 5, y + 3 + q(1)], [x + l * 0.5, y + 0.6 + q(2)], [x + l - 5, y + 3 + q(3)], [x + l - 1, y + h * 0.5], [x + l - 5, y + h - 3 + q(4)], [x + l * 0.5, y + h - 1], [x + 5, y + h - 3 + q(5)], [x + 1.4, y + h * 0.5]], 5);
        const t = hash(r * 2.3 + k);
        const c = (a, z, d) => mixHex(mixHex(a, z, t), d, at2(y) * 0.62);
        P.detail(b, lin(x, y, x + l * 0.4, y + h, [[0, c(STONE[0], STONE[1], DUSK[1])], [0.5, c(STONE[1], STONE[2], DUSK[1])], [1, c(STONE[2], '#d89c84', DUSK[2])]]), { clip: s });
        P.detail(ell(x + l * 0.42, y + h * 0.28, l * 0.3, h * 0.16, -0.05), rgba('#fff8e0', 0.4 - 0.22 * at2(y)), { clip: [s, b], blur: 2.2 });
        x += l;
      }
      y += h;
    }
    // moss in the cracks, a fern or two that found a home
    for (let k = 0; k < w / 34; k++) {
      const [x, y] = [w * hash(k * 2.7 + 1), top + 40 + (UNDER - top - 90) * hash(k * 1.9)];
      if (y > yOn(prof, x) + 26) crown(P, x, y, 11 + 9 * hash(k), 2.8, 7, 4.4, ['#d4eca0', '#94c88c', '#68a890'], k + 2, { gloss: 0.3 });
    }
    P.detail(rect(-2, -20, w + 40, 60), lin(0, -20, 0, 6, [[0, rgba('#6484b8', 0)], [1, rgba('#5478b0', 0.7)]]), { clip: s });
    // turf hanging over its edge, the road on top
    const road = poly([...prof.map(([x, y]) => [x, y]), ...prof.slice().reverse().map(([x, y]) => [x, y + 10])]);
    const under = (x) => yOn(prof, clamp(x, 0, w)) + 9;
    for (const [deep, seed, c0, c1] of [[14, 3, '#8cd08c', '#64b490'], [8, 8, '#d4f0a0', '#94d490']]) P.add(poly([...prof.map(([x, y]) => [x, y + 4]), ...fringe(w, -6, under, deep, seed)]), lin(0, top, 0, top + 34, [[0, c0], [1, c1]]), deep > 15, { lw: 1.6 });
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
    P.stroke(linePts(prof), STONE[4], 1.5);
  }, SOFT);
};

// Where the road stops: the last of the stones left toothed for the next arch, the half of it they'd begun. (0, 0) the
// street at the edge, `h` down to the river.
export const ragged = (h) => piece(`cb:ragged:${h}`, [-8, -20, 74, h + UNDER], (P) => {
  // courses sticking out by turns, where the next stones were to lock in
  for (let y = 13, k = 0; y < h + 60; y += 17, k++) {
    const l = (k % 2 ? 24 : 10) + 5 * hash(k) + (y < 120 ? Math.max(0, 30 - Math.abs(y - 70) * 0.4) * 0.8 : 0);
    const t = clamp(y / h, 0, 1);
    P.add(soft(-6, y, l + 6, 16.4, 1.6), lin(-6, 0, l, 0, [[0, mixHex(STONE[1], DUSK[1], t * 0.6)], [1, mixHex(STONE[2], DUSK[2], t * 0.6)]]), true, { lw: 1.7 });
    P.stroke([[-5, y + 1.6], [l - 2, y + 1.6]], rgba(STONE[0], 0.7 * (1 - t * 0.6)), 1.2);
  }
  // the paving runs on a hand's breadth further than is wise
  P.add(poly([[-4, 0], [20, 0], [25, 5], [21, 12], [-4, 12]]), lin(0, 0, 0, 12, [[0, STONE[0]], [1, STONE[1]]]), true, { lw: 1.7 });
  P.stroke([[8, 1], [9.5, 11]], rgba(STONE[3], 0.8), 1.2);
  // a tuft of grass nobody has told that this is a building site
  for (const [x, y, a] of [[20, 1, 0.5], [24, 4, 0.9], [17, 0, 0.1], [27, 61, 0.7], [30, 62, 1]]) tuft(P, x, y, 8 + 3 * a, x);
}, SOFT);

// A lamp on a column of old coins worn too smooth to spend
export const LAMP = -88;
export const coinlamp = () => piece('cb:lamp', [-14, -112, 14, 30], (P) => {
  stack(P, 0, 30, 18, 8, { h: 4.4, seed: 3, mix: [GOLD, BRONZE] });
  course(P, -10, -8, 20, 6);
  stack(P, 0, -8, 12.4, 15, { h: 4.2, seed: 8, mix: [GOLD, GOLD, BRONZE, SILVER] });
  P.stroke([[0, -70], [0, -78]], IRON[4], 4);
  const g = P.add(poly([[-7, -97], [7, -97], [5.2, -79], [-5.2, -79]]), lin(0, -97, 0, -79, [[0, '#ffdc90'], [0.6, '#fff4c8'], [1, '#ffcf70']]), true, { lw: 1.7 });
  P.stroke([[0, -97], [0, -79]], rgba(IRON[4], 0.7), 1, { clip: g });
  P.add(soft(-6.4, -80, 12.8, 3.4, 1), IRON[2], true, { lw: 1.2 });
  P.add(poly([[-9, -96], [0, -105], [9, -96]]), lin(-9, 0, 9, 0, [[0, PATINA[0]], [0.5, PATINA[1]], [1, PATINA[2]]]), true, { lw: 1.5 });
  P.add(ell(0, -106.6, 2.2, 2.2), GOLD[1], true, { lw: 1.1 });
}, SOFT);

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
}, SOFT);

// Under the end of the bridge: a flat barge heaped with striped mattresses, tied up where people land. (0, 0) the middle of
// the top one, `w` across.
const TICK = [['#fff6e4', '#f0a0a0'], ['#f6fff6', '#8cc8c0'], ['#fffbe0', '#e8c060']];
export const mattress = (w) => piece(`cb:mattress:${w}`, [-w / 2 - 14, -16, w / 2 + 14, 70], (P) => {
  const hull = smooth([[-w / 2 - 10, 30], [w / 2 + 10, 30], [w / 2 + 4, 54], [w / 2 - 8, 62], [-w / 2 + 8, 62], [-w / 2 - 4, 54]], 4);
  P.add(hull, lin(0, 28, 0, 62, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 2.2 });
  for (const y of [39, 49]) P.stroke([[-w / 2 - 8, y], [w / 2 + 8, y]], rgba(WOOD[4], 0.6), 1.4, { clip: hull });
  P.stroke([[-w / 2 - 8, 32], [w / 2 + 8, 32]], rgba(WOOD[0], 0.8), 2, { clip: hull });
  const one = (x, y, l, h, [A, B], s) => {
    const m = P.add(smooth([[x - l / 2, y + 2], [x - l / 2 + 8, y - 0.5], [x, y + 0.6], [x + l / 2 - 8, y - 0.5], [x + l / 2, y + 2], [x + l / 2 + 2, y + h / 2], [x + l / 2, y + h - 2], [x, y + h], [x - l / 2, y + h - 2], [x - l / 2 - 2, y + h / 2]], 4), A, true, { lw: 1.9 });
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
}, SOFT);
void [TAU, rad, ribbon, COPPER, SILVER, planksDown, bolt];
