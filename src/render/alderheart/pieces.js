// What stands and hangs in the Heart (render/alderheart/): her cradle of woven roots, her root balconies, the little
// ones' seats, lanterns and beds, the two doorways.
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { hash, woodLimb } from '../canopydoor/paint.js';
import { rnd } from '../kitchengarden/pieces.js';
import { arch } from '../watchloft/wall.js';
import { inked, moss, ROOT, PALE, INK } from './wall.js';
import { WEST, EAST, BOWER } from './layout.js';

const LEAF = ['#d8f0a0', '#a4d470', '#70ac56', '#48804a', '#284e34'];
const P0 = (x, y, w, h, r = 2) => rnd([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);

// ---------- Leaves ----------
// one soft leaf lying from x, y along angle a
export function leaf(P, x, y, len, a, tone = 1, o = {}) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const T = ([p, q]) => [x + p * c - q * s, y + p * s + q * c];
  const w = len * 0.3;
  const b = poly(cr([[0, 0], [len * 0.2, -w * 0.8], [len * 0.55, -w], [len * 0.88, -w * 0.5], [len, 0], [len * 0.88, w * 0.5], [len * 0.55, w], [len * 0.2, w * 0.8]].map(T), true, 5));
  inked(P, b, LEAF[tone], LEAF[4], 1.4, o);
  const half = poly(cr([[0, 0], [len * 0.2, -w * 0.8], [len * 0.55, -w], [len * 0.88, -w * 0.5], [len, 0], [len * 0.5, -w * 0.08]].map(T), true, 5));
  P.detail(half, rgba(LEAF[Math.max(0, tone - 1)], 0.75), { clip: o.clip ? [o.clip, b] : b });
  P.stroke([T([len * 0.06, 0]), T([len * 0.86, 0])], rgba(LEAF[4], 0.5), 1.1, { clip: o.clip ? [o.clip, b] : b });
  for (const u of [0.32, 0.54, 0.74]) for (const d of [-1, 1]) P.stroke([T([len * u, 0]), T([len * (u + 0.13), d * w * 0.6])], rgba(LEAF[4], 0.28), 0.9, { clip: o.clip ? [o.clip, b] : b });
}
export const leafPiece = (v) => piece(`ah:leaf${v}`, [-2, -8, 24, 8], (P) => leaf(P, 0, 0, 20, 0, v), { lw: 0 });

// ---------- Her cradle ----------
export const bowerPiece = () => {
  const { hw, h } = BOWER;
  const sp = -(h - hw); // where its sides turn into its crown
  return piece('ah:bower', [-hw - 44, -h - 44, hw + 44, 8], (P) => {
    const inside = poly(arch(hw, h, 4));
    P.detail(inside, lin(0, -h, 0, 4, [[0, '#3c2220'], [0.55, '#583428'], [1, '#70452f']]));
    // roots grown up side by side and closing together at the crown, each its own thickness
    const half = (y) => (y > sp ? hw : hw * Math.sqrt(Math.max(0, 1 - ((y - sp) / hw) ** 2)));
    const E = [-1.06];
    for (let i = 0; E[E.length - 1] < 1.06; i++) E.push(E[E.length - 1] + 0.15 + 0.1 * hash(i * 4.7 + 2));
    const C = [['#9c6c4c', '#7a5038', '#5c3c2e', '#452c26', '#2c1a1a'], ['#8e6046', '#6e4834', '#54362c', '#3e2824', '#2c1a1a']];
    const order = E.slice(0, -1).map((_, i) => i).sort((p, q) => (p % 2) - (q % 2));
    for (const i of order) {
      const [c, w] = [(E[i] + E[i + 1]) / 2, E[i + 1] - E[i]];
      const L = [];
      for (let y = 10; y >= -h + 1; y -= 14) L.push([c * half(y) + 2.4 * Math.sin(y / 23 + i * 2.1), y]);
      L.push([c * 5, -h - 4]);
      woodLimb(P, L, (u) => Math.max(5, w * half(10 - u * (h + 14)) * (1.16 + 0.08 * Math.sin(u * 11 + i))), { C: C[i % 2], seed: 90 + i, lines: 2 });
    }
    // bound round, three times, with a plaited cord
    for (const y of [-44, -96, -144]) {
      const w = half(y) + 12;
      for (const k of [0, 1]) {
        const L = [];
        for (let x = -w; x <= w; x += 3) L.push([x, y + 7 * (x / w) ** 2 + 2 * Math.sin(x / 6 + k * Math.PI)]);
        P.stroke(L, '#2c1a1a', 5, { clip: inside });
        P.stroke(L, k ? '#a87850' : '#8a5e40', 2.8, { clip: inside });
      }
    }
    // the shade inside it, deepest at the crown
    P.detail(inside, rad(0, -60, 150, [[0, 'rgba(255,206,140,0.24)'], [0.45, 'rgba(50,24,22,0.2)'], [1, 'rgba(40,18,22,0.74)']]));
    // its rim: three roots plaited, feet in the floor
    const A = arch(hw + 10, h + 10, 6, 30);
    const a = A[1][1];
    const leg = (x) => [0, 0.17, 0.34, 0.5, 0.67, 0.84].map((u) => [x, 6 + (a - 6) * u]);
    const L = [...leg(A[0][0]), ...A.slice(1, -1), ...leg(A[A.length - 1][0]).reverse()];
    P.detail(poly(ribbon(L, () => 38, { n: 1 })), 'rgba(60,28,20,0.42)', { blur: 7 });
    for (const [k, C] of [[0, ROOT], [2.1, ['#c08c62', '#956446', '#6c4632', '#4a3026', '#2a1816']], [4.2, PALE]]) {
      const T = L.map(([x, y], i) => {
        const c = Math.min(0, y - sp);
        const l = Math.hypot(x, c) || 1;
        const q = 6 * Math.cos(i * 0.36 + k);
        return [x + (x / l) * q, y + (c / l) * q];
      });
      woodLimb(P, T.filter((_, i) => i % 2 === 0 || i === T.length - 1), (u) => 10 + 8 * (Math.abs(u - 0.5) * 2) ** 5, { C, seed: 71 + k * 3, lines: 3 });
    }
  }, { lw: 0 });
};
// its crown of leaves, thick at the top and thinning down each side: [x, y, length, the way it lies, tone] from its foot
// (each drawn on its own, so the crown stirs: index.js)
export const CROWN = [0, 1].flatMap((row) => [...Array(17)].map((_, i) => {
  const { hw, h } = BOWER;
  const u = (i + (row ? 0.5 : 0)) / 17;
  const an = Math.PI * (1.12 + 0.76 * u) + (hash(i + row * 31) - 0.5) * 0.05;
  const out = hw + 6 + row * 7 + 3 * hash(i * 3 + row);
  return [Math.cos(an) * out, hw - h + Math.sin(an) * out, 21 + 8 * hash(i * 7 + row), an + (u < 0.5 ? -1 : 1) * (0.85 + 0.4 * (hash(i * 5 + row) - 0.5)), [2, 1, 3, 1, 2][(i * 2 + row) % 5]];
}));
export const crownPiece = (i) => piece(`ah:crown${i}`, [-3, -12, 33, 12], (P) => leaf(P, 0, 0, CROWN[i][2], 0, CROWN[i][4]), { lw: 0 });
// what turns over her head: 0 the bar it hangs from, 1 a moon, 2 a star, 3 a leaf, 4 an acorn (each hung from its top)
export const mobilePiece = (v) => piece(`ah:mobile${v}`, [-34, -6, 34, 26], (P) => {
  if (v === 0) {
    woodLimb(P, [[-27, 2], [-10, -1], [10, -1], [27, 2]], () => 4, { C: PALE, seed: 3, lines: 1 });
    return;
  }
  P.stroke([[0, -2], [0, 8]], '#e8c898', 1);
  if (v === 1) {
    const m = poly(cr([[-2, 7], [-6, 13], [-3, 20], [4, 21], [0, 17], [0, 11]], true, 5));
    inked(P, m, lin(0, 7, 0, 21, [[0, '#fff6cc'], [1, '#f0cc78']]), '#7a5220', 1.2);
  } else if (v === 2) {
    const s = poly([...Array(40)].map((_, i) => {
      const a = (i / 40) * TAU - Math.PI / 2;
      const r = 5.4 + 1.9 * Math.cos(a * 5 + Math.PI / 2);
      return [Math.cos(a) * r, 14 + Math.sin(a) * r];
    }));
    inked(P, s, lin(0, 7, 0, 21, [[0, '#ffeeb0'], [1, '#f4b860']]), '#7a5220', 1.2);
  } else if (v === 3) leaf(P, 0, 7, 15, Math.PI / 2, 1);
  else acorn(P, 0, 15, 1);
}, { lw: 0 });
function acorn(P, x, y, k) {
  inked(P, poly(cr([[x - 4 * k, y - 2 * k], [x - 3.4 * k, y + 3 * k], [x, y + 6 * k], [x + 3.4 * k, y + 3 * k], [x + 4 * k, y - 2 * k]], true, 4)), lin(x - 4 * k, 0, x + 4 * k, 0, [[0, '#f0c078'], [1, '#b87838']]), '#4e2c18', 1.2);
  inked(P, poly(cr([[x - 5 * k, y - 1.6 * k], [x - 3.6 * k, y - 5 * k], [x, y - 6.4 * k], [x + 3.6 * k, y - 5 * k], [x + 5 * k, y - 1.6 * k], [x, y - 0.6 * k]], true, 4)), '#8a5a38', '#3a2018', 1.2);
}

// ---------- Her root balconies (y 0 the walking line) ----------
// the ledge itself: a root grown along, its back worn flat, round at both ends, moss lying over it
function slab(P, w, seed, { patches = [[0.06, 0.4], [0.6, 0.94]] } = {}) {
  const L = [[0, 8.6], [w * 0.28, 8], [w * 0.7, 8.4], [w, 8.6]];
  const W = (u) => 16 + 1.2 * Math.sin(u * 9 + seed);
  P.detail(poly(ribbon(L.map(([x, y]) => [x, y + 9]), W, { n: 12 })), 'rgba(52,24,18,0.42)', { blur: 4 });
  for (const [f, len] of [[0.2, 12], [0.47, 16], [0.78, 11]]) {
    const x = w * (f + 0.06 * (hash(seed + f) - 0.5));
    woodLimb(P, [[x - 4, 12], [x, 17], [x + 1.4, 14 + len * 0.7], [x - 1, 15 + len]], (u) => 5 - 1.8 * u, { C: ROOT, seed: seed + f * 9, lines: 1 });
  }
  woodLimb(P, L, W, { C: ROOT, seed, lines: 4, caps: 16 });
  patches.forEach(([a, b], i) => moss(P, L, W, a, b, seed + i * 3, 9 + 3 * hash(seed + i)));
}
// grown up out of the floor: three roots twisting up together and spreading under the ledge
export const stemPiece = (w) => piece(`ah:stem${w}`, [-24, -14, w + 24, 90], (P) => {
  const c = w / 2;
  P.detail(ell(c, 82, 60, 7), 'rgba(52,24,18,0.4)', { blur: 5 });
  for (const [L, W, s] of [
    [[[c - 52, 86], [c - 30, 74], [c - 12, 56], [c + 8, 38], [c + w * 0.2, 20], [c + w * 0.36, 11]], (u) => 22 - 9 * u, 3],
    [[[c + 52, 86], [c + 30, 74], [c + 12, 56], [c - 8, 38], [c - w * 0.2, 20], [c - w * 0.36, 11]], (u) => 22 - 9 * u, 6],
    [[[c - 5, 88], [c + 3, 64], [c - 2, 42], [c + 2, 12]], (u) => 24 - 5 * Math.sin(u * Math.PI), 9],
  ]) woodLimb(P, L, W, { C: ROOT, seed: s, lines: 4 });
  moss(P, [[c - 52, 86], [c - 30, 74], [c - 12, 56]], () => 19, 0.12, 0.62, 5, 8);
  slab(P, w, 11);
}, { lw: 0 });
// one great root out of the floor, leaning, and the ledge growing on out of the top of it (`s` which way it leans)
export const bracePiece = (w, s) => piece(`ah:brace${w}:${s}`, [-24, -14, w + 24, 90], (P) => {
  const X = (u) => (s > 0 ? w * u : w * (1 - u));
  P.detail(ell(X(0.4), 82, 44, 7), 'rgba(52,24,18,0.4)', { blur: 5 });
  woodLimb(P, [[X(0.2), 86], [X(0.36), 72], [X(0.44), 52], [X(0.36), 32], [X(0.16), 16]], (u) => 18 - 6 * u, { C: ['#b8865e', '#8c5f42', '#664230', '#482c24', '#2a1816'], seed: 4, lines: 3 });
  woodLimb(P, [[X(0.62), 88], [X(0.46), 72], [X(0.4), 52], [X(0.5), 32], [X(0.74), 18], [X(0.94), 10]], (u) => 26 - 13 * u, { C: ROOT, seed: 7, lines: 5 });
  slab(P, w, 23, { patches: s > 0 ? [[0.08, 0.34], [0.52, 0.8]] : [[0.2, 0.48], [0.66, 0.92]] });
}, { lw: 0 });
// hung from the roots over the room on two plaited cords; `quilt` a little one's blanket left over the side of it
export const hangPiece = (w, len, quilt) => piece(`ah:hang${w}:${len}:${quilt}`, [-20, -len - 8, w + 20, 46], (P) => {
  const cord = (x) => {
    for (const k of [0, 1]) {
      const L = [];
      for (let y = -len; y <= 12; y += 5) L.push([x + Math.sin(y / 9 + k * Math.PI) * 2.2, y]);
      P.stroke(L, '#341e18', 5);
      P.stroke(L, k ? '#c08c5c' : '#a06c46', 2.8);
    }
  };
  for (const f of [0.07, 0.93]) cord(w * f);
  slab(P, w, 31 + w + (quilt ? 5 : 0), { patches: quilt ? [[0.68, 0.89]] : [[0.13, 0.5], [0.62, 0.87]] });
  for (const f of [0.07, 0.93]) {
    // (each cord taken right round it and knotted on top)
    for (const d of [-3, 3]) {
      P.stroke(cr([[w * f + d, -1], [w * f + d * 1.5, 8], [w * f + d, 17.4]], false, 4), '#341e18', 5.4);
      P.stroke(cr([[w * f + d, -1], [w * f + d * 1.5, 8], [w * f + d, 17.4]], false, 4), '#c08c5c', 3);
    }
    inked(P, ell(w * f, -2, 5.4, 4), lin(0, -6, 0, 2, [[0, '#d8a870'], [1, '#966240']]), '#341e18', 1.4);
  }
}, { lw: 0 });
// a little one's blanket left over it, stirring (its top at 0)
export const coverPiece = (w, quilt) => piece(`ah:cover${w}:${quilt}`, [w * 0.2 - 6, -6, w * 0.64 + 6, 30], (P) => {
  const [a, b] = [w * 0.2, w * 0.64];
  const q = poly([...cr([[a, -0.8], [a + 6, -2.4], [(a + b) / 2, -2], [b - 6, -2.4], [b, -0.8]], false, 5), ...cr([[b + 1, 20], [b - 9, 24], [b - 20, 20.6], [(a + b) / 2, 25], [a + 18, 20.6], [a + 8, 24], [a - 1, 20]], false, 6)]);
  const C = quilt === 1 ? ['#f0b8a0', '#8ab8c8', '#f4dca4', '#c88aa0', '#a8c88a'] : ['#b4a8e8', '#f4dca4', '#e8a0a8', '#8ac0b0', '#f0c490'];
  inked(P, q, C[0], '#46283a', 1.6);
  for (let r = 0; r < 2; r++) for (let x = a - 4, i = 0; x < b + 4; x += 11, i++) {
    const c = P0(x, -4 + r * 13, 11, 13, 0.1);
    P.detail(c, C[(i * 2 + r * 3) % 5], { clip: q });
    P.stroke([[x + 11, -4 + r * 13], [x + 11, 9 + r * 13], [x, 9 + r * 13]], 'rgba(255,255,255,0.75)', 1, { clip: q, dash: [2, 2] });
    if ((i + r) % 3 === 1) P.detail(ell(x + 5.5, 3 + r * 13, 2, 2), 'rgba(255,255,255,0.65)', { clip: q });
  }
  P.stroke([[a, 1.6], [b, 1.6]], 'rgba(255,255,255,0.4)', 2.4, { clip: q });
}, { lw: 0 });

// ---------- A little one's seat ----------
export const seatPiece = (v) => piece(`ah:seat${v}`, [-26, -30, 26, 6], (P) => {
  P.detail(ell(0, 0, 21, 4), 'rgba(52,24,18,0.4)', { blur: 3 });
  // a stump, its roots still in the floor
  for (const s of [-1, 1]) woodLimb(P, [[s * 7, -8], [s * 13, -2], [s * 19, 1]], (u) => 9 - 3 * u, { C: ROOT, seed: 3 + s, lines: 1 });
  const b = poly(cr([[-15, 1], [-13.6, -8], [-14.4, -16], [14.4, -16], [13.6, -8], [15, 1], [0, 2.6]], true, 5));
  inked(P, b, lin(-15, 0, 15, 0, [[0, '#a87650'], [0.35, '#c89264'], [1, '#70482f']]), INK, 1.6);
  for (const x of [-11, 10.6]) P.stroke(cr([[x, -13], [x * 1.04, -6], [x * 1.1, 0]], false, 4), 'rgba(52,30,24,0.4)', 1.2, { clip: b });
  inked(P, ell(0, -16, 15, 4.8), rad(0, -16, 15, [[0, '#ffe6b4'], [0.7, '#f0c084'], [1, '#d09a60']]), INK, 1.5);
  for (const r of [0.7, 0.4]) P.detail(ell(0, -16, 15 * r, 4.8 * r), 'rgba(0,0,0,0)', { stroke: 'rgba(150,92,52,0.55)', slw: 1.1 });
  // its cushion, each a colour of its own
  const C = [['#f4b0a8', '#c86c78'], ['#b8ace8', '#7c6cb8'], ['#f8d890', '#d09a48'], ['#a8d8b4', '#5c9c80']][v];
  const q = poly(cr([[-11.6, -17], [-12.4, -20.4], [-7, -22.4], [0, -22], [7, -22.4], [12.4, -20.4], [11.6, -17], [0, -15.6]], true, 5));
  inked(P, q, lin(0, -22, 0, -16, [[0, C[0]], [1, C[1]]]), '#4a2a34', 1.5);
  P.stroke(cr([[-8, -20.6], [0, -20.8], [6, -21]], false, 4), 'rgba(255,255,255,0.5)', 1.4, { clip: q });
}, { lw: 0 });

// ---------- A paper lantern (hung from 0, 0) ----------
const PAPER = [['#ffccd4', '#ec98ac'], ['#ffe4a0', '#eebc64'], ['#c8ecd4', '#8cc8a4'], ['#d8ccf8', '#a898e0']];
export const lanternPiece = (c, lit) => piece(`ah:lamp${c}${lit}`, [-15, -4, 15, 42], (P) => {
  const [hi, lo] = PAPER[c];
  P.stroke([[0, -2], [0, 6]], '#4a2c1c', 2);
  const b = poly(cr([[-6, 6], [-11, 12], [-11.6, 18], [-9, 25], [-5, 28], [5, 28], [9, 25], [11.6, 18], [11, 12], [6, 6]], true, 5));
  inked(P, b, lit ? rad(0, 18, 14, [[0, '#fffbe6'], [0.5, hi], [1, lo]]) : lin(-11, 0, 11, 0, [[0, '#8a6468'], [0.4, '#a87e7c'], [1, '#6c4c54']]), lit ? '#8a4a2c' : INK, 1.5);
  if (!lit) P.detail(b, rgba(lo, 0.34));
  for (const y of [12, 17.4, 22.8]) P.stroke(cr([[-12, y], [0, y + 2.4], [12, y]], false, 5), lit ? 'rgba(176,92,52,0.42)' : 'rgba(44,24,28,0.42)', 1.1, { clip: b });
  P.stroke(cr([[-7, 10.4], [-8.4, 16], [-7, 22]], false, 4), `rgba(255,255,255,${lit ? 0.75 : 0.22})`, 2, { clip: b });
  for (const y of [6, 28]) inked(P, P0(-6.4, y - 2, 12.8, 4, 1.8), '#7a4e34', INK, 1.3);
  P.stroke([[0, 30], [0, 34]], '#4a2c1c', 1.6);
  inked(P, poly(cr([[-2, 33], [2, 33], [2.8, 39], [-2.8, 39]], true, 3)), lit ? '#f4a058' : '#8c5c50', INK, 1.1);
}, { lw: 0 });

// ---------- A little one's bed in the wall ----------
export const bedPiece = () => piece('ah:bed', [-30, -56, 30, 12], (P) => {
  const O = poly(arch(17, 44, 4));
  P.detail(poly(arch(23, 50, 8)), 'rgba(60,28,20,0.4)', { blur: 4 });
  inked(P, O, lin(0, -44, 0, 4, [[0, '#301a1c'], [1, '#5c3628']]), INK, 1.5);
  // its edge, a thin root bent round it
  const L = [[-20, 6], [-20, -12], ...arch(20, 47, 0, 10).slice(1, -1), [20, -12], [20, 6]];
  woodLimb(P, L, (u) => 6.4 + 2 * (Math.abs(u - 0.5) * 2) ** 4, { C: PALE, seed: 41, lines: 2 });
  // moss to lie on, a pillow, a blanket folded back and nobody in it
  const m = poly(cr([[-16, 4], [-16.4, -3], [-8, -5.6], [4, -4.6], [16.4, -3.4], [16, 4]], true, 5));
  inked(P, m, lin(0, -6, 0, 4, [[0, LEAF[1]], [1, LEAF[3]]]), LEAF[4], 1.3);
  inked(P, poly(cr([[-15, -4], [-15, -9.6], [-9, -11], [-4, -9.4], [-4.6, -4], [-9, -3]], true, 5)), lin(0, -11, 0, -3, [[0, '#fff8ea'], [1, '#e0ccb8']]), '#6c4a44', 1.2);
  // the sill
  woodLimb(P, [[-24, 6.4], [0, 7], [24, 6.4]], () => 7, { C: ROOT, seed: 44, lines: 2 });
}, { lw: 0 });
export const blanketPiece = (v) => piece(`ah:blanket${v}`, [-8, -14, 20, 8], (P) => {
  const C = [['#e8a0a4', '#b86478'], ['#9cc4dc', '#5c88b0'], ['#f0cc84', '#c48c48'], ['#b4a4e0', '#7864ac'], ['#a4cc94', '#64945c']][v];
  const b = poly(cr([[-2, -6], [6, -8], [15, -6.4], [17.4, 0], [15, 3.6], [4, 3], [-3, 3.4]], true, 5));
  inked(P, b, lin(0, -8, 0, 4, [[0, C[0]], [1, C[1]]]), '#4a2a34', 1.3);
  for (const x of [5, 11]) P.stroke(cr([[x, -9], [x + 0.6, -2], [x, 4]], false, 4), 'rgba(255,255,255,0.4)', 1.2, { clip: b });
  P.stroke(cr([[-1.6, -6], [-3.4, -1], [-2.6, 3]], false, 4), '#4a2a34', 5);
  P.stroke(cr([[-1.6, -6], [-3.4, -1], [-2.6, 3]], false, 4), '#fff4e4', 3);
}, { lw: 0 });
// what was left in it (its foot at 0, 0)
export const toyPiece = (what) => piece(`ah:toy:${what}`, [-14, -24, 16, 4], (P) => {
  if (what === 'acorn') acorn(P, 0, -6.4, 1.06);
  else if (what === 'scarf') {
    const L = cr([[-7, -2.4], [-2, -5], [4, -3.6], [9, -1]], false, 6);
    P.stroke(L, '#6c2c44', 6.4);
    P.stroke(L, '#f090a8', 4.2);
    for (const i of [4, 9, 14]) P.stroke([[L[i][0], L[i][1] - 2], [L[i][0] + 0.6, L[i][1] + 2]], 'rgba(255,255,255,0.85)', 1.4);
  } else if (what === 'top') {
    inked(P, poly(cr([[-7, -8], [0, -11], [7, -8], [5, -4.6], [0, 0.4], [-5, -4.6]], true, 5)), lin(-7, 0, 7, 0, [[0, '#7cc0e8'], [0.5, '#fff2a8'], [1, '#f098b0']]), '#3c3458', 1.3);
    P.stroke([[-6, -7], [6, -7]], 'rgba(60,52,88,0.5)', 1.2);
    P.stroke([[0, -11], [0, -15]], '#3c2420', 3);
    P.stroke([[0, -11], [0, -14.6]], '#c08c5c', 1.4);
  } else if (what === 'boat') {
    // a walnut shell, a leaf for a sail
    P.stroke([[0, -6], [0, -20]], '#3c2420', 3.4);
    P.stroke([[0, -6], [0, -20]], '#d8a468', 1.6);
    leaf(P, 0.4, -9, 13, -0.95, 0);
    inked(P, poly(cr([[-9, -6.4], [9, -6.4], [6, -0.6], [0, 0.6], [-6, -0.6]], true, 5)), lin(0, -7, 0, 1, [[0, '#d8a468'], [1, '#8e5c38']]), '#3c2420', 1.3);
    P.stroke(cr([[-5, -4.6], [-3, -1.4]], false, 3), 'rgba(60,36,32,0.5)', 1);
    P.stroke(cr([[4, -4.6], [3, -1.4]], false, 3), 'rgba(60,36,32,0.5)', 1);
  } else if (what === 'drum') {
    const b = P0(-7, -9, 14, 9.4, 2);
    inked(P, b, lin(-7, 0, 7, 0, [[0, '#f08c70'], [1, '#b8503c']]), '#4c201c', 1.3);
    for (const x of [-6, -1.4, 3.2]) P.stroke([[x, -8], [x + 2.3, -0.6], [x + 4.6, -8]], 'rgba(255,236,200,0.9)', 1, { clip: b });
    inked(P, ell(0, -9, 7.2, 2.5), '#fff0d4', '#4c201c', 1.3);
  } else if (what === 'light') {
    inked(P, poly(cr([[-5, -1], [-6, -8], [-3, -12.6], [3, -12.6], [6, -8], [5, -1]], true, 5)), rad(0, -7, 8, [[0, '#fffdf0'], [1, '#ffd484']]), '#7a4420', 1.3);
    for (const y of [-12.8, -0.6]) inked(P, P0(-4, y - 1.6, 8, 3.2, 1.4), '#7a4e34', INK, 1.1);
  } else if (what === 'bear') {
    // a bear sewn out of brown felt, one ear mended
    const C = ['#e0ac78', '#b07c50'];
    for (const s of [-1, 1]) {
      inked(P, ell(s * 4.6, -1.6, 3, 2.4), C[1], '#4c2c20', 1.2);
      inked(P, ell(s * 4.2, -17, 2.4, 2.4), s > 0 ? '#e89c9c' : C[0], '#4c2c20', 1.2);
      inked(P, ell(s * 5, -7, 2, 3, s * 0.5), C[1], '#4c2c20', 1.2);
    }
    inked(P, ell(0, -5, 4.8, 5), C[0], '#4c2c20', 1.3);
    inked(P, ell(0, -13, 5.8, 5), C[0], '#4c2c20', 1.3);
    P.detail(ell(0, -11.4, 2.6, 2), '#f8e0bc');
    for (const s of [-1, 1]) P.detail(ell(s * 2.6, -13.6, 0.9, 1), '#2c1a18');
    P.detail(ell(0, -12, 1, 0.8), '#2c1a18');
  }
}, { lw: 0 });

// ---------- The rug: rushes plaited round and round, a fringe of leaves ----------
export const rugPiece = (w) => piece('ah:rug', [-w / 2 - 22, -6, w / 2 + 22, 32], (P) => {
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * TAU + 0.05;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    if (Math.abs(c) < 0.5) continue;
    leaf(P, c * (w / 2 - 5), 13 + s * 10.4, 13 + 4 * hash(i), Math.atan2(s * 0.24, c), 1 + (i % 3));
  }
  // (fuller at the ends than an oval lying this flat)
  const at = (a, k) => [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.72 * (w / 2) * k, 13 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.82 * 12.6 * k];
  const R = ['#8a9c54', '#f0d49c', '#c08c50', '#eacb8c', '#7c9050', '#d8a868', '#f6e0ac'];
  R.forEach((c, i) => {
    const k = 1 - i * 0.145;
    const b = poly([...Array(121)].map((_, j) => at((j / 120) * TAU, k)));
    inked(P, b, c, i ? 'rgba(70,40,26,0.55)' : INK, i ? 1.2 : 1.7);
    const n = Math.round(70 * k);
    for (let j = 0; j < n; j++) {
      const a = (j / n) * TAU;
      const q = k - 0.07;
      P.stroke([at(a, q + 0.04), at(a + 0.05, q - 0.03)], 'rgba(70,40,26,0.26)', 1, { clip: b });
    }
  });
}, { lw: 0 });

// ---------- The doorways ----------
export const westPath = () => poly(arch(WEST.hw, WEST.h, 2));
export const westPeekPiece = () => piece('ah:westpeek', [-WEST.hw - 4, -WEST.h - 4, WEST.hw + 4, 6], (P) => {
  // the Root Gate behind: its hall of roots, the sap coming down at the end of it
  const s = westPath();
  P.detail(s, rad(0, -38, 72, [[0, '#ffe09c'], [0.3, '#e8a456'], [0.7, '#96543c'], [1, '#48282c']]));
  P.detail(poly(cr([[-38, -10], [-14, -15], [14, -15], [38, -10], [40, 8], [-40, 8]], true, 4)), '#7e4a36', { clip: s });
  P.detail(poly(cr([[-7, -100], [7, -100], [6, -60], [8, -30], [11, -10], [-11, -10], [-8, -30], [-6, -60]], true, 5)), lin(0, -96, 0, -10, [[0, '#d07a2c'], [0.5, '#f4a83e'], [1, '#ffd878']]), { clip: s, stroke: 'rgba(164,84,26,0.7)', slw: 1.4 });
  for (const [x, a] of [[-3, 0.5], [0.6, 0.8], [3.6, 0.45]]) P.stroke(cr([[x * 0.7, -96], [x, -60], [x * 0.9, -34], [x * 1.4, -12]], false, 6), `rgba(255,246,208,${a})`, 1.7, { clip: s });
  inked(P, ell(0, -10, 16, 3.8), '#ffca5e', '#a4541a', 1.5, { clip: s });
  for (const [L, w] of [[[[-15, -108], [-21, -70], [-17, -40], [-24, -10], [-33, 4]], 9], [[[15, -108], [20, -70], [17, -38], [24, -10], [34, 4]], 9]]) woodLimb(P, L, () => w, { C: ['#c48a5a', '#8a5a40', '#63403a', '#452c30', '#2c1a22'], seed: w + L.length, lines: 2 });
}, { lw: 0 });
export const eastPath = () => poly(arch(EAST.hw, EAST.h, 2));
export const eastPeekPiece = () => piece('ah:eastpeek', [-EAST.hw - 4, -EAST.h - 4, EAST.hw + 4, 6], (P) => {
  // the night outside: the wood, a path going home through it
  const s = eastPath();
  P.detail(s, lin(0, -EAST.h, 0, 0, [[0, '#28346c'], [0.6, '#6474b8'], [1, '#98a8d8']]));
  for (const [x, y, r] of [[-18, -78, 1], [6, -86, 1.3], [20, -70, 0.9], [-6, -66, 0.8]]) P.detail(ell(x, y, r, r), '#fff8e0', { clip: s });
  for (const [y, c, sd] of [[-44, '#4c5c9c', 1], [-30, '#34487c', 4]]) P.detail(poly([[-44, 6], ...[...Array(45)].map((_, i) => [-44 + i * 2, y - 7 * Math.abs(Math.sin(i * 0.31 + sd)) - 3 * Math.sin(i * 0.2 + sd)]), [44, 6]]), c, { clip: s });
  P.detail(poly(cr([[-40, -16], [0, -20], [40, -16], [44, 8], [-44, 8]], true, 4)), '#4c7a64', { clip: s });
  P.detail(poly(cr([[-2, -19], [5, -19], [4, -12], [22, 4], [-22, 4], [-2, -10]], true, 5)), '#e0cc9c', { clip: s });
}, { lw: 0 });
// one of the two leaves folded shut over it (from its own side of the doorway, 0 its hinge)
export const doorLeafPiece = (s) => piece(`ah:doorleaf${s}`, [-10, -EAST.h - 12, EAST.hw + 22, 10], (P) => {
  const h = EAST.h;
  const b = poly(cr([[-4, 10], [-6, -h * 0.5], [0, -h * 0.95], [16, -h - 8], [33, -h - 5], [42, -h * 0.74], [43, -h * 0.4], [41, -h * 0.12], [37, 10]], true, 7));
  inked(P, b, lin(0, 0, 42, 0, s > 0 ? [[0, LEAF[3]], [0.5, LEAF[2]], [1, LEAF[1]]] : [[0, '#3c6c42'], [1, LEAF[2]]]), LEAF[4], 1.8);
  const mid = cr([[4, 4], [8, -h * 0.4], [16, -h * 0.94]], false, 8);
  P.stroke(mid, LEAF[4], 3.4, { clip: b });
  P.stroke(mid, LEAF[0], 1.5, { clip: b });
  for (let k = 0; k < 6; k++) {
    const y = -8 - k * 14;
    for (const d of [-1, 1]) {
      const V = cr([[6 + k * 1.6, y], [6 + k * 1.6 + d * 13, y - 9], [6 + k * 1.6 + d * 28, y - 12]], false, 5);
      P.stroke(V, rgba(LEAF[4], 0.45), 1.6, { clip: b });
      P.stroke(V.map(([x, q]) => [x, q - 1.4]), rgba(LEAF[0], 0.35), 1, { clip: b });
    }
  }
}, { lw: 0 });

// ---------- What they left about ----------
// a strip of bark peeled off the wall, and how tall each of them was, cut in the pale wood under it
export const heightPiece = () => piece('ah:heights', [-16, -78, 16, 6], (P) => {
  const b = poly(cr([[-11, 0], [-12, -16], [-10.6, -34], [-12, -52], [-9, -68], [0, -72], [9.4, -67], [11.6, -50], [10.4, -34], [12, -16], [10.6, 0], [0, 2]], true, 6));
  P.detail(b, 'rgba(255,214,150,0.35)', { stroke: 'rgba(255,214,150,0.35)', slw: 5 });
  inked(P, b, lin(-9, 0, 9, 0, [[0, '#f0c890'], [0.5, '#ffe4b4'], [1, '#e0b078']]), '#6a4028', 1.6);
  for (const x of [-4, 1.4, 5.4]) P.stroke(cr([[x, -66], [x + 1, -40], [x - 0.6, -20], [x, -1]], false, 5), 'rgba(170,110,62,0.28)', 1.1, { clip: b });
}, { lw: 0 });
// a pair of little slippers, kicked off side by side: a soft toe turned up, a bobble on it
export const slipPiece = (v) => piece(`ah:slip${v}`, [-14, -14, 14, 4], (P) => {
  const [a, b, d] = [['#f4a8b4', '#c8687c', '#54283a'], ['#9cc8e0', '#5c8cb4', '#263a5a'], ['#f4d488', '#cc944c', '#5a3c1e'], ['#b8a8e8', '#7a68b4', '#342a5c']][v];
  for (const [x, y] of [[2.6, -2.4], [-2.6, 0]]) {
    inked(P, poly(cr([[x - 7.6, y - 5.4], [x - 7, y - 0.6], [x + 5, y], [x + 8.6, y - 2.4], [x + 8.4, y - 6.4], [x + 4.6, y - 7.4], [x, y - 5]], true, 5)), lin(0, y - 7, 0, y, [[0, a], [1, b]]), d, 1.4);
    P.detail(ell(x - 3.4, y - 5.2, 3.8, 1.4), d);
    P.detail(ell(x - 3.4, y - 4.8, 2.8, 0.8), '#fff0dc');
    P.stroke([[x - 6, y - 0.2], [x + 5, y + 0.2]], '#fff0dc', 1.3);
    inked(P, ell(x + 7.6, y - 7, 2, 2), '#fff6ea', d, 1.1);
  }
}, { lw: 0 });
// little caps full of the tree's own honey light
export const capsPiece = () => piece('ah:caps', [-16, -24, 16, 4], (P) => {
  for (const [x, h, r] of [[-7, 9, 5], [6.6, 7, 4.2], [0, 15, 6.6]]) {
    inked(P, poly(cr([[x - 1.8, 1], [x - 1.4, -h], [x + 1.4, -h], [x + 1.8, 1]], true, 4)), '#fff0d0', '#6a4028', 1.3);
    inked(P, poly(cr([[x - r, -h + 0.6], [x - r * 0.8, -h - r * 0.75], [x, -h - r * 1.1], [x + r * 0.8, -h - r * 0.75], [x + r, -h + 0.6], [x, -h + 1.8]], true, 5)), rad(x, -h, r * 1.3, [[0, '#fff6c4'], [0.6, '#ffcf6a'], [1, '#e8963a']]), '#6a3a1c', 1.4);
    P.detail(ell(x - r * 0.35, -h - r * 0.6, r * 0.2, r * 0.16), 'rgba(255,255,255,0.9)');
  }
}, { lw: 0 });
// one ring of their hopping game, cut in the floor (`big` the last, home: two rings and a star's worth of rays)
export const hopPiece = (big) => piece(`ah:hop${big}`, [-18, -10, 18, 10], (P) => {
  const rs = big ? [14, 7] : [11.6];
  for (const r of rs) {
    P.detail(ell(0, 0.9, r, r * 0.46), 'rgba(0,0,0,0)', { stroke: 'rgba(255,226,168,0.55)', slw: 2 });
    P.detail(ell(0, 0, r, r * 0.46), 'rgba(0,0,0,0)', { stroke: '#4c2818', slw: 2 });
  }
  if (big) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    P.stroke([[Math.cos(a) * 8.8, Math.sin(a) * 4.1], [Math.cos(a) * 12, Math.sin(a) * 5.5]], '#4c2818', 1.5);
  }
}, { lw: 0 });
