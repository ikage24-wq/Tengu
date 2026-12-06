// The Library's pieces (2026-11-28, the manor's rework; render/library/index.js places them), painted once
// each with the bosses' fine painting kit. Its own look: warm walnut and amber firelight, green reading
// lamps, brass, and the moon through a great round window. Shelf bays full of spines (each its own
// colour, height and gilt bands, a few leaning, a little thing or two on a shelf), the catwalks, the
// rolling ladders, the fireplace, the armchairs, the desks and lamps, the globe, the map table, the
// reading stand, the round window, and the three lost books (the rose, the moon, the star).
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, star4 } from '../bossart/kit.js';

export const OUT = '#2a160c';
export const WALNUT = ['#a8724a', '#86563a', '#68402a', '#4a2c1c', '#301a10'];
export const BRASS = ['#fff0c0', '#f0cc78', '#cc9a44', '#9a6a28', '#5e3e14'];
const SPINES = ['#9a3a44', '#3e5e86', '#6e5e2e', '#3e6e4e', '#7a4a72', '#a8743a', '#5a3a6a', '#2e5a66', '#b0605a', '#4a4a7a'];
export const BOOKC = [
  { c: ['#ffd0de', '#ff8fb0', '#d8507e', '#8a2a4a'], sign: 'rose' },
  { c: ['#d8fff0', '#7ad8b0', '#3a9a7a', '#1e5a48'], sign: 'moon' },
  { c: ['#fff4c8', '#ffd36b', '#d89a2a', '#8a5a14'], sign: 'star' },
];
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ---------- A shelf bay ----------
// 120 wide, from the floor (0) up 180: carved walnut uprights, four shelves of spines.
export const BAY = { w: 120, h: 180 };
export function bayPiece(v) {
  const { w, h } = BAY;
  return piece(`lb:bay${v}`, [-4, -h - 6, w + 4, 2], (P) => {
    const r = rng(17 + v * 31);
    const back = rect(0, -h, w, h);
    P.add(back, lin(0, -h, 0, 0, [[0, WALNUT[4]], [1, '#1e1008']]), false);
    // four shelves of books
    for (let s = 0; s < 4; s++) {
      const y1 = -6 - s * 43;
      const y0 = y1 - 38;
      P.detail(rect(4, y0, w - 8, 38), lin(0, y0, 0, y1, [[0, '#1a0c06'], [1, '#2e1a0e']]));
      let x = 6;
      while (x < w - 10) {
        const kind = r();
        const bw = 5 + r() * 6;
        const bh = 24 + r() * 12;
        if (kind < 0.022 && x < w - 26) {
          // a little thing on the shelf: a teacup, a plant, a tiny globe
          const t = Math.floor(r() * 3);
          if (t === 0) {
            P.add(poly(cr([[x + 1, y1 - 8], [x + 11, y1 - 8], [x + 9, y1 - 1], [x + 3, y1 - 1]], true, 2)), '#e8dcf8', true, { lw: 0.9 });
            P.stroke(cr([[x + 11, y1 - 7], [x + 14, y1 - 6], [x + 11, y1 - 3]], false, 3), '#e8dcf8', 1.2);
          } else if (t === 1) {
            P.add(rect(x + 2, y1 - 8, 9, 8), '#b0603a', true, { lw: 0.9 });
            for (let k = 0; k < 5; k++) P.add(ell(x + 3 + k * 2, y1 - 11 - (k % 2) * 3, 2.4, 3.4, (k - 2) * 0.4), '#5a9a6a', true, { lw: 0.6 });
          } else {
            P.add(ell(x + 7, y1 - 11, 6, 6), lin(x, 0, x + 13, 0, [[0, '#7ab0e0'], [1, '#3a6aa0']]), true, { lw: 0.9 });
            P.add(ell(x + 6, y1 - 12, 2.4, 3.4, 0.4), '#7ab06a', false);
            P.add(rect(x + 6, y1 - 5, 2, 5), BRASS[2], false);
          }
          x += 18;
          continue;
        }
        const c = SPINES[Math.floor(r() * SPINES.length)];
        const lean = kind > 0.92 ? 0.22 : 0;
        const pts = [[x, y1], [x + bw, y1], [x + bw + lean * bh, y1 - bh], [x + lean * bh, y1 - bh]];
        const sp = poly(pts);
        P.add(sp, lin(x, 0, x + bw, 0, [[0, mixHex(c, '#ffffff', 0.18)], [0.5, c], [1, mixHex(c, '#000000', 0.35)]]), true, { lw: 0.9 });
        // gilt bands and a title block
        if (r() < 0.7) for (const fy of [0.16, 0.84]) P.detail(rect(x + lean * bh * fy, y1 - bh * fy - 1, bw, 1.4), rgba(BRASS[1], 0.85), { clip: sp });
        if (r() < 0.5) P.detail(rect(x + 1 + lean * bh * 0.5, y1 - bh * 0.56, bw - 2, 4), rgba('#1a0c06', 0.4), { clip: sp });
        x += bw + (lean ? 6 : 0.4);
      }
      // the shelf board, its lit edge
      const board = rect(0, y1, w, 6);
      P.add(board, lin(0, y1, 0, y1 + 6, [[0, WALNUT[1]], [1, WALNUT[3]]]), true, { lw: 1.2 });
      P.stroke([[2, y1 + 1], [w - 2, y1 + 1]], rgba('#ffd8a8', 0.4), 1);
    }
    // the uprights, carved, a little crown on top
    for (const ux of [0, w]) {
      const up = rect(ux - 4, -h, 8, h);
      P.add(up, lin(ux - 4, 0, ux + 4, 0, [[0, WALNUT[1]], [0.5, WALNUT[2]], [1, WALNUT[4]]]), true, { lw: 1.4 });
      for (let y = -h + 20; y < -10; y += 43) P.add(ell(ux, y, 2, 3.4), rgba(WALNUT[0], 0.8), false);
    }
    const cornice = rect(-4, -h - 6, w + 8, 8);
    P.add(cornice, lin(0, -h - 6, 0, -h + 2, [[0, WALNUT[0]], [1, WALNUT[3]]]), true, { lw: 1.4 });
    for (let x = 6; x < w; x += 12) P.add(ell(x, -h - 2, 2.4, 1.6), rgba(BRASS[2], 0.8), false);
  }, { out: OUT, lw: 1.6 });
}

// ---------- A catwalk ----------
// Plank floor with a brass nosing, iron brackets under, a slender brass rail behind; origin top-left.
export function walkPiece(w) {
  return piece(`lb:walk${w}`, [-10, -48, w + 10, 40], (P) => {
    const deck = rect(0, 0, w, 16);
    P.add(deck, lin(0, 0, 0, 16, [[0, WALNUT[1]], [0.5, WALNUT[2]], [1, WALNUT[3]]]), true, { lw: 1.8 });
    for (let x = 30; x < w; x += 46) P.stroke([[x, 2], [x, 15]], rgba(WALNUT[4], 0.6), 1);
    P.add(rect(-2, -3, w + 4, 5), lin(0, -3, 0, 2, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.2 });
    for (let x = 40; x < w - 20; x += 140) {
      const br = poly(cr([[x - 2, 16], [x + 2, 16], [x + 2, 30], [x + 18, 16], [x + 22, 16], [x + 2, 36], [x - 2, 36]], true, 1));
      P.add(br, '#3a2a22', true, { lw: 1 });
      P.add(ell(x, 24, 2, 2), BRASS[2], false);
    }
    // the rail behind
    for (let x = 6; x < w - 4; x += 18) P.stroke([[x, -2], [x, -34]], BRASS[3], 1.8);
    P.add(rect(0, -38, w, 4), lin(0, -38, 0, -34, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.1 });
    for (const x of [4, w - 4]) {
      P.add(rect(x - 3, -42, 6, 42), lin(x - 3, 0, x + 3, 0, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.1 });
      P.add(ell(x, -45, 4, 4), BRASS[1], true, { lw: 1 });
    }
  }, { out: OUT, lw: 1.8 });
}

// ---------- A rolling ladder ----------
// Two walnut rails leaning a little, round rungs, a brass hook over the rail at the top, wheels below;
// drawn per its length (top at 0).
export function ladderPiece(len) {
  return piece(`lb:ladder${len}`, [-24, -12, 24, len + 8], (P) => {
    const lean = 10;
    for (const s of [-1, 1]) {
      const rail = poly(ribbon([[s * 11 + lean * 0, 0], [s * 11 - lean, len]], () => 4.4, { caps: false }));
      P.add(rail, lin(-15, 0, 15, 0, [[0, WALNUT[0]], [1, WALNUT[3]]]), true, { lw: 1.4 });
      P.add(ell(s * 11 - lean, len + 3, 4, 4), '#2a2020', true, { lw: 1 });
      P.add(ell(s * 11 - lean, len + 3, 1.4, 1.4), BRASS[2], false);
      P.stroke(cr([[s * 11, 2], [s * 11, -8], [s * 11 + 5, -10]], false, 3), BRASS[2], 2.2);
    }
    for (let y = 14; y < len - 4; y += 16) {
      const k = y / len;
      P.add(poly(ribbon([[-11 - lean * k, y], [11 - lean * k, y]], () => 3, { caps: true })), lin(0, y - 2, 0, y + 2, [[0, WALNUT[0]], [1, WALNUT[2]]]), true, { lw: 1 });
    }
  }, { out: OUT, lw: 1.6 });
}

// ---------- The great round window ----------
export const WINDOW = { x: 750, y: 410, r: 124 };
export function windowPiece() {
  const { r } = WINDOW;
  return piece('lb:window', [-r - 30, -r - 30, r + 30, r + 30], (P) => {
    P.add(ell(0, 0, r + 22, r + 22), lin(-r, -r, r, r, [[0, WALNUT[1]], [1, WALNUT[4]]]), true, { lw: 2 });
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * TAU;
      P.add(ell(Math.cos(a) * (r + 14), Math.sin(a) * (r + 14), 4, 4), rgba(BRASS[2], 0.8), false);
    }
    const glass = ell(0, 0, r, r);
    P.add(glass, rad(-20, -30, r * 1.3, [[0, '#e8ecff'], [0.4, '#a8b4f0'], [1, '#3e4a90']]), true, { lw: 1.6 });
    // the moon in it, and stars
    P.add(ell(36, -40, 26, 26), rad(30, -46, 30, [[0, '#fffcf0'], [1, '#f2e2c8']]), false, { clip: glass });
    for (let k = 0; k < 8; k++) star4(P, -60 + k * 17, -60 + ((k * 37) % 50), 2.6, rgba('#ffffff', 0.85), 0, { clip: glass });
    // the tracery: a rose of petals round a centre, spokes
    const tr = (pts, w) => P.add(poly(ribbon(cr(pts, false, 4), () => w, { caps: true })), lin(0, -r, 0, r, [[0, WALNUT[1]], [1, WALNUT[3]]]), true, { lw: 1.2, clip: glass, lineClip: glass });
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      tr([[Math.cos(a) * 30, Math.sin(a) * 30], [Math.cos(a) * r, Math.sin(a) * r]], 5);
      const b = a + TAU / 24;
      tr([[Math.cos(a) * 64, Math.sin(a) * 64], [Math.cos(b) * 92, Math.sin(b) * 92], [Math.cos(a + TAU / 12) * 64, Math.sin(a + TAU / 12) * 64]], 3.4);
    }
    P.add(ell(0, 0, 32, 32), 'rgba(0,0,0,0)', true, { lw: 5, lc: WALNUT[2] });
    P.add(ell(0, 0, 14, 14), rad(-3, -3, 14, [[0, '#ffd0dc'], [1, '#c8507a']]), true, { lw: 1.4 });
  }, { out: OUT, lw: 2 });
}

// ---------- The Reading Room ----------
export function fireplacePiece() {
  return piece('lb:fireplace', [-110, -190, 110, 2], (P) => {
    const body = poly([[-96, 0], [-96, -150], [96, -150], [96, 0]]);
    P.add(body, lin(-96, 0, 96, 0, [[0, '#d8ccc4'], [0.4, '#f0e8e0'], [1, '#b0a49c']]), true, { lw: 2 });
    for (const s of [-1, 1]) P.add(rect(s * 96 - (s > 0 ? 20 : 0), -150, 20, 150), lin(0, -150, 0, 0, [[0, '#e8e0d8'], [1, '#c0b4ac']]), true, { lw: 1.4 });
    const open = poly([[-60, 0], [-60, -86], ...Array.from({ length: 9 }, (_, i) => [Math.cos(Math.PI + (i / 8) * Math.PI) * 60, -86 + Math.sin(Math.PI + (i / 8) * Math.PI) * 26]), [60, -86], [60, 0]]);
    P.add(open, lin(0, -110, 0, 0, [[0, '#120806'], [1, '#2a1208']]), true, { lw: 1.6 });
    // the firedogs and logs (the flames are live)
    for (let k = 0; k < 3; k++) P.add(poly(ribbon([[-34 + k * 12, -8 - k * 3], [30 - k * 8, -12 + k * 2]], () => 9, { caps: true })), lin(0, -20, 0, 0, [[0, '#8a5a3a'], [1, '#4a2a1a']]), true, { lw: 1.2 });
    for (const s of [-1, 1]) P.add(rect(s * 40 - 3, -18, 6, 18), '#2a2020', true, { lw: 1 });
    // the mantel, a clock and two candlesticks on it
    P.add(rect(-110, -162, 220, 14), lin(0, -162, 0, -148, [[0, '#fff8f0'], [1, '#c8bcb4']]), true, { lw: 1.8 });
    P.add(poly(cr([[-14, -162], [-14, -184], [0, -192], [14, -184], [14, -162]], true, 2)), lin(-14, 0, 14, 0, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.3 });
    P.add(ell(0, -178, 8, 8), '#fff8ec', true, { lw: 1 });
    P.stroke([[0, -178], [0, -184]], '#2a1a10', 1);
    P.stroke([[0, -178], [4, -176]], '#2a1a10', 1);
    for (const s of [-1, 1]) {
      P.add(rect(s * 70 - 3, -180, 6, 18), BRASS[2], true, { lw: 1 });
      P.add(rect(s * 70 - 2.4, -194, 4.8, 14), '#fff8ee', true, { lw: 0.9 });
    }
  }, { out: OUT, lw: 2 });
}
export function armchairPiece(face) {
  return piece(`lb:chair${face}`, [-40, -76, 40, 2], (P) => {
    const s = face;
    const back = poly(cr([[-30 * s, -6], [-32 * s, -56], [-22 * s, -72], [0, -74], [14 * s, -64], [14 * s, -20]], true, 3));
    P.add(back, lin(0, -74, 0, 0, [[0, '#b84a5a'], [1, '#6a1e2e']]), true, { lw: 1.8 });
    for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) P.add(ell((-20 + j * 14) * s, -60 + k * 14, 1.6, 1.6), BRASS[1], false);
    const seat = poly(cr([[-34 * s, -2], [-34 * s, -22], [26 * s, -26], [30 * s, -4]], true, 3));
    P.add(seat, lin(0, -26, 0, 0, [[0, '#d0606e'], [1, '#7a2434']]), true, { lw: 1.6 });
    P.add(poly(cr([[20 * s, -4], [22 * s, -34], [34 * s, -38], [36 * s, -4]], true, 3)), lin(0, -38, 0, 0, [[0, '#c0525e'], [1, '#6a1e2e']]), true, { lw: 1.4 });
    for (const x of [-30, 30]) P.add(rect(x * s - 3, -4, 6, 6), WALNUT[2], true, { lw: 1 });
    // a cushion
    P.add(ell(-8 * s, -32, 12, 9, 0.3 * s), rad(-10 * s, -36, 12, [[0, '#ffe8b0'], [1, '#c89a4a']]), true, { lw: 1.2 });
  }, { out: OUT, lw: 1.8 });
}
// A reading desk with a green-shaded lamp (its light live) and an open book.
export function deskPiece() {
  return piece('lb:desk', [-50, -76, 50, 2], (P) => {
    P.add(rect(-44, -36, 88, 8), lin(0, -36, 0, -28, [[0, WALNUT[0]], [1, WALNUT[2]]]), true, { lw: 1.6 });
    P.add(rect(-40, -28, 80, 12), lin(0, -28, 0, -16, [[0, WALNUT[2]], [1, WALNUT[3]]]), true, { lw: 1.3 });
    for (const x of [-36, 36]) P.add(poly(ribbon(cr([[x, -16], [x + (x < 0 ? -3 : 3), -8], [x, 0]], false, 3), () => 5, {})), WALNUT[2], true, { lw: 1.1 });
    P.add(ell(-6, -38, 5, 2), BRASS[2], true, { lw: 1 });
    P.add(rect(-7.6, -60, 3, 22), lin(-8, 0, -4, 0, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 0.9 });
    const shade = poly(cr([[-22, -58], [-16, -66], [4, -66], [10, -58]], true, 2));
    P.add(shade, lin(0, -66, 0, -58, [[0, '#7ad09a'], [1, '#2e7a4e']]), true, { lw: 1.3 });
    P.band(shade, [[-18, -64], [4, -64]], 1.4, rgba('#d8ffe0', 0.7));
    // an open book and a quill
    P.add(poly(cr([[8, -37], [22, -40], [36, -37], [36, -35], [22, -37], [8, -35]], true, 2)), '#fff8ec', true, { lw: 1 });
    P.stroke([[22, -40], [22, -37]], '#c8b8a0', 0.8);
    P.stroke(cr([[30, -38], [36, -50], [40, -56]], false, 3), '#f0e8f8', 1.6);
  }, { out: OUT, lw: 1.6 });
}
export function globePiece() {
  return piece('lb:globe', [-34, -96, 34, 2], (P) => {
    for (const s of [-1, 0, 1]) P.add(poly(ribbon(cr([[s * 4, -34], [s * 16, -12], [s * 22, 0]], false, 3), () => 4, {})), WALNUT[2], true, { lw: 1 });
    P.add(rect(-3, -46, 6, 14), BRASS[2], true, { lw: 1 });
    const g = ell(0, -66, 22, 22);
    P.add(g, rad(-7, -73, 26, [[0, '#a8d8f0'], [0.6, '#4a8ac0'], [1, '#2a4a80']]), true, { lw: 1.6 });
    for (const [x, y, rx, ry, a] of [[-6, -72, 8, 10, 0.4], [10, -58, 7, 5, -0.3], [4, -78, 5, 3, 0]]) P.add(ell(x, y, rx, ry, a), '#8ac07a', true, { lw: 0.8, lc: '#3a6a3a', clip: g, lineClip: g });
    P.add(poly(ribbon(cr([[-24, -66], [-18, -84], [0, -90], [18, -84], [24, -66]], false, 6), () => 3.4, {})), lin(0, -90, 0, -66, [[0, BRASS[0]], [1, BRASS[3]]]), true, { lw: 1 });
  }, { out: OUT, lw: 1.6 });
}
// The Map Room's table: a great chart spread on it, held down by a compass and books.
export function mapTablePiece() {
  return piece('lb:maptable', [-100, -60, 100, 2], (P) => {
    P.add(rect(-90, -40, 180, 9), lin(0, -40, 0, -31, [[0, WALNUT[0]], [1, WALNUT[2]]]), true, { lw: 1.6 });
    for (const x of [-80, 80]) P.add(poly(ribbon(cr([[x, -31], [x + (x < 0 ? -6 : 6), -16], [x, 0]], false, 3), () => 7, {})), lin(0, -31, 0, 0, [[0, WALNUT[1]], [1, WALNUT[3]]]), true, { lw: 1.2 });
    const map = poly([[-76, -41], [70, -43], [78, -40], [-70, -38]]);
    P.add(map, '#f4e6c8', true, { lw: 1.2 });
    P.add(poly(cr([[-40, -40.6], [-20, -41.8], [0, -40.4], [-18, -39.4]], true, 3)), '#8ac07a', false, { clip: map });
    P.add(poly(cr([[20, -41.6], [44, -42.4], [50, -40.6], [30, -40]], true, 3)), '#8ac07a', false, { clip: map });
    P.add(ell(-56, -46, 8, 4), lin(0, -50, 0, -42, [[0, BRASS[0]], [1, BRASS[3]]]), true, { lw: 1 });
    P.add(rect(52, -52, 22, 8), '#3e5e86', true, { lw: 1 });
    P.add(rect(54, -58, 18, 6), '#9a3a44', true, { lw: 1 });
  }, { out: OUT, lw: 1.6 });
}

// ---------- A lost book ----------
// One cover (a wing) of a lost book: its colour, a gilt border, its sign; the book is two of these
// turned about its spine (render/library/index.js flaps them), with its pages between.
export function coverPiece(k) {
  const C = BOOKC[k].c;
  return piece(`lb:cover${k}`, [-2, -12, 24, 12], (P) => {
    const cv = poly(cr([[0, -10], [20, -11], [22, -9], [22, 9], [20, 11], [0, 10]], true, 2));
    P.add(cv, lin(0, -11, 22, 11, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), true, { lw: 1.4, lc: C[3] });
    P.detail(rect(3, -8, 16, 16), 'rgba(0,0,0,0)', { stroke: rgba(BRASS[1], 0.9), slw: 0.9 });
    sign(P, k, 11, 0, 5.4);
    P.band(cv, [[2, -9], [20, -10]], 1.2, rgba('#ffffff', 0.5));
  }, { out: OUT, lw: 1.4 });
}
export function sign(P, k, x, y, s) {
  if (k === 0) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - Math.PI / 2;
      P.add(ell(x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, s * 0.42, s * 0.42), BRASS[1], true, { lw: 0.6, lc: BRASS[4] });
    }
    P.add(ell(x, y, s * 0.3, s * 0.3), '#ff8fb0', false);
  } else if (k === 1) {
    const m = ell(x, y, s * 0.8, s * 0.8);
    P.add(m, BRASS[1], true, { lw: 0.6, lc: BRASS[4] });
    P.add(ell(x + s * 0.4, y - s * 0.28, s * 0.68, s * 0.68), '#3a9a7a', false, { clip: m });
  } else star4(P, x, y, s * 0.95, BRASS[1]);
}
// A book's spine on the shelf once it's home: its colour, gilt bands, its sign.
export function spinePiece(k) {
  const C = BOOKC[k].c;
  return piece(`lb:spine${k}`, [-8, -30, 8, 2], (P) => {
    const sp = rect(-6.4, -28, 12.8, 28);
    P.add(sp, lin(-6.4, 0, 6.4, 0, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true, { lw: 1.2, lc: C[3] });
    for (const y of [-24, -4]) P.detail(rect(-6.4, y, 12.8, 1.6), BRASS[1], { clip: sp });
    sign(P, k, 0, -14, 4.4);
  }, { out: OUT, lw: 1.2 });
}
export { rgba, star4 };
