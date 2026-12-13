// The Sky Garden's pieces (index.js places them where layout.js says), every one drawn new for the Bottle Garden (the
// player's pick, draft C, 2026-12-11; the player, 2026-12-06: "never reuse props and drawings for now, always create
// new hd ones"). A giant glass bottle lies on its side in the clouds, a whole little garden kept inside it: the glass
// (its far wall's faint aqua, its thick rim, its sheen in front), the terrarium's layers seen through it (drainage
// pebbles, a charcoal line, rich soil, turf), the round hill, the pond, the soil bank heaped up the shoulder, the round
// trees and the big one's mossy bough, the driftwood limb, the vines, the cork popped half out and its string hanging
// to the clouds, the label on the neck, the note on the bank; outside, the cloud cradle holding the bottle up, the
// cloud caught on its shoulder, the cloud floor and its fishing gap (a mist pool over a hole down to the open sky) and
// its little dock, the cloud steps, the Starlit Terrace, Rowan's watch box, the windsock, the sign, and the four ways
// out. Each is painted once (bossart/kit.js pieces) at the softer standard: thin soft outlines in each thing's own
// tone (never near-black), small detail without outlines, every end a blunt round nose. Local y 0 is the floor line;
// whatever stands on a floor runs on below it so the painter can plant it. The light: bright high sun from the upper
// east, the sky's blue in every shadow.
import { TAU, poly, ell, lin, rad, rgba, mixHex, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { GLASS, POND, PUFF, groundY, shoulderAt, NECK_AT } from './layout.js';

// the garden's own colours, light to deep
export const GL = ['#f6fffe', '#dcf8f4', '#b4eae4', '#86d0cc', '#5eb0b4', '#428e9c'];
export const CLOUD = ['#ffffff', '#f7f9ff', '#e8eefc', '#d2dcf4', '#b6c2e8', '#97a4d2'];
export const SOILC = ['#d2a47a', '#b08058', '#8c603e', '#6e4630', '#523426', '#3e2820'];
export const PEB = ['#e4e6ee', '#c2c6d6', '#9ea4bc', '#80869e', '#646a84'];
export const GRASS = ['#eefcc4', '#c8ee90', '#9ad86c', '#70ba58', '#52984a', '#3c7642'];
export const MOSS = ['#e6f8ac', '#bce47e', '#8ec860', '#66a650', '#4a8446'];
export const LEAF = ['#ecfcb8', '#c2ea84', '#92d066', '#68b256', '#4a9048', '#36703e'];
export const BARK = ['#f2dcc0', '#d4b08a', '#ae8662', '#8a6448', '#684a38', '#4e382c'];
export const DRIFTW = ['#fbf4ea', '#e6dccc', '#cbbda8', '#a9998a', '#857668', '#665a50'];
export const CORKC = ['#fcebcc', '#ecca94', '#d4a66c', '#b2824e', '#8a6240', '#684832'];
export const WATER = ['#f0fdff', '#c4effa', '#8cd8f0', '#5cbbe2', '#3c9ac6', '#2e78a4'];
export const PAPER = ['#ffffff', '#fffaf0', '#f4e8d4', '#d8c4a6', '#a88e70'];
export const STRIPE = ['#fff6f2', '#ffb0a8', '#f0726c', '#c85252'];
export const STAR = ['#fffbea', '#fff0b4', '#ffdc78', '#f4b856', '#d08e40'];
export const NIGHTS = ['#cfc6ff', '#9e92ee', '#6e62c8', '#4a3f8c', '#2e2860'];
export const CRYS = ['#f8f2ff', '#e2d4ff', '#c4aefa', '#a088e6', '#7a64c4', '#5a4aa0'];
export const VELVET = ['#ffb4c2', '#e8687e', '#c4485e', '#962e46', '#6e2034'];
export const FROST = ['#f6fdff', '#dcf2fc', '#b8e2f6', '#8cc8ea', '#64a8d6'];
export const F = () => (lettersReady() ? 'f' : 'n');
export const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const rect = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
// A box around a soft detail, `m` wider all round than it (enough for its blur), clipped to before a big cloud's own
// outline: the same picture, but the graphics card works out the big outline, and the blur, only around the detail,
// not over the whole wide picture for every one of hundreds of details. Clipped to the big outline alone, the first
// entry into the Sky Garden froze the game for 11 s (the far cloud range, back.js; the engine check, 2026-12-13).
export function around(x0, y0, x1, y1, m) {
  const p = new Path2D();
  p.rect(x0 - m, y0 - m, x1 - x0 + m * 2, y1 - y0 + m * 2);
  return p;
}
export const aroundEll = (x, y, rx, ry, m) => around(x - rx, y - ry, x + rx, y + ry, m);
export const aroundPts = (pts, m) => around(Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1])), m);
const smooth01 = (u) => u * u * (3 - 2 * u);
export const hashOf = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
const H = (L) => (L.HASH ??= hashOf(L.key));
// (a tiny stable random by a whole number: the same puff at the same world x in whichever strip draws it)
const hash01 = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---------- the glass ----------
// The bottle is painted in three slices (index.js), the base end, the body, the shoulder and neck; each builds the whole
// bottle and clips to its own stretch, so neighbours paint the very same pixels where they meet.
export function slicesOf(L) {
  const B = L.BOTTLE;
  const mid = Math.round((B.x0 + B.body) / 2);
  return [[B.x0 - 30, mid], [mid, B.body], [B.body, B.x1 + 16]];
}
// the glass's edge `inset` in from its outside, square to the curve (so the glass keeps its thickness round the shoulder)
export function edgeAt(L, x, side, inset) {
  const B = L.BOTTLE;
  if (x <= B.body) return side < 0 ? B.top + inset : B.bottom - inset;
  const k = side < 0 ? 0 : 1;
  const d = (shoulderAt(L, x + 1)[k] - shoulderAt(L, x - 1)[k]) / 2;
  const f = Math.sqrt(1 + d * d);
  return shoulderAt(L, x)[k] + (side < 0 ? inset : -inset) * f;
}
// The bottle's outline `i` in from its outside: the base end's rounded corners, the long body, the shoulder curving in
// to the neck, the neck, and at the mouth (outside only) the thick round lip; inside, the mouth stands open.
export const LIP = { w: 24, out: 10 };
export function bottlePath(L, i) {
  const B = L.BOTTLE;
  const x0 = B.x0 + i;
  const r = Math.max(6, GLASS.round - i * 0.6);
  const top = B.top + i;
  const bot = B.bottom - i;
  const p = new Path2D();
  p.moveTo(x0 + r, top);
  p.lineTo(B.body, top);
  for (let x = B.body + 8; x < B.x1; x += 8) p.lineTo(x, edgeAt(L, x, -1, i));
  if (i === 0) {
    const { w, out } = LIP;
    p.lineTo(B.x1 - w, B.n0);
    p.quadraticCurveTo(B.x1 - w + 1, B.n0 - out, B.x1 - w + 9, B.n0 - out);
    p.lineTo(B.x1 - 4, B.n0 - out);
    p.quadraticCurveTo(B.x1, B.n0 - out, B.x1, B.n0 - out + 5);
    p.lineTo(B.x1, B.n1 + out - 5);
    p.quadraticCurveTo(B.x1, B.n1 + out, B.x1 - 4, B.n1 + out);
    p.lineTo(B.x1 - w + 9, B.n1 + out);
    p.quadraticCurveTo(B.x1 - w + 1, B.n1 + out, B.x1 - w, B.n1);
  } else {
    // (flush with the mouth's face: the opening, never a sliver of glass past it)
    p.lineTo(B.x1, B.n0 + i);
    p.lineTo(B.x1, B.n1 - i);
  }
  for (let x = B.x1 - (i === 0 ? LIP.w : 0); x > B.body; x -= 8) p.lineTo(x, edgeAt(L, x, 1, i));
  p.lineTo(B.body, bot);
  p.lineTo(x0 + r, bot);
  p.quadraticCurveTo(x0, bot, x0, bot - r);
  p.lineTo(x0, top + r);
  p.quadraticCurveTo(x0, top, x0 + r, top);
  p.closePath();
  return p;
}
// the glass's inside floor at x (where the garden's layers lie)
export const innerBottom = (L, x) => edgeAt(L, Math.max(L.BOTTLE.x0, Math.min(L.BOTTLE.x1, x)), 1, GLASS.t);

// The bottle behind the walkers: its far wall's glass, a faint aqua with the sky's light lying in it, and the thick
// glass round its edge, lit from above.
export function bottlePiece(L, k) {
  const B = L.BOTTLE;
  const [a, b] = slicesOf(L)[k];
  return piece(`bg:bottle:${H(L)}:${k}`, [a, B.top - LIP.out - 6, b, B.bottom + 6], (P) => {
    const outer = bottlePath(L, 0);
    const inner = bottlePath(L, GLASS.t);
    const tile = rect(a, B.top - 40, b, B.bottom + 40);
    // the far wall
    P.add(inner, lin(0, B.top, 0, B.bottom, [[0, rgba(GL[1], 0.3)], [0.35, rgba(GL[2], 0.2)], [1, rgba(GL[3], 0.32)]]), false, { clip: tile });
    const along = (y0, x0 = B.x0 + 10, x1 = B.x1) => {
      const pts = [];
      for (let x = x0; x <= x1; x += 24) pts.push([x, y0(x)]);
      return pts;
    };
    // its curve: deeper just under the top and over the floor, the sky's light lying a third of the way down
    P.band(inner, along((x) => edgeAt(L, x, -1, GLASS.t + 20)), 30, rgba(GL[5], 0.12), { clip: [inner, tile], blur: 9 });
    P.band(inner, along((x) => { const [t0, b0] = shoulderAt(L, x); return t0 + (b0 - t0) * 0.32; }), 40, rgba('#ffffff', 0.13), { clip: [inner, tile], blur: 12 });
    // the garden's own rain beaded on the inside of the glass: droplets thick just under its top, thinning out further
    // down, each with its bright spot and its darker lower rim
    // (spaced so none touches another, each its own round bead)
    for (let x = Math.ceil(Math.max(a, B.x0 + 24) / 11) * 11; x < Math.min(b, B.x1 - 30); x += 11) {
      for (let row = 0; row < 12; row++) {
        const h = hash01(x * 1.7 + row * 13.3);
        if (h < row * 0.072) continue;
        const r = 1.3 + hash01(x * 2.9 + row) * (2.2 - row * 0.12);
        const px = x + (hash01(x + row * 5.1) - 0.5) * 3 + (row % 2) * 5.5;
        const py = edgeAt(L, px, -1, GLASS.t + 6 + row * 10 + h * 1.5);
        if (py > shoulderAt(L, px)[1] - 30) continue;
        P.add(ell(px, py, r, r * 1.1), lin(0, py - r, 0, py + r, [[0, rgba('#ffffff', 0.5)], [1, rgba(GL[2], 0.6)]]), true, { lw: 0.6, lc: rgba(GL[5], 0.55), clip: [inner, tile] });
        P.detail(ell(px - r * 0.3, py - r * 0.35, r * 0.35, r * 0.3), rgba('#ffffff', 0.95), { clip: [inner, tile] });
      }
    }
    // the far wall's own faint rim showing through: the bottle's round seen end on, a soft pale arc at the base end
    P.band(inner, [[B.x0 + 40, B.top + 26], [B.x0 + 22, B.mid], [B.x0 + 40, B.bottom - 26]], 6, rgba('#ffffff', 0.3), { clip: [inner, tile], blur: 3 });
    // the glass round the edge
    const ring = new Path2D();
    ring.addPath(outer);
    ring.addPath(inner);
    // (cut at the mouth's face: the inside runs on out through the open mouth, never leaving slivers of glass past it)
    const mouth = rect(a, B.top - 40, Math.min(b, B.x1 + 1), B.bottom + 40);
    P.add(ring, lin(0, B.top - LIP.out, 0, B.bottom + LIP.out, [[0, GL[0]], [0.12, GL[2]], [0.5, GL[3]], [0.88, GL[3]], [1, GL[4]]]), true, { rule: 'evenodd', clip: mouth, lineClip: mouth, lw: 1.3, lc: GL[5] });
    // its lit top edge and a cool shade along its underside
    P.band(ring, along((x) => edgeAt(L, x, -1, 3.5), B.x0 + 14, B.x1 - 6), 3, rgba('#ffffff', 0.9), { clip: [ring, tile], blur: 0.8, rule: 'evenodd' });
    P.band(ring, along((x) => edgeAt(L, x, 1, 4), B.x0 + 14, B.x1 - 6), 4, rgba(GL[5], 0.45), { clip: [ring, tile], blur: 1.4 });
    // the thick glass of the base, greener, a bubble or two caught in it
    P.detail(rect(B.x0, B.top, B.x0 + GLASS.t + 2, B.bottom), lin(B.x0, 0, B.x0 + GLASS.t, 0, [[0, rgba(GL[4], 0.3)], [1, rgba(GL[1], 0.2)]]), { clip: [ring, tile] });
    const r = rng(5);
    for (let q = 0; q < 9; q++) {
      const y = B.top + 30 + r() * (B.bottom - B.top - 60);
      const x = B.x0 + 3 + r() * (GLASS.t - 4);
      P.add(ell(x, y, 1.3 + r() * 1.2, 1.3 + r() * 1.2), rgba('#ffffff', 0.6), true, { lw: 0.4, lc: GL[4], clip: tile });
    }
    // the mouth's lip: a rounded roll of glass, its highlight
    P.band(outer, [[B.x1 - LIP.w + 6, B.n0 - LIP.out + 3], [B.x1 - 3, B.n0 - LIP.out + 3]], 2.4, rgba('#ffffff', 0.9), { clip: tile, blur: 0.6 });
    P.band(outer, [[B.x1 - 2.5, B.n0 - 2], [B.x1 - 2.5, B.n1 + 2]], 2.2, rgba('#ffffff', 0.6), { clip: tile, blur: 0.8 });
  }, { out: GL[5], lw: 1.3 });
}
// The glass in front of the walkers: only its sheen, so whoever is inside shows clearly through it: a faint wash, the
// long bright streaks along its curve, a glare at the base end and on the shoulder.
// (the sheen is see-through: index.js draws it at SHEEN opacity, each colour here brought up to make up for it)
export const SHEEN = 0.45;
const sheen = (c, a) => rgba(c, Math.min(1, a / SHEEN));
export function glassFrontPiece(L, k) {
  const B = L.BOTTLE;
  const [a, b] = slicesOf(L)[k];
  return piece(`bg:glass:${H(L)}:${k}`, [a, B.top - LIP.out - 6, b, B.bottom + 6], (P) => {
    const outer = bottlePath(L, 0);
    const tile = rect(a, B.top - 40, b, B.bottom + 40);
    const clip = [outer, tile];
    P.detail(outer, sheen(GL[0], 0.05), { clip: tile });
    const along = (f, x0, x1, step = 20) => {
      const pts = [];
      for (let x = x0; x <= x1; x += step) pts.push([x, f(x)]);
      return pts;
    };
    // the long soft sheen just under the top, and a thin bright streak in it, broken where the curve turns
    P.band(outer, along((x) => edgeAt(L, x, -1, 36), B.x0 + 60, B.x1 - 40), (u) => 16 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.02)), sheen('#ffffff', 0.1), { clip, blur: 5 });
    for (const [u0, u1] of [[0.04, 0.3], [0.36, 0.62], [0.7, 0.8], [0.86, 0.97]]) {
      const x0 = B.x0 + (B.x1 - B.x0) * u0;
      const x1 = B.x0 + (B.x1 - B.x0) * u1;
      P.band(outer, along((x) => edgeAt(L, x, -1, 26), x0, x1, 12), (u) => 3 * Math.sin(Math.PI * u) + 0.4, sheen('#ffffff', 0.55), { clip, blur: 1 });
    }
    // a lower, fainter one over the floor
    P.band(outer, along((x) => edgeAt(L, x, 1, 22), B.x0 + 80, B.x1 - 60), (u) => 8 * Math.sin(Math.PI * u), sheen('#ffffff', 0.1), { clip, blur: 4 });
    // the base end's glare, standing up its rounded end
    P.band(outer, [[B.x0 + 26, B.top + 60], [B.x0 + 22, B.mid], [B.x0 + 26, B.bottom - 60]], (u) => 7 * Math.sin(Math.PI * u) + 0.5, sheen('#ffffff', 0.28), { clip, blur: 2 });
    // round glints where the light catches the curve hardest
    const n = NECK_AT(B);
    for (const [x, y, rx, ry] of [[B.x0 + 30, B.top + 30, 6, 3], [(B.body + n) / 2, edgeAt(L, (B.body + n) / 2, -1, 22), 9, 3.5], [B.x1 - 60, B.n0 + 22, 7, 2.6]]) {
      P.detail(ell(x, y, rx, ry, -0.2), sheen('#ffffff', 0.55), { clip, blur: 1.2 });
    }
  }, { out: GL[5], lw: 1 });
}

// The paper label stuck on the neck's far side: SKY GARDEN, a little sprout drawn on it, keep UPRIGHT with its arrow.
// (Local 0, 0 is its middle.)
export const LABEL = { w: 150, h: 98 };
export function labelPiece() {
  const { w, h } = LABEL;
  return piece(`bg:label:${F()}`, [-w / 2 - 4, -h / 2 - 4, w / 2 + 4, h / 2 + 4], (P) => {
    const p = soft([[-w / 2, -h / 2 + 2], [0, -h / 2 - 2], [w / 2, -h / 2 + 2], [w / 2, h / 2 - 2], [0, h / 2 + 2], [-w / 2, h / 2 - 2]], 7);
    P.add(p, lin(0, -h / 2, 0, h / 2, [[0, PAPER[2]], [0.18, PAPER[1]], [0.8, PAPER[1]], [1, PAPER[3]]]), true, { lw: 1, lc: PAPER[4] });
    // its printed borders
    P.band(p, [[-w / 2 + 7, -h / 2 + 8], [0, -h / 2 + 5], [w / 2 - 7, -h / 2 + 8]], 1.6, rgba('#4a8a6a', 0.8), { clip: p });
    P.band(p, [[-w / 2 + 7, h / 2 - 8], [0, h / 2 - 5], [w / 2 - 7, h / 2 - 8]], 1.6, rgba('#4a8a6a', 0.8), { clip: p });
    // the sprout: a soil mound, a stem, two round leaves
    P.add(curve([[-12, 6], [0, 0], [12, 6], [0, 8]]), SOILC[2], true, { lw: 0.7, lc: SOILC[4] });
    P.band(null, [[0, 4], [0.5, -4], [0, -12]], 1.4, GRASS[4]);
    P.add(ell(-6, -13, 6, 3.4, -0.5), lin(-10, 0, 0, 0, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 0.7, lc: GRASS[5] });
    P.add(ell(6, -15, 6, 3.4, 0.5), lin(0, 0, 10, 0, [[0, GRASS[2]], [1, GRASS[4]]]), true, { lw: 0.7, lc: GRASS[5] });
    letterWords(P, 0, -31, 'SKY GARDEN', 'bgLabel', w - 18);
    letterWords(P, 4, 26, 'keep UPRIGHT', 'bgSmall', w - 40);
    // the arrow
    P.band(null, [[-38, 31], [-38, 20]], 1.6, '#c85a5a');
    P.add(poly([[-42, 22], [-38, 16], [-34, 22]]), '#c85a5a', false);
    // a crease and a curling corner
    P.band(p, [[w / 2 - 30, -h / 2], [w / 2 - 22, h / 2]], 3, rgba(PAPER[3], 0.25), { clip: p, blur: 2 });
    P.add(curve([[w / 2 - 14, h / 2 - 2], [w / 2 - 2, h / 2 - 14], [w / 2 - 6, h / 2 - 4]]), PAPER[2], true, { lw: 0.7, lc: PAPER[4] });
  }, { out: PAPER[4], lw: 1 });
}

// ---------- the garden inside ----------
// The soil's top at x: the floor, the round hill's crown and its shoulders, the bank heaped up the shoulder.
export const HILL_SH = 74;
export function soilTop(L, x) {
  let y = L.SOIL.y;
  for (const h of L.HILLS) {
    if (x >= h.x0 && x <= h.x1) y = Math.min(y, h.y);
    else {
      const d = x < h.x0 ? h.x0 - x : x - h.x1;
      if (d < HILL_SH) y = Math.min(y, h.y + (L.SOIL.y - h.y) * smooth01(d / HILL_SH));
    }
  }
  if (L.BANK && x >= L.BANK.x0) y = Math.min(y, L.BANK.y);
  return y;
}
export const POND_DEEP = 46;
const pondY = (L, x) => {
  const S = L.SOIL;
  const u = (x - S.p0) / (S.p1 - S.p0);
  return S.y + POND_DEEP * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, u))), 0.7);
};
// where the soil runs out up the shoulder: the first place past the bank's cliff with less than a few px of it left
export function soilEnd(L) {
  const B = L.BOTTLE;
  if (!L.BANK) return B.x1;
  for (let x = L.BANK.x0 + 20; x < B.x1; x += 2) if (innerBottom(L, x) - L.BANK.y < 8) return x;
  return B.x1;
}
function soilLine(L, a, b) {
  const S = L.SOIL;
  const pts = [];
  const xs = [];
  for (let x = a; x <= b; x += 6) xs.push(x);
  if (L.BANK && L.BANK.x0 > a && L.BANK.x0 < b) xs.push(L.BANK.x0 - 0.5, L.BANK.x0 + 0.5);
  xs.push(S.p0, S.p1);
  xs.sort((p, q) => p - q);
  for (const x of xs) {
    if (x > S.p0 && x < S.p1) pts.push([x, pondY(L, x)]);
    else if (L.BANK && x > L.BANK.x0 - 1 && x < L.BANK.x0) pts.push([x, S.y]);
    else if (L.BANK && x >= L.BANK.x0 && x < L.BANK.x0 + 8) pts.push([x, L.BANK.y + 8 - Math.sqrt(Math.max(0, 64 - (L.BANK.x0 + 8 - x) ** 2))]);
    else pts.push([x, soilTop(L, x)]);
  }
  return pts;
}
// The terrarium's layers, seen through the glass: drainage pebbles on the glass floor, a dark line of charcoal, the rich
// soil with the trees' roots spreading in it, its turf and grass tufts and tiny flowers on top; the pond sunk in it, the
// water seen right through to its pebbly bottom; the bank's soil cliff with roots hanging out of it.
export function soilPiece(L, k) {
  const B = L.BOTTLE;
  const S = L.SOIL;
  const [a, b] = slicesOf(L)[k];
  const top = Math.min(S.y, ...(L.HILLS.map((h) => h.y)), L.BANK?.y ?? S.y) - 24;
  return piece(`bg:soil:${H(L)}:${k}`, [a, top, b, B.bottom + 4], (P) => {
    const inner = bottlePath(L, GLASS.t);
    const tile = rect(a, top - 10, b, B.bottom + 20);
    const clip = [inner, tile];
    // (ending blunt and rounded where it runs out against the neck's glass floor, never thinning to a point)
    const end = soilEnd(L);
    let line = soilLine(L, Math.max(a, B.x0) - 12, Math.min(b, end) + 12);
    if (end < b + 12) line = [...line.filter(([x]) => x <= end - 4), [end - 1.5, soilTop(L, end) + 0.8], [end, soilTop(L, end) + 3]];
    const lastX = line[line.length - 1][0];
    const soil = poly([...line, [lastX, B.bottom + 10], [line[0][0], B.bottom + 10]]);
    // (outlined along its top only: never down the slice's own sides, nor along the glass floor under it, nor out
    // past the base's glass, where the soil's own end is tucked into the glass)
    const x0 = Math.max(a, S.x0 + 1);
    const floorEdge = [];
    for (let x = b; x >= x0; x -= 8) floorEdge.push([x, innerBottom(L, x) - 2]);
    const lineTile = poly([[x0, top - 10], [b, top - 10], ...floorEdge, [x0, innerBottom(L, x0) - 2]]);
    P.add(soil, lin(0, top, 0, B.bottom, [[0, SOILC[1]], [0.45, SOILC[2]], [1, SOILC[3]]]), true, { clip, lineClip: lineTile, lw: 1, lc: SOILC[5] });
    const sc = [soil, inner, tile];
    // the pebbles and the charcoal, following the glass floor up the shoulder
    const floorLine = (d) => {
      const pts = [];
      for (let x = Math.max(a, B.x0) - 12; x <= Math.min(b, B.x1) + 12; x += 10) pts.push([x, innerBottom(L, x) - d + Math.sin(x * 0.05) * 2]);
      return pts;
    };
    const pl = floorLine(17);
    const peb = poly([...pl, [pl[pl.length - 1][0], B.bottom + 10], [pl[0][0], B.bottom + 10]]);
    P.detail(peb, lin(0, B.bottom - 30, 0, B.bottom, [[0, PEB[2]], [1, PEB[3]]]), { clip: sc });
    // (each its own pebble, side by side, never one tucked behind another as a sliver)
    for (let x = Math.floor(a / 12) * 12; x < b + 12; x += 12) {
      for (let row = 0; row < 2; row++) {
        const h = hash01(x * 3 + row);
        const px = x + h * 1.6 + (row % 2) * 6;
        // (only where the soil is deep enough to lie on them: none on the neck's bare glass floor)
        if (innerBottom(L, px) - soilTop(L, px) < 30) continue;
        const rx = 3 + hash01(x + row * 17) * 1.8;
        // (nor tucked into the base's round corner, where the glass would cut them into slivers, nor across the edge of
        // this slice, where the slice would)
        if (px < B.x0 + GLASS.t + GLASS.round || Math.abs(px - a) < rx + 1 || Math.abs(px - b) < rx + 1) continue;
        // (each lying whole on the glass floor, never cut into a sliver by it)
        const py = innerBottom(L, px) - 1 - rx * 0.78 - row * 8.6 - h * 0.6;
        P.add(ell(px, py, rx, rx * 0.78, h), lin(px - rx, py - rx, px + rx, py + rx, [[0, PEB[0]], [1, PEB[2]]]), true, { lw: 0.5, lc: PEB[4], clip: [peb, soil, inner, tile], lineClip: inner });
      }
    }
    P.band(soil, floorLine(19), 3.4, rgba('#3a2e38', 0.55), { clip: sc, blur: 0.8 });
    for (let x = Math.floor(a / 7) * 7; x < b; x += 7) {
      const h = hash01(x * 5 + 1);
      if (innerBottom(L, x) - soilTop(L, x) < 30) continue;
      P.detail(ell(x + h * 5, innerBottom(L, x) - 19 + (h - 0.5) * 3, 1.4 + h, 1.1), rgba('#2a2228', 0.6), { clip: sc });
    }
    // its layers: soft darker seams lying along under its top, wavering a little, only where it's deep enough to hold them
    for (const [d, w, al] of [[24, 2.4, 0.32], [46, 3, 0.26], [84, 3.4, 0.24], [128, 4, 0.22]]) {
      let run = [];
      const flush = () => {
        if (run.length > 2) P.band(soil, run, w, rgba(SOILC[4], al), { clip: sc, blur: 1 });
        run = [];
      };
      for (let x = Math.max(a, B.x0) - 10; x <= Math.min(b, end) + 10; x += 12) {
        if (innerBottom(L, x) - soilTop(L, x) < d + 26) { flush(); continue; }
        run.push([x, soilTop(L, x) + d + Math.sin(x * 0.031 + d) * 3]);
      }
      flush();
    }
    // the soil's specks and little stones
    for (let x = Math.floor(a / 11) * 11; x < b; x += 11) {
      const h = hash01(x * 7 + 3);
      const y = soilTop(L, x) + 16 + h * Math.max(0, innerBottom(L, x) - soilTop(L, x) - 50);
      P.detail(ell(x + h * 6, y, 1.4, 1), rgba(SOILC[0], 0.5), { clip: sc });
      if (h > 0.82) P.add(ell(x + 4, y + 6, 3.4, 2.4, h), lin(0, y + 4, 0, y + 9, [[0, PEB[1]], [1, PEB[3]]]), true, { lw: 0.5, lc: PEB[4], clip: sc, lineClip: inner });
      else if (h < 0.3) P.detail(ell(x - 2, y + 8, 1.6, 1.2), rgba(SOILC[5], 0.45), { clip: sc });
    }
    // the trees' roots spreading through it
    for (const t of L.TREES) {
      if (t.x < a - 120 || t.x > b + 120) continue;
      const s = t.big ? 1.25 : 1;
      for (const [dx, dy, ex] of [[-1, 0.6, -46], [1, 0.7, 52], [-0.4, 1, -14], [0.5, 1, 22], [0, 1.2, 4]]) {
        const pts = [[t.x + dx * 6 * s, t.y + 4], [t.x + ex * 0.5 * s, t.y + 18 * dy * s], [t.x + ex * s, t.y + 30 * dy * s + Math.abs(ex) * 0.2]];
        P.band(soil, pts, (u) => 4.2 * s * (1 - u) + 0.7, rgba(SOILC[4], 0.55), { clip: sc, blur: 0.5 });
        P.band(soil, pts.map(([x, y]) => [x - 1, y - 1]), (u) => 1.4 * (1 - u), rgba(SOILC[0], 0.35), { clip: sc });
      }
    }
    // the bank's cliff: roots hanging out of it, its turf rolling over the top
    if (L.BANK && L.BANK.x0 > a - 40 && L.BANK.x0 < b + 40) {
      const x = L.BANK.x0;
      for (const [dy, l, dx] of [[16, 30, -3], [44, 22, -2], [70, 36, -4], [104, 18, -2]]) {
        const y = L.BANK.y + dy;
        P.band(null, [[x + 1, y], [x + dx, y + l * 0.5], [x + dx * 1.6, y + l]], (u) => 2.2 * (1 - u) + 0.6, rgba(SOILC[4], 0.8), { clip: tile });
      }
      P.band(soil, [[x + 2, L.BANK.y + 12], [x + 4, S.y - 4]], 6, rgba(SOILC[5], 0.3), { clip: sc, blur: 3 });
    }
    // the pond: its far bank behind the water, then the water down to its pebbly bottom
    if (S.p1 > a - 20 && S.p0 < b + 20) {
      const back = curve([[S.p0 - 14, S.y + 1], [S.p0 + 2, S.y + POND.back + 2], [S.p0 + 30, S.y + POND.back], [S.p1 - 30, S.y + POND.back], [S.p1 - 2, S.y + POND.back + 2], [S.p1 + 14, S.y + 1], [(S.p0 + S.p1) / 2, S.y + 2]]);
      P.add(back, lin(0, S.y + POND.back - 3, 0, S.y, [[0, GRASS[3]], [1, GRASS[4]]]), true, { lw: 0.9, lc: GRASS[5], clip: tile });
      const wl = [];
      for (let x = S.p0; x <= S.p1; x += 6) wl.push([x, Math.max(S.y + POND.surf, pondY(L, x))]);
      const water = poly([[S.p0, S.y + POND.surf], [S.p1, S.y + POND.surf], ...wl.reverse()]);
      P.add(water, lin(0, S.y + POND.surf, 0, S.y + POND_DEEP, [[0, rgba(WATER[2], 0.9)], [0.6, rgba(WATER[3], 0.92)], [1, rgba(WATER[4], 0.95)]]), true, { lw: 1, lc: WATER[5], clip: tile });
      for (let x = S.p0 + 14; x < S.p1 - 10; x += 12) {
        const h = hash01(x);
        if (Math.abs(x - a) < 6 || Math.abs(x - b) < 6) continue;
        const y = pondY(L, x) - 2 - h * 3;
        P.add(ell(x, y, 3 + h * 2.4, 2.2 + h), lin(0, y - 3, 0, y + 3, [[0, PEB[1]], [1, PEB[3]]]), true, { lw: 0.4, lc: PEB[4], clip: [water, tile] });
      }
      // the light coming down through it
      for (let q = 0; q < 5; q++) {
        const x = S.p0 + 30 + q * ((S.p1 - S.p0 - 60) / 4);
        P.band(water, [[x, S.y + POND.surf], [x + 10, S.y + POND_DEEP]], 7, rgba('#ffffff', 0.12), { clip: [water, tile], blur: 3 });
      }
      P.band(water, [[S.p0 + 4, S.y + POND.surf + 1], [S.p1 - 4, S.y + POND.surf + 1]], 1.6, rgba('#ffffff', 0.85), { clip: [water, tile] });
    }
    // the turf along the top, its grass tufts and tiny flowers (none on the pond)
    const turfRuns = [];
    let run = [];
    for (const pt of line) {
      const wet = pt[0] > S.p0 - 2 && pt[0] < S.p1 + 2;
      if (wet) {
        if (run.length > 1) turfRuns.push(run);
        run = [];
      } else run.push(pt);
    }
    if (run.length > 1) turfRuns.push(run);
    for (const r of turfRuns) {
      P.band(soil, r.map(([x, y]) => [x, y + 5]), 11, lin(0, S.y - 160, 0, S.y + 14, [[0, GRASS[2]], [1, GRASS[3]]]), { clip: sc });
      P.band(soil, r.map(([x, y]) => [x, y + 10]), 2, rgba(GRASS[5], 0.4), { clip: sc, blur: 1 });
    }
    for (let x = Math.floor(a / 5) * 5; x < b; x += 5) {
      if (x < B.x0 + GLASS.t + 3 || (x > S.p0 - 4 && x < S.p1 + 4) || x > (L.BANK?.neck ?? B.body) + 20) continue;
      if (L.BANK && Math.abs(x - L.BANK.x0) < 3) continue;
      const h = hash01(x * 11);
      const y = soilTop(L, x) + 2;
      const hh = 4 + h * 5;
      const lean = (h - 0.5) * 4;
      P.add(curve([[x - 1.8, y + 2], [x + lean * 0.4, y - hh * 0.6], [x + lean, y - hh], [x + 1.8, y + 2]]), h > 0.5 ? GRASS[2] : GRASS[3], true, { lw: 0.5, lc: GRASS[5], clip: tile });
      if (h > 0.93) {
        const fc = [['#ffffff', '#ffe27a'], ['#ffd0e4', '#ffffff'], ['#fff2a0', '#f4a850']][Math.floor(h * 997) % 3];
        P.band(null, [[x + 2, y + 1], [x + 2.5, y - 9]], 0.9, GRASS[4]);
        for (let q = 0; q < 5; q++) P.add(ell(x + 2.5 + Math.cos((q / 5) * TAU) * 2.2, y - 10 + Math.sin((q / 5) * TAU) * 2.2, 1.6, 1.6), fc[0], true, { lw: 0.35, lc: '#c89aa8' });
        P.detail(ell(x + 2.5, y - 10, 1.1, 1.1), fc[1]);
      }
    }
  }, { out: SOILC[5], lw: 1 });
}

// A round tree: a slim trunk with a little root flare, and its round crown of soft leaf clumps, lit from the upper east.
export function treePiece(big = false) {
  const s = big ? 1.25 : 1;
  return piece(`bg:tree:${big ? 'big' : 'small'}`, [-74 * s, -180 * s, 74 * s, 12], (P) => {
    const trunk = curve([[-16 * s, 8], [-12 * s, 1], [-7 * s, -10 * s], [-6 * s, -50 * s], [-4 * s, -86 * s], [4 * s, -86 * s], [6 * s, -50 * s], [7 * s, -10 * s], [12 * s, 1], [16 * s, 8], [0, 10]]);
    P.add(trunk, lin(-10 * s, 0, 10 * s, 0, [[0, BARK[3]], [0.4, BARK[2]], [1, BARK[4]]]), true, { lw: 1, lc: BARK[5] });
    P.band(trunk, [[3 * s, 4], [3 * s, -80 * s]], 2.4 * s, rgba(BARK[1], 0.5), { clip: trunk, blur: 1 });
    P.band(trunk, [[-3 * s, -14 * s], [-2 * s, -40 * s]], 1.2, rgba(BARK[5], 0.35), { clip: trunk });
    // two little boughs forking up into the crown
    for (const sd of [-1, 1]) P.band(null, [[0, -66 * s], [sd * 12 * s, -84 * s], [sd * 20 * s, -96 * s]], (u) => 3.4 * s * (1 - u) + 1, BARK[3]);
    const lobes = [[0, -122, 54], [-34, -102, 34], [36, -104, 36], [-14, -152, 30], [20, -150, 28]].map(([x, y, r]) => [x * s, y * s, r * s]);
    const crown = new Path2D();
    for (const [x, y, r] of lobes) crown.addPath(ell(x, y, r, r * 0.92));
    // (one round silhouette, each lobe shaded inside it: no lobe left as a sliver behind another)
    P.add(crown, rad(0, -150 * s, 90 * s, [[0, LEAF[1]], [0.6, LEAF[2]], [1, LEAF[3]]]), true, { lw: 1.1, lc: LEAF[5] });
    for (const [x, y, r] of lobes) {
      P.detail(ell(x, y, r, r * 0.92), rad(x + r * 0.3, y - r * 0.4, r * 1.3, [[0, rgba(LEAF[1], 0.9)], [0.55, rgba(LEAF[2], 0.5)], [1, rgba(LEAF[3], 0)]]), { clip: crown });
      P.detail(ell(x + r * 0.15, y + r * 0.62, r * 0.85, r * 0.3), rgba(LEAF[4], 0.28), { clip: crown, blur: 2 });
    }
    // the shade under the crown and round its far side, the leaf clumps catching the light
    P.detail(ell(-10 * s, -92 * s, 66 * s, 30 * s), rgba(LEAF[5], 0.3), { clip: crown, blur: 6 });
    const r = rng(big ? 23 : 29);
    for (let q = 0; q < 34; q++) {
      const a = r() * TAU;
      const d = Math.sqrt(r()) * 54 * s;
      const x = Math.cos(a) * d;
      const y = -124 * s + Math.sin(a) * d * 0.85;
      const rr = (5 + r() * 5) * s;
      P.detail(ell(x, y, rr, rr * 0.78), rgba(LEAF[4], 0.32), { clip: crown, blur: 1 });
      P.detail(ell(x - rr * 0.15, y - rr * 0.3, rr * 0.8, rr * 0.5), rgba(LEAF[0], 0.4 + (y < -130 * s ? 0.2 : 0)), { clip: crown, blur: 0.8 });
    }
    P.detail(ell(22 * s, -150 * s, 20 * s, 10 * s, -0.4), rgba('#ffffff', 0.25), { clip: crown, blur: 4 });
    // a few round pale blossoms
    for (const [x, y] of [[-30, -110], [12, -138], [40, -100], [-6, -96], [-20, -150]]) {
      P.add(ell(x * s, y * s, 2.6 * s, 2.6 * s), '#fff4f6', true, { lw: 0.5, lc: '#e8a8b8' });
      P.detail(ell(x * s, y * s, 0.9 * s, 0.9 * s), '#ffd27a');
    }
  }, { out: LEAF[5], lw: 1.1 });
}

// The big round tree's great mossy bough, reaching out flat from its trunk: you walk along its cushion of moss. (Built
// where the layout says: from the trunk to the ledge's east end, the moss's top at the ledge's height.)
export function boughPiece(L, m) {
  const t = m.tree;
  const y = m.y;
  return piece(`bg:bough:${H(L)}:${m.x0}`, [t.x - 24, y - 16, m.x1 + 26, y + 56], (P) => {
    const tx = t.x;
    const body = curve([[tx - 8, y + 2], [tx + 30, y + 3], [m.x1 - 40, y + 4], [m.x1 + 8, y + 5], [m.x1 + 14, y + 12], [m.x1 + 6, y + 19], [m.x1 - 40, y + 20], [tx + 60, y + 26], [tx + 16, y + 38], [tx - 6, y + 52], [tx - 10, y + 24]]);
    P.add(body, lin(0, y, 0, y + 40, [[0, BARK[2]], [0.6, BARK[3]], [1, BARK[4]]]), true, { lw: 1, lc: BARK[5] });
    P.band(body, [[tx, y + 14], [m.x1 - 10, y + 12]], 1.4, rgba(BARK[5], 0.35), { clip: body });
    P.band(body, [[tx + 20, y + 22], [m.x1 - 60, y + 16]], 1.1, rgba(BARK[0], 0.4), { clip: body });
    // the moss cushion on top, in soft round lumps
    const top = [];
    for (let x = tx - 4; x <= m.x1 + 6; x += 12) top.push([x, y - 3 - Math.abs(Math.sin(x * 0.21)) * 3]);
    const moss = curve([[tx - 8, y + 6], ...top, [m.x1 + 10, y + 3], [m.x1 + 8, y + 8], [m.x1 - 30, y + 8], [tx + 30, y + 9]]);
    P.add(moss, lin(0, y - 6, 0, y + 9, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
    for (let x = tx + 6; x < m.x1; x += 9) P.detail(ell(x + hash01(x) * 4, y - 1, 2.4, 1.4), rgba(MOSS[0], 0.6), { clip: moss });
    // moss hanging off its underside in soft tapering strands
    for (const [u, l] of [[0.18, 16], [0.34, 24], [0.52, 12], [0.7, 20], [0.86, 14]]) {
      const x = tx + 20 + (m.x1 - tx - 30) * u;
      const y0 = y + 20 - u * 2;
      // (round-nosed: soft drips, never a point)
      P.add(curve([[x - 3, y0 - 2], [x - 2.8, y0 + l * 0.6], [x - 2, y0 + l - 1.4], [x, y0 + l], [x + 2, y0 + l - 1.4], [x + 2.8, y0 + l * 0.6], [x + 3, y0 - 2]]), lin(0, y0, 0, y0 + l, [[0, MOSS[2]], [1, MOSS[3]]]), true, { lw: 0.6, lc: MOSS[4] });
    }
    // a little tuft of leaves at its tip
    for (const [dx, dy, a] of [[6, -6, -0.6], [14, -2, 0.1], [10, 4, 0.7]]) P.add(ell(m.x1 + dx, y + dy, 6, 3, a), lin(0, y - 8, 0, y + 6, [[0, LEAF[1]], [1, LEAF[3]]]), true, { lw: 0.6, lc: LEAF[5] });
  }, { out: BARK[5], lw: 1 });
}
// A long limb of old terrarium driftwood, silver-grey and smooth, its root standing on the floor under its east end
// (planted there), turning up and over into the long limb you walk along, moss on top, a fern on its stub.
export function driftPiece(L, d) {
  const { x: fx, y: fy } = d.foot;
  const y = d.y;
  return piece(`bg:drift:${H(L)}:${d.x0}`, [d.x0 - 16, y - 30, fx + 44, fy + 12], (P) => {
    const body = curve([
      [d.x0 - 10, y + 9], [d.x0 + 4, y + 1], [fx - 40, y + 1], [fx - 4, y + 2], [fx + 16, y + 10], [fx + 22, y + 34], [fx + 18, fy - 30],
      [fx + 22, fy - 8], [fx + 38, fy + 6], [fx + 20, fy + 8], [fx + 4, fy + 3], [fx - 8, fy + 8], [fx - 22, fy + 8], [fx - 38, fy + 6],
      [fx - 20, fy - 8], [fx - 12, fy - 30], [fx - 10, y + 36], [fx - 26, y + 24], [fx - 70, y + 21], [d.x0 + 30, y + 19], [d.x0 + 2, y + 17],
    ]);
    P.add(body, lin(d.x0, y, fx + 30, fy, [[0, DRIFTW[1]], [0.5, DRIFTW[2]], [1, DRIFTW[3]]]), true, { lw: 1, lc: DRIFTW[5] });
    // the grain running along it
    for (const [o, c, w] of [[6, DRIFTW[0], 1.6], [12, DRIFTW[4], 1], [16, DRIFTW[0], 1]]) {
      P.band(body, [[d.x0 + 10, y + o], [fx - 30, y + o], [fx - 2 + o * 0.6, y + o + 14], [fx + o * 0.4 - 4, fy - 20]], w, rgba(c, 0.5), { clip: body, blur: 0.6 });
    }
    // a knot hole, and the stub with its fern
    P.add(ell(fx - 2, y + 54, 5, 3.6), DRIFTW[4], true, { lw: 0.6, lc: DRIFTW[5], clip: body });
    const stub = curve([[fx + 8, y + 12], [fx + 18, y - 4], [fx + 24, y - 14], [fx + 30, y - 10], [fx + 22, y + 4], [fx + 18, y + 16]]);
    P.add(stub, lin(0, y - 14, 0, y + 16, [[0, DRIFTW[1]], [1, DRIFTW[3]]]), true, { lw: 0.9, lc: DRIFTW[5] });
    for (const [a, l] of [[-1.9, 18], [-1.3, 22], [-0.7, 16]]) {
      const pts = [];
      for (let u = 0; u <= 1.001; u += 0.25) pts.push([fx + 26 + Math.cos(a) * l * u + u * u * 4, y - 12 + Math.sin(a) * l * u + u * u * 6]);
      P.band(null, pts, (u) => 3.4 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) + 0.5, GRASS[3]);
    }
    // moss along its top
    const top = [];
    for (let x = d.x0 - 2; x <= fx + 8; x += 12) top.push([x, y - 3 - Math.abs(Math.sin(x * 0.17)) * 3]);
    const moss = curve([[d.x0 - 6, y + 5], ...top, [fx + 14, y + 6], [fx - 20, y + 8], [d.x0 + 20, y + 7]]);
    P.add(moss, lin(0, y - 6, 0, y + 8, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
    for (let x = d.x0 + 4; x < fx; x += 10) P.detail(ell(x + hash01(x) * 4, y - 1, 2.4, 1.3), rgba(MOSS[0], 0.6), { clip: moss });
    // moss tufts round its root on the floor
    for (const dx of [-30, 0, 28]) P.add(curve([[fx + dx - 9, fy + 2], [fx + dx - 5, fy - 5], [fx + dx + 4, fy - 6], [fx + dx + 9, fy + 2]]), MOSS[2], true, { lw: 0.7, lc: MOSS[4] });
  }, { out: DRIFTW[5], lw: 1 });
}
// The leafy vine (local 0 its top): a soft wavy stem, heart leaves turned this way and that, a curl at its foot.
export function vinePiece(len) {
  return piece(`bg:vine:${len}`, [-16, -6, 16, len + 4], (P) => {
    const pts = [];
    for (let y = 0; y <= len; y += 8) pts.push([Math.sin(y * 0.06) * 2.6, y]);
    P.band(null, pts, 2.6, lin(0, 0, 0, len, [[0, GRASS[4]], [1, GRASS[3]]]));
    for (let y = 8, i = 0; y < len - 6; y += 13, i++) {
      const s = i % 2 ? 1 : -1;
      const x = Math.sin(y * 0.06) * 2.6;
      const lf = curve([[x, y], [x + s * 5, y - 6], [x + s * 11, y - 4], [x + s * 12, y + 2], [x + s * 6, y + 5]]);
      P.add(lf, lin(x, y - 6, x + s * 12, y + 5, [[0, LEAF[1]], [1, LEAF[3]]]), true, { lw: 0.6, lc: LEAF[5] });
      P.band(lf, [[x + s * 1, y], [x + s * 9, y - 1]], 0.6, rgba(LEAF[5], 0.5), { clip: lf });
    }
    P.band(null, [[0, len - 6], [4, len], [0, len + 2], [-1, len - 2]], 1.6, GRASS[4]);
  }, { out: LEAF[5], lw: 0.8 });
}
// The cork's string (local 0 where it leaves the knot): soft twisted twine down to the clouds, a loose coil at its foot.
export function stringPiece(len) {
  return piece(`bg:string:${len}`, [-14, -4, 14, len + 4], (P) => {
    P.band(null, [[0, 0], [0.6, len * 0.5], [0, len - 6]], 3, lin(-2, 0, 2, 0, [[0, CORKC[1]], [1, CORKC[3]]]));
    for (let y = 4; y < len - 8; y += 5) P.band(null, [[-1.4, y], [1.4, y + 2.6]], 0.8, rgba(CORKC[4], 0.6));
    // knots every so often, for your hands
    for (let y = 60; y < len - 40; y += 90) P.add(ell(0.3, y, 3, 2.6), CORKC[2], true, { lw: 0.6, lc: CORKC[5] });
    P.band(null, [[0, len - 7], [6, len - 2], [10, len - 4], [6, len - 6], [-2, len - 3], [-8, len - 1]], 2.4, CORKC[3]);
  }, { out: CORKC[5], lw: 0.8 });
}
// The cork, popped half out of the mouth and tipped up (local 0, 0 the mouth's inside top), the string tied round it at
// `knot` and knotted under it. Its end face shows its round grain.
export const CORK = { tilt: -0.12, inside: 56, h: 128 };
export function corkPiece(out, knot) {
  const { inside, h } = CORK;
  return piece(`bg:cork:${out}:${Math.round(knot)}`, [-inside - 6, -10, out + 16, h + 16], (P) => {
    const body = soft([[-inside, 2], [out, 0], [out, h], [-inside, h - 2]], 10);
    P.add(body, lin(0, 0, 0, h, [[0, CORKC[1]], [0.3, CORKC[0]], [0.7, CORKC[2]], [1, CORKC[3]]]), true, { lw: 1.1, lc: CORKC[5] });
    const r = rng(41);
    for (let q = 0; q < 70; q++) {
      const x = -inside + 6 + r() * (inside + out - 18);
      const y = 6 + r() * (h - 12);
      P.detail(ell(x, y, 1 + r() * 2.2, 0.8 + r() * 1.2), rgba(CORKC[4], 0.45), { clip: body });
    }
    P.band(body, [[-inside + 8, 12], [out - 10, 10]], 4, rgba('#ffffff', 0.35), { clip: body, blur: 2 });
    // its end face
    const face = ell(out, h / 2, 12, h / 2 - 1);
    P.add(face, lin(out - 12, 0, out + 12, 0, [[0, CORKC[2]], [1, CORKC[1]]]), true, { lw: 1, lc: CORKC[5] });
    for (const k of [0.3, 0.55, 0.8]) P.band(face, [[out + 2, h / 2 - (h / 2) * k], [out + 12 * k, h / 2], [out + 2, h / 2 + (h / 2) * k]], 0.8, rgba(CORKC[4], 0.45), { clip: face });
    // the string round it and its knot underneath
    P.band(null, [[knot, -1], [knot + 1, h / 2], [knot, h + 1]], 3, CORKC[3]);
    P.add(ell(knot - 4, h + 3, 4.4, 3.2, -0.4), CORKC[2], true, { lw: 0.7, lc: CORKC[5] });
    P.add(ell(knot + 4, h + 3, 4.4, 3.2, 0.4), CORKC[2], true, { lw: 0.7, lc: CORKC[5] });
    P.add(ell(knot, h + 4, 2.4, 2.4), CORKC[3], true, { lw: 0.6, lc: CORKC[5] });
  }, { out: CORKC[5], lw: 1 });
}
// The note on its stake on the bank, in a hurried round hand: WATER ME, signed the garden.
export function notePiece() {
  return piece(`bg:note:${F()}`, [-24, -64, 24, 12], (P) => {
    P.add(box(-2.2, -36, 4.4, 46, 2), lin(-2, 0, 2, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 0.8, lc: BARK[5] });
    const paper = soft([[-19, -60], [19, -58], [18, -30], [-18, -31]], 3);
    P.add(paper, lin(0, -60, 0, -30, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.9, lc: PAPER[4] });
    P.add(ell(0, -56, 1.8, 1.8), '#d86a6a', true, { lw: 0.5, lc: '#8a3a3a' });
    letterWords(P, 0, -47, 'WATER ME', 'bgNote', 32);
    letterWords(P, 3, -37, '- the garden', 'bgNoteSmall', 28);
    P.add(curve([[12, -31], [18, -37], [18, -31]]), PAPER[2], true, { lw: 0.6, lc: PAPER[4] });
  }, { out: PAPER[4], lw: 0.9 });
}

// ---------- the clouds ----------
// A cloud's colours and its soft lavender shade, light from above.
const cloudFill = (y0, y1) => lin(0, y0, 0, y1, [[0, CLOUD[0]], [0.45, CLOUD[1]], [1, CLOUD[3]]]);
// round puffs along a line: the cloud's top bumps (each about `w` wide, rising `amp`)
function puffLine(x0, x1, y, amp, w, seed = 0) {
  const pts = [];
  const n = Math.max(2, Math.round((x1 - x0) / w));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const h = hash01(seed + i * 7.3);
    pts.push([x, y - (i % 2 ? amp * (0.6 + h * 0.4) : 0)]);
  }
  return pts;
}
// The cloud heap the bottle lies in, under its belly and up round its base end, running down to the cloud floor before
// the neck (so the string hangs free). Its puffs are one shape, so only its outside is outlined.
// The cloud cushion the bottle lies in (the pick: a cushion under it, open sky below it down to the cloud floor): its
// top lobes cradling the glass's lower curve, a puffy underside a little below it, nestled up the base end and tucked
// in under the shoulder.
export const CUSHION = { deep: 96 };
function cradleLobes(L) {
  const B = L.BOTTLE;
  const out = [];
  const n = NECK_AT(B);
  const end = n - 40;
  for (let x = B.x0 - 20, i = 0; x < end; x += 44, i++) {
    const h = hash01(i * 3.1);
    const under = x < B.body ? B.bottom : shoulderAt(L, x)[1];
    const r = 40 + h * 22;
    out.push([x, under + r * 0.2, r]);
    out.push([x + 22, under + CUSHION.deep - 44 + h * 12, 34 + h * 14]);
  }
  // round the base end, nestling up its side
  out.push([B.x0 - 18, B.bottom - 40, 34], [B.x0 - 12, B.bottom + 6, 44]);
  // tucked in under the shoulder, thinning out toward the neck
  // (low enough that none of it shows through the glass above the neck's floor)
  out.push([end + 18, shoulderAt(L, end)[1] + 26, 34], [end + 50, shoulderAt(L, end + 40)[1] + 20, 24]);
  return out;
}
export function cradlePiece(L, k) {
  const B = L.BOTTLE;
  const [a, b] = slicesOf(L)[k];
  return piece(`bg:cradle:${H(L)}:${k}`, [a - 70, B.mid, b + 120, B.bottom + CUSHION.deep + 30], (P) => {
    const lobes = cradleLobes(L);
    const heap = new Path2D();
    for (const [x, y, r] of lobes) heap.addPath(ell(x, y, r, r * 0.8));
    // (its first slice carries the base end's lobes, out past the glass; each slice its own stretch)
    const tile = rect(k === 0 ? a - 70 : a, B.top, k === 2 ? b + 120 : b, B.bottom + CUSHION.deep + 30);
    P.add(heap, cloudFill(B.bottom - 40, B.bottom + CUSHION.deep), true, { clip: tile, lineClip: tile, lw: 1.1, lc: CLOUD[5] });
    // (each shading clipped first to a box around itself: see `around`)
    for (const [x, y, r] of lobes) {
      P.detail(ell(x + r * 0.1, y + r * 0.38, r * 0.85, r * 0.36), rgba(CLOUD[4], 0.38), { clip: [aroundEll(x + r * 0.1, y + r * 0.38, r * 0.85, r * 0.36, 2.5 * 5), heap, tile], blur: 2.5 });
      P.detail(ell(x - r * 0.2, y - r * 0.4, r * 0.55, r * 0.22), rgba('#ffffff', 0.75), { clip: [aroundEll(x - r * 0.2, y - r * 0.4, r * 0.55, r * 0.22, 3 * 5), heap, tile], blur: 3 });
      // a soft fold round each hanging puff's lower edge, so the cushion's underside reads as puffs, not one band
      if (y < B.bottom + 30) continue;
      const fold = [];
      for (let t = 0.25; t <= 0.75 + 1e-9; t += 0.1) fold.push([x + Math.cos(Math.PI * t) * r * 0.8, y + Math.sin(Math.PI * t) * r * 0.62]);
      P.band(heap, fold, 1.4, rgba(CLOUD[5], 0.45), { clip: [aroundPts(fold, 1.4 + 0.6 * 5 + 1), heap, tile], blur: 0.6 });
    }
  }, { out: CLOUD[5], lw: 1.1 });
}
// The cloud caught on the bottle's shoulder: its top a little bumpy where you walk, piled over the neck, its puffy
// underside hanging out past the mouth above the cork.
export function shoulderCloudPiece(L) {
  const B = L.BOTTLE;
  const T = L.TOP;
  const y = T.y;
  return piece(`bg:shoulder:${H(L)}`, [T.c0 - 36, y - 16, T.c1 + 40, B.n0 + 40], (P) => {
    const top = puffLine(T.c0 + 4, T.c1 - 6, y + 1, 5, 34, 3);
    // (draped over the whole thickness of the glass under it and at least a puff deep, so no sliver of glass peeks out
    // from under it; it ends just inside the mouth's lip, the lip and the cork popping out of it in full view)
    const lipX = B.x1 - LIP.w + 2;
    const under = [[lipX + 8, B.n0 - LIP.out - 7], [lipX, B.n0 - LIP.out - 4], [lipX, B.n0 + GLASS.t + 2]];
    for (let x = lipX - 30; x > T.c0; x -= 30) under.push([x, Math.max(shoulderAt(L, x)[0] + GLASS.t + 2, y + 18)]);
    // (resting on the glass all along, its west end a round puff on the glass top: never a thin tail, nor pinched in
    // where the glass curves away)
    const cl = curve([[T.c0 - 26, y + 6], [T.c0 - 18, y - 3], [T.c0 - 6, y - 2], ...top, [T.c1 + 14, y + 4], [T.c1 + 26, y + 30], [T.c1 + 6, y + 70], [T.c1 - 40, y + 110], [B.x1 + 40, B.n0 - 34], [B.x1 + 6, B.n0 - LIP.out - 12], ...under, [T.c0 - 4, y + 18], [T.c0 - 20, y + 15]]);
    P.add(cl, cloudFill(y, B.n0), true, { lw: 1.1, lc: CLOUD[5] });
    // its billows heaped in rows, each lower row rolling over the one behind it: a lit crown, a soft lavender underside
    // (packed close and uneven, big ones and small, so they heap like cloud and never line up like tiles)
    for (let row = 0; row < 4; row++) {
      const v = 0.3 + row * 0.2;
      let u = (row % 2) * 0.04 - 0.02;
      for (let i = 0; u < 1.04; i++) {
        const h = hash01(i * 5.3 + row * 2);
        const r = 30 + h * 30;
        const x = T.c0 + (T.c1 - T.c0 + 40) * u;
        const yy = y + (B.n0 - y) * v + (hash01(i * 3.7 + row) - 0.5) * 16 - h * 10;
        u += (r * (0.9 + hash01(i * 7.1 + row) * 0.5)) / (T.c1 - T.c0 + 40);
        P.add(ell(x, yy, r, r * 0.66), cloudFill(yy - r * 0.66, yy + r * 0.66), false, { clip: cl, stroke: rgba(CLOUD[5], 0.5), slw: 1 });
        P.detail(ell(x + r * 0.1, yy + r * 0.4, r * 0.8, r * 0.16), rgba(CLOUD[4], 0.4), { clip: cl, blur: 1.5 });
        P.detail(ell(x - r * 0.2, yy - r * 0.3, r * 0.5, r * 0.14), rgba('#ffffff', 0.95), { clip: cl, blur: 1.5 });
      }
    }
    // (the walking top stays one clean bright line over them)
    P.band(cl, [[T.c0 + 20, y + 8], [T.c1 - 10, y + 10]], 5, rgba('#ffffff', 0.8), { clip: cl, blur: 2 });
  }, { out: CLOUD[5], lw: 1.1 });
}
// The cloud floor in strips the map wide (index.js), each building its own stretch from the map's terrain (the fishing
// gap's bowl, the step up to Frozen Peak's arch), each puff placed by its world x so neighbours meet seamlessly.
export const STRIP = 700;
export function groundPiece(L, x0, x1, bottom) {
  return piece(`bg:ground:${H(L)}:${x0}`, [x0 - 14, L.TOPG - 16, x1 + 14, bottom], (P) => {
    const pts = [];
    for (let x = x0 - 12; x <= x1 + 12; x += 6) pts.push([x, groundY(L, x) - Math.max(0, Math.sin(x * 0.074 + 1)) * 3.2 + 1]);
    const g = poly([...pts, [x1 + 12, bottom], [x0 - 12, bottom]]);
    // (outlined along its top and its far bottom, off the map below: never down its own ends where strips meet)
    const crest = rect(x0 - 8, L.TOPG - 40, x1 + 8, bottom + 10);
    const tile = rect(x0, L.TOPG - 40, x1, bottom);
    // (its body filled only over its own stretch, so it never covers the neighbour's puffs where their boxes overlap)
    P.add(g, lin(0, L.TOPG, 0, L.GY + 120, [[0, CLOUD[0]], [0.3, CLOUD[1]], [1, CLOUD[3]]]), true, { lw: 1.1, lc: CLOUD[5], lineClip: crest, clip: rect(x0 - 0.5, L.TOPG - 40, x1 + 0.5, bottom) });
    P.band(g, pts.map(([x, y]) => [x, y + 4]), 4, rgba('#ffffff', 0.9), { clip: [g, tile], blur: 1.4 });
    // round puffs in it, a soft lavender shade under each
    for (let i = Math.floor((x0 - 80) / 57); i * 57 < x1 + 80; i++) {
      const h = hash01(i * 1.7);
      const x = i * 57 + h * 30;
      const y = groundY(L, x) + 24 + hash01(i * 2.9) * 60;
      const r = 26 + h * 26;
      P.detail(ell(x, y + r * 0.45, r * 1.1, r * 0.32), rgba(CLOUD[4], 0.24), { clip: [g, tile], blur: 7 });
      P.detail(ell(x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.2), rgba('#ffffff', 0.55), { clip: [g, tile], blur: 4 });
    }
    // the fishing gap, part of the cloud floor itself: down in its bowl a hole right through the clouds to the open sky
    // far below (light glinting in it), and over it the mist pool you fish in (its front lip on top: index.js)
    const G = L.GAP;
    if (G && G.x1 > x0 && G.x0 < x1) {
      const cx = (G.x0 + G.x1) / 2;
      const deep = groundY(L, cx);
      const hole = ell(cx, deep - 2, (G.x1 - G.x0) * 0.32, 11);
      P.add(hole, lin(0, deep - 13, 0, deep + 9, [[0, '#5aa6e6'], [1, '#bfe2ff']]), true, { lw: 1, lc: CLOUD[5], clip: tile, lineClip: tile });
      P.detail(ell(cx - 12, deep - 1, 12, 3), rgba('#ffffff', 0.85), { clip: [hole, tile], blur: 1 });
      P.detail(ell(cx + 20, deep + 3, 7, 2), rgba('#ffffff', 0.7), { clip: [hole, tile], blur: 1 });
      P.band(hole, [[cx - 40, deep - 10], [cx + 40, deep - 10]], 6, rgba(CLOUD[5], 0.35), { clip: [hole, tile], blur: 2 });
      const mist = poly([[G.x0 - 4, G.y], [G.x1 + 4, G.y], [G.x1 - 30, deep + 4], [G.x0 + 30, deep + 4]]);
      const pts = [];
      for (let x = G.x0 - 6; x <= G.x1 + 6; x += 4) pts.push([x, groundY(L, x) + 2]);
      const bowl = poly([[G.x0 - 6, G.y - 40], ...pts, [G.x1 + 6, G.y - 40]]);
      P.detail(mist, lin(0, G.y, 0, deep, [[0, rgba('#ffffff', 0.55)], [1, rgba(CLOUD[2], 0.25)]]), { clip: [bowl, tile] });
      P.band(null, [[G.x0 + 6, G.y + 0.5], [G.x1 - 6, G.y + 0.5]], 1.4, rgba('#ffffff', 0.9), { clip: tile });
    }
  }, { out: CLOUD[5], lw: 1.1 });
}
// The little dock jutting out over the gap from its east bank: three planks on two posts standing down in the mist.
// (local 0, 0: the bowl's floor under its middle, where index.js plants it, its posts going down into the mist)
export const dockAt = (L) => {
  const cx = (L.DOCK.x0 + L.DOCK.x1) / 2;
  return [cx, groundY(L, cx)];
};
export function dockPiece(L) {
  const D = L.DOCK;
  const [cx, cy] = dockAt(L);
  const x0 = D.x0 - cx;
  const x1 = D.x1 - cx;
  const top = D.y - cy;
  return piece(`bg:dock:${H(L)}`, [x0 - 6, top - 8, x1 + 6, 8], (P) => {
    for (const x of [x0 + 8, x1 - 14]) P.add(box(x - 3.5, top, 7, 8 - top, 2), lin(x - 3, 0, x + 3, 0, [[0, BARK[2]], [1, BARK[4]]]), true, { lw: 0.8, lc: BARK[5] });
    const n = 3;
    const w = (x1 - x0 + 2) / n;
    for (let i = 0; i < n; i++) {
      const p = box(x0 - 2 + i * w + 0.5, top - 1, w - 1, 7, 2);
      P.add(p, lin(0, top - 1, 0, top + 6, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 0.8, lc: BARK[5] });
      P.detail(ell(x0 - 2 + i * w + w / 2, top + 2.5, 1.2, 1.2), rgba(BARK[5], 0.6));
    }
  }, { out: BARK[5], lw: 0.8 });
}
// A small cloud step (local 0, 0 the west end of its top; `w` long), puffy and round underneath.
export function stepPiece(w, starry = false) {
  return piece(`bg:step:${w}:${starry ? 's' : ''}`, [-22, -12, w + 22, PUFF.deep + 18], (P) => {
    const top = puffLine(2, w - 2, 1, 5, 28, w);
    const und = [];
    for (let i = 0; i <= 4; i++) und.push([w - (w * i) / 4, PUFF.deep * (i % 2 ? 1 : 0.7) + (i === 0 || i === 4 ? -12 : 0)]);
    const cl = curve([[-12, 6], [-6, -1], ...top, [w + 6, -1], [w + 14, 8], ...und, [-14, 16]]);
    P.add(cl, starry ? lin(0, -6, 0, PUFF.deep, [[0, '#ffffff'], [0.5, '#eceaff'], [1, NIGHTS[0]]]) : cloudFill(-6, PUFF.deep), true, { lw: 1.1, lc: starry ? NIGHTS[2] : CLOUD[5] });
    P.band(cl, [[4, 6], [w - 4, 6]], 4, rgba('#ffffff', 0.85), { clip: cl, blur: 1.5 });
    P.detail(ell(w / 2, PUFF.deep * 0.65, w * 0.42, PUFF.deep * 0.25), rgba(starry ? NIGHTS[1] : CLOUD[4], 0.3), { clip: cl, blur: 5 });
  }, { out: CLOUD[5], lw: 1.1 });
}
// The Starlit Terrace: a long cloud tinted with the coming night, little stars caught in it here and there.
export function terracePiece(L) {
  const T = L.TERRACE;
  const w = T.x1 - T.x0;
  return piece(`bg:terrace:${H(L)}`, [T.x0 - 26, T.y - 14, T.x1 + 26, T.y + PUFF.deep * 2 + 10], (P) => {
    const top = puffLine(T.x0 + 4, T.x1 - 4, T.y + 1, 5, 36, 11);
    const und = [];
    for (let i = 0; i <= 12; i++) und.push([T.x1 - (w * i) / 12, T.y + PUFF.deep * (i % 2 ? 1.9 : 1.3) - (i === 0 || i === 12 ? 18 : 0)]);
    const cl = curve([[T.x0 - 14, T.y + 6], [T.x0 - 6, T.y - 1], ...top, [T.x1 + 8, T.y - 1], [T.x1 + 18, T.y + 10], ...und, [T.x0 - 18, T.y + 20]]);
    P.add(cl, lin(0, T.y - 6, 0, T.y + PUFF.deep * 2, [[0, '#ffffff'], [0.35, '#f0eeff'], [1, NIGHTS[0]]]), true, { lw: 1.1, lc: NIGHTS[2] });
    P.band(cl, [[T.x0 + 6, T.y + 6], [T.x1 - 6, T.y + 6]], 4, rgba('#ffffff', 0.9), { clip: cl, blur: 1.5 });
    for (let i = 0; i < 12; i++) {
      const x = T.x0 + (w * (i + 0.5)) / 12;
      P.detail(ell(x, T.y + PUFF.deep * 1.3, w / 22, PUFF.deep * 0.4), rgba(NIGHTS[1], 0.28), { clip: cl, blur: 6 });
    }
    // little stars caught in its side (they twinkle, index.js)
    for (const [x, y] of starsIn(L)) star(P, x, y, 2.6, STAR[2]);
  }, { out: NIGHTS[2], lw: 1.1 });
}
export function starsIn(L) {
  const T = L.TERRACE;
  const out = [];
  for (let i = 0; i < 14; i++) out.push([T.x0 + 30 + hash01(i * 4.1) * (T.x1 - T.x0 - 60), T.y + 14 + hash01(i * 2.3) * PUFF.deep]);
  return out;
}
// a little round-pointed star
function star(P, x, y, r, c, line = true) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.5 : r;
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  P.add(soft(pts, r * 0.3), c, line, { lw: 0.5, lc: STAR[4] });
}

// ---------- the props ----------
// The albatrosses' windsock pole (planted), its lantern hook; the sock itself (local 0 its pole end), red and white
// rings fattening to its mouth, flown by index.js.
export const SOCK = { top: 74, len: 52, arm: [14, -46] };
export function sockPolePiece() {
  return piece('bg:sockpole', [-10, -SOCK.top - 8, 22, 12], (P) => {
    P.add(box(-2.6, -SOCK.top, 5.2, SOCK.top + 10, 2.4), lin(-2.6, 0, 2.6, 0, [[0, '#f2f4fa'], [1, '#a8b0c8']]), true, { lw: 0.8, lc: '#6e7896' });
    P.add(ell(0, -SOCK.top - 1, 4, 4), '#ffd870', true, { lw: 0.7, lc: '#b4843e' });
    // the lantern's arm
    P.band(null, [[2, -54], [12, -54], [14, -50]], 1.6, '#8a92ac');
    P.band(null, [[-2, 8], [-4, 0], [4, 0], [2, 8]], 6, rgba(CLOUD[2], 0.9));
  }, { out: '#6e7896', lw: 0.8 });
}
export function sockPiece() {
  const { len } = SOCK;
  return piece('bg:sock', [-4, -16, len + 6, 16], (P) => {
    const sock = curve([[0, -5], [len * 0.5, -8], [len, -12], [len + 3, 0], [len, 12], [len * 0.5, 8], [0, 5]]);
    P.add(sock, '#ffffff', true, { lw: 0.9, lc: STRIPE[3] });
    for (let i = 0; i < 5; i += 2) {
      const x0 = (len * i) / 5;
      const x1 = (len * (i + 1)) / 5;
      P.detail(rect(x0, -14, x1, 14), lin(0, -12, 0, 12, [[0, STRIPE[1]], [1, STRIPE[2]]]), { clip: sock });
    }
    P.band(sock, [[2, -3], [len, -7]], 2, rgba('#ffffff', 0.6), { clip: sock, blur: 1 });
    P.add(box(-3, -6, 4, 12, 1.5), '#b0b8cc', true, { lw: 0.6, lc: '#6e7896' });
  }, { out: STRIPE[3], lw: 0.9 });
}
// Rowan's watch box on the terrace: a little wooden booth, its round-ridged roof, a spyglass poking out of its window at
// the sky, its name board; its lamp and pennant are lit and flown by index.js.
export const BOOTH = { w: 60, h: 64, roof: 24, flag: [0, -94], lamp: [36, -58] };
export function boothPiece() {
  const { w, h, roof } = BOOTH;
  return piece(`bg:booth:${F()}`, [-w / 2 - 14, -h - roof - 10, w / 2 + 26, 12], (P) => {
    const walls = box(-w / 2, -h, w, h + 10, 4);
    P.add(walls, lin(-w / 2, 0, w / 2, 0, [[0, '#ecd2ae'], [0.5, '#dcb88c'], [1, '#b89068']]), true, { lw: 1, lc: BARK[5] });
    for (let x = -w / 2 + 10; x < w / 2; x += 10) P.band(walls, [[x, -h], [x, 8]], 1, rgba(BARK[4], 0.35), { clip: walls });
    // the window and its spyglass
    const win = box(-w / 2 + 10, -h + 14, w - 20, 22, 5);
    P.add(win, lin(0, -h + 14, 0, -h + 36, [[0, NIGHTS[3]], [1, NIGHTS[2]]]), true, { lw: 0.9, lc: BARK[5] });
    P.band(null, [[-4, -h + 26], [20, -h + 18], [34, -h + 12]], (u) => 3 + u * 2.4, lin(-4, 0, 34, 0, [[0, '#d8b060'], [1, '#f4d890']]));
    P.add(ell(35, -h + 11.5, 2.6, 3.4, -0.3), '#cfe8ff', true, { lw: 0.6, lc: '#8a6a3a' });
    // the roof
    const rf = curve([[-w / 2 - 10, -h + 2], [-w / 2 - 6, -h - 6], [-4, -h - roof], [4, -h - roof], [w / 2 + 6, -h - 6], [w / 2 + 10, -h + 2], [0, -h - 1]]);
    P.add(rf, lin(0, -h - roof, 0, -h, [[0, '#6e62c8'], [1, '#4a3f8c']]), true, { lw: 1, lc: '#2e2860' });
    P.band(rf, [[-w / 2 - 4, -h - 2], [0, -h - roof + 2], [w / 2 + 4, -h - 2]], 2, rgba('#ffffff', 0.35), { clip: rf, blur: 1 });
    star(P, 0, -h - roof - 2, 4, STAR[2]);
    // its name board
    const nb = box(-22, -h + 42, 44, 12, 3);
    P.add(nb, '#fff6e2', true, { lw: 0.8, lc: BARK[5] });
    letterWords(P, 0, -h + 48, "ROWAN'S WATCH", 'bgBooth', 40);
    // the lamp's bracket
    P.band(null, [[w / 2, -h + 2], [w / 2 + 6, -h + 2]], 1.6, '#8a6a3a');
  }, { out: BARK[5], lw: 1 });
}
export function pennantPiece() {
  return piece('bg:pennant', [-2, -14, 30, 10], (P) => {
    P.band(null, [[0, -14], [0, 6]], 1.4, '#8a6a3a');
    P.add(curve([[0, -13], [14, -11], [26, -8], [14, -5], [0, -3]]), lin(0, -13, 0, -3, [[0, STAR[1]], [1, STAR[3]]]), true, { lw: 0.7, lc: STAR[4] });
  }, { out: STAR[4], lw: 0.7 });
}
// A hanging lamp (the windsock's, the booth's): a little glass lantern on a loop, warm light inside.
export function lanternPiece() {
  return piece('bg:lantern', [-8, -4, 8, 20], (P) => {
    P.band(null, [[0, -4], [0, 2]], 1, '#8a6a3a');
    P.add(soft([[-5, 3], [5, 3], [6, 14], [-6, 14]], 3), lin(0, 3, 0, 14, [[0, '#fff8d8'], [1, '#ffd878']]), true, { lw: 0.7, lc: '#a8783a' });
    P.add(box(-4, 1, 8, 3, 1.2), '#8a6a3a', false);
    P.add(box(-4, 14, 8, 3, 1.2), '#8a6a3a', false);
  }, { out: '#a8783a', lw: 0.7 });
}
// The firefly jar hung in the big tree (local 0 where its string meets the crown).
export function jarPiece(len) {
  return piece(`bg:jar:${len}`, [-10, -2, 10, len + 22], (P) => {
    P.band(null, [[0, 0], [0.5, len]], 1, '#8a6a3a');
    const j = soft([[-7, len + 4], [7, len + 4], [8, len + 20], [-8, len + 20]], 4);
    P.add(j, lin(-8, 0, 8, 0, [[0, rgba('#f0fff4', 0.7)], [1, rgba('#c8f0d8', 0.7)]]), true, { lw: 0.8, lc: '#6aa888' });
    P.add(box(-6, len + 1, 12, 4, 1.5), CORKC[2], true, { lw: 0.6, lc: CORKC[5] });
    P.band(j, [[-4, len + 8], [-4, len + 17]], 1.4, rgba('#ffffff', 0.7), { clip: j });
  }, { out: '#6aa888', lw: 0.8 });
}
// The sign at the foot of the cork string: GARDEN, an arrow up, and a word of warning about the cork.
const SIGNS = {
  string: { words: ['GARDEN', 'up the string - mind the cork'], arrow: true, w: 64 },
};
export function signPiece(say) {
  const S = SIGNS[say] ?? SIGNS.string;
  return piece(`bg:sign:${say}:${F()}`, [-S.w / 2 - 6, -82, S.w / 2 + 6, 12], (P) => {
    P.add(box(-2.6, -50, 5.2, 60, 2.4), lin(-2.6, 0, 2.6, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 0.8, lc: BARK[5] });
    const b = soft([[-S.w / 2, -76], [S.w / 2, -78], [S.w / 2, -46], [-S.w / 2, -44]], 6);
    P.add(b, lin(0, -78, 0, -44, [[0, '#fffaf0'], [1, '#eae2d2']]), true, { lw: 1, lc: BARK[5] });
    P.band(b, [[-S.w / 2 + 4, -48], [S.w / 2 - 4, -50]], 2.2, rgba(GRASS[3], 0.7), { clip: b });
    letterWords(P, S.arrow ? -6 : 0, -66, S.words[0], 'bgSign', S.w - 22);
    if (S.arrow) {
      P.band(null, [[S.w / 2 - 10, -60], [S.w / 2 - 10, -71]], 2, GRASS[4]);
      P.add(poly([[S.w / 2 - 15, -69], [S.w / 2 - 10, -75], [S.w / 2 - 5, -69]]), GRASS[4], false);
    }
    letterWords(P, 0, -54, S.words[1], 'bgSignSmall', S.w - 8);
    // a wisp of cloud caught on its post
    P.add(curve([[-8, -26], [-2, -31], [7, -29], [9, -24], [0, -22]]), '#ffffff', true, { lw: 0.6, lc: CLOUD[5] });
  }, { out: BARK[5], lw: 1 });
}

// ---------- the ways out ----------
// The way down to the Crystal Cave (planted; it runs on into the map's west edge): a rock top poking up through the
// clouds, studded with round-tipped crystals, its mouth glowing violet.
export function caveDoorPiece() {
  return piece('bg:door:cave', [-90, -160, 110, 16], (P) => {
    const rock = curve([[-60, 10], [-58, -60], [-40, -104], [-6, -118], [30, -100], [54, -64], [70, -20], [76, 10]]);
    P.add(rock, lin(-60, 0, 76, 0, [[0, '#c4bcd8'], [0.5, '#a49cc4'], [1, '#7e76a2']]), true, { lw: 1.1, lc: '#564e7c' });
    P.band(rock, [[-40, -90], [-6, -108], [24, -96]], 6, rgba('#ffffff', 0.3), { clip: rock, blur: 2 });
    const mouth = curve([[-14, 16], [-14, -46], [6, -70], [30, -50], [34, 16]]);
    P.add(mouth, rad(10, -10, 70, [[0, '#d8c4ff'], [0.4, '#7a5cc4'], [1, '#2e2058']]), true, { lw: 1, lc: '#3e2e6e' });
    for (const [x, y, h, a] of [[-40, -96, 26, -0.4], [-24, -108, 34, -0.1], [-8, -114, 22, 0.25], [40, -78, 24, 0.5], [52, -56, 16, 0.8], [-50, -66, 18, -0.7]]) {
      const c = curve([[x - 6, y + 4], [x - 5, y - h * 0.7], [x, y - h], [x + 5, y - h * 0.7], [x + 6, y + 4]]);
      P.add(c, lin(x - 6, 0, x + 6, 0, [[0, CRYS[1]], [0.5, CRYS[2]], [1, CRYS[4]]]), true, { lw: 0.8, lc: CRYS[5] });
      P.band(c, [[x - 2, y], [x - 1.4, y - h * 0.75]], 1.4, rgba('#ffffff', 0.7), { clip: c });
    }
    // its foot shaded where it goes down into the cloud floor
    P.band(rock, [[-62, 4], [78, 4]], 12, rgba('#564e7c', 0.22), { clip: rock, blur: 3 });
  }, { out: '#564e7c', lw: 1.1 });
}
// Theatre Row's stage door, standing on the clouds: a little arched door frame with marquee bulbs round the arch (lit by
// index.js), a velvet curtain in it, a gold star on its keystone.
export const MARQUEE = { r: 44, cy: -78, n: 11 };
export function theatreDoorPiece() {
  return piece('bg:door:theatre', [-58, -136, 58, 12], (P) => {
    const frame = curve([[-50, 10], [-50, -76], [-40, -116], [0, -128], [40, -116], [50, -76], [50, 10]]);
    P.add(frame, lin(-50, 0, 50, 0, [[0, '#f4c8d8'], [0.5, '#e0909e'], [1, '#b46878']]), true, { lw: 1.1, lc: VELVET[4] });
    const hole = curve([[-34, 10], [-34, -70], [-26, -100], [0, -108], [26, -100], [34, -70], [34, 10]]);
    P.add(hole, '#3a1e30', true, { lw: 0.9, lc: VELVET[4] });
    // the curtain: two velvet drapes parted a little, gathered with gold cords
    for (const s of [-1, 1]) {
      // (tucked up into the arch past its edge: the arch, not the drape, makes its top)
      const d = curve([[s * 2, -116], [s * 40, -110], [s * 40, -60], [s * 38, 14], [s * 14, 14], [s * 16, -40], [s * 6, -80]]);
      P.add(d, lin(s * 2, 0, s * 34, 0, [[0, VELVET[1]], [0.6, VELVET[2]], [1, VELVET[3]]]), true, { lw: 0.8, lc: VELVET[4], clip: hole, lineClip: hole });
      for (const k of [0.3, 0.6]) P.band(d, [[s * (6 + 26 * k), -96], [s * (14 + 18 * k), 8]], 2, rgba(VELVET[4], 0.4), { clip: [d, hole] });
      P.add(ell(s * 22, -42, 4, 3), STAR[2], true, { lw: 0.6, lc: STAR[4], clip: hole });
    }
    star(P, 0, -126, 7, STAR[2]);
    // the bulbs' sockets round the arch
    for (let i = 0; i < MARQUEE.n; i++) {
      const a = Math.PI + (Math.PI * i) / (MARQUEE.n - 1);
      P.add(ell(Math.cos(a) * MARQUEE.r, MARQUEE.cy + Math.sin(a) * MARQUEE.r * 1.05, 3.6, 3.6), '#fff4d0', true, { lw: 0.6, lc: '#a8783a' });
    }
    // its step on the clouds
    P.add(box(-56, -2, 112, 12, 4), lin(0, -2, 0, 10, [[0, '#f4e0e8'], [1, '#d8b4c0']]), true, { lw: 0.9, lc: VELVET[4] });
  }, { out: VELVET[4], lw: 1.1 });
}
export const marqueeAt = (i) => {
  const a = Math.PI + (Math.PI * i) / (MARQUEE.n - 1);
  return [Math.cos(a) * MARQUEE.r, MARQUEE.cy + Math.sin(a) * MARQUEE.r * 1.05];
};
// The frosty cloud arch up to Frozen Peak: an arch of snowy cloud, round icicles under its brow, the snowy cold showing
// pale blue through it.
export function peakDoorPiece() {
  return piece('bg:door:peak', [-66, -150, 66, 22], (P) => {
    // one smooth arch of packed blue ice, a frosty doorway through it, a fat cap of snow pillowed over its crown
    // (both carried on down past the floor line, where it's planted: the doorway's corners never left as slivers)
    const outer = curve([[-46, 18], [-47, -56], [-38, -96], [-16, -116], [16, -116], [38, -96], [47, -56], [46, 18]]);
    const inside = curve([[-26, 16], [-27, -52], [-20, -78], [0, -88], [20, -78], [27, -52], [26, 16]]);
    const ice = new Path2D();
    ice.addPath(outer);
    ice.addPath(inside);
    // (the doorway a deep frosty blue, the cold of the mountain showing through it)
    P.add(inside, lin(0, -88, 0, 10, [[0, FROST[4]], [0.6, FROST[3]], [1, FROST[3]]]), true, { lw: 0.9, lc: FROST[4] });
    P.glow(inside, 0, -40, 34, '#ffffff', 0.45);
    for (const [x, y, r] of [[-12, -60, 2.2], [9, -44, 1.8], [-5, -24, 1.6], [14, -70, 1.4], [-16, -36, 1.2]]) star(P, x, y, r * 1.4, rgba('#ffffff', 0.9), false);
    P.add(ice, lin(-47, 0, 47, 0, [[0, FROST[1]], [0.45, FROST[2]], [1, FROST[3]]]), true, { rule: 'evenodd', lw: 1.1, lc: FROST[4] });
    // its ice blocks, softly: the joints as faint light lines following the arch
    for (const t of [0.34, 0.66]) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const a = Math.PI + (Math.PI * i) / 16;
        pts.push([Math.cos(a) * (27 + 20 * t), -52 + Math.sin(a) * (36 + 28 * t)]);
      }
      P.band(ice, pts, 1.2, rgba('#ffffff', 0.5), { clip: ice, rule: 'evenodd', blur: 0.6 });
    }
    for (const x of [-37, 37]) P.band(ice, [[x, -46], [x, 8]], 1.2, rgba('#ffffff', 0.4), { clip: ice, blur: 0.6 });
    // bluer down its foot, where it stands in the cloud floor
    P.band(ice, [[-50, 2], [50, 2]], 22, rgba(FROST[3], 0.6), { clip: ice, rule: 'evenodd', blur: 4 });
    P.band(ice, [[-40, -40], [-34, -88], [-12, -110]], 5, rgba('#ffffff', 0.55), { clip: ice, blur: 2 });
    P.band(ice, [[42, -20], [42, -60], [32, -96]], 6, rgba(FROST[4], 0.25), { clip: ice, blur: 3 });
    // the snow cap: pillowed over the crown, rounded drips down each shoulder
    const cap = curve([[-48, -66], [-48, -94], [-34, -118], [-8, -130], [18, -128], [38, -114], [48, -92], [48, -70], [43, -60], [38, -74], [32, -84], [24, -96], [10, -101], [-4, -100], [-18, -96], [-30, -86], [-37, -74], [-43, -58]]);
    P.add(cap, cloudFill(-136, -70), true, { lw: 1.1, lc: FROST[4] });
    P.band(cap, [[-38, -110], [-10, -128], [20, -126]], 5, rgba('#ffffff', 0.9), { clip: cap, blur: 1.4 });
    P.detail(ell(6, -92, 30, 6), rgba(FROST[3], 0.25), { clip: cap, blur: 4 });
    // round-nosed icicles under the doorway's brow
    for (const [x, l] of [[-14, 10], [-5, 15], [5, 12], [14, 8]]) {
      const y = -86 + Math.abs(x) * 0.3;
      P.add(curve([[x - 2.6, y], [x - 1.4, y + l * 0.7], [x, y + l], [x + 1.4, y + l * 0.7], [x + 2.6, y]]), lin(x - 3, 0, x + 3, 0, [[0, FROST[0]], [1, FROST[2]]]), true, { lw: 0.6, lc: FROST[4] });
    }
  }, { out: FROST[4], lw: 1.1 });
}
// The starry arch to Starfall Heights: an arch of night sky, little stars set round its rim (they breathe, index.js).
export const STARRIM = 12;
export const starRimAt = (i) => {
  const a = Math.PI + (Math.PI * i) / (STARRIM - 1);
  return [Math.cos(a) * 40, -70 + Math.sin(a) * 50];
};
export function starDoorPiece() {
  return piece('bg:door:starfall', [-74, -150, 74, 16], (P) => {
    const outer = curve([[-48, 10], [-48, -72], [-34, -116], [0, -128], [34, -116], [48, -72], [48, 10]]);
    P.add(outer, lin(-48, 0, 48, 0, [[0, NIGHTS[1]], [0.5, NIGHTS[2]], [1, NIGHTS[3]]]), true, { lw: 1.1, lc: NIGHTS[4] });
    const inside = curve([[-32, 10], [-32, -66], [-22, -100], [0, -108], [22, -100], [32, -66], [32, 10]]);
    P.add(inside, lin(0, -108, 0, 10, [[0, '#1a1640'], [1, '#3e3488']]), true, { lw: 0.9, lc: NIGHTS[4] });
    const r = rng(61);
    for (let q = 0; q < 16; q++) P.detail(ell(-26 + r() * 52, -96 + r() * 100, 0.9 + r() * 0.8, 0.9 + r() * 0.8), rgba('#ffffff', 0.5 + r() * 0.5), { clip: inside });
    // a soft cloud round its foot
    const foot = new Path2D();
    for (const [x, rr] of [[-44, 18], [-18, 14], [20, 14], [46, 18]]) foot.addPath(ell(x, 6, rr, rr * 0.6));
    P.add(foot, cloudFill(-8, 14), true, { lw: 1, lc: NIGHTS[2] });
  }, { out: NIGHTS[4], lw: 1.1 });
}
export { star as starShape };
