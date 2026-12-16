// The walls Grandma tiled: a mosaic whose glaze is pale when it's cold and shows its colours when it's warm. Every
// stretch of wall is painted twice, cold and warm, from the same design (the great serpent, the lines of the bill, a
// wave border), and the warm one is only drawn where something warms it (heat.js), tile by tile.
import { piece, cr, rgba, mixHex, drawPiece } from '../bossart/kit.js';
import { C, hash } from './paint.js';
import { CELL, BODY } from './layout.js';

// Her letters: five tiles wide, seven high.
const G = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000', G: '01111100001000010011100011000101111', H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', W: '10001100011000110101101011101110001', Y: '10001100010101000100001000010000100',
  0: '01110100111010110101101011100101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 4: '00010001100101010010111110001000010', 9: '01110100011000101111000010001001100',
  ':': '00000001000010000000001000010000000', ',': '00000000000000000000001000010001000', '.': '00000000000000000000000000110001100', '!': '00100001000010000100001000000000100', '"': '01010010100101000000000000000000000', ' ': '00000000000000000000000000000000000',
};
export const wordWide = (s) => s.length * 6 - 1; // in tiles

// ---- the design: what the tile at (cx, cy) (its middle, in the map) shows, as an index into the two palettes ----
// 0,1,2 the glaze behind; 3 its border; 4 letters' ground; 5 letters; 6.. the serpent
const COLD = ['#dcefe9', '#edf8f2', '#c9e4de', '#f3ead2', '#f4e6dc', '#e3cfc4', '#b7d8cb', '#c4e2d2', '#d2ecda', '#e0f3e2', '#ece9c9', '#fbf8e8', '#b9d3d6', '#f0d9cd'];
const WARM = [C.teal[1], C.teal[0], C.teal[2], C.gold[1], C.bill[1], C.gold[0], C.jade[3], C.jade[2], C.jade[1], C.jade[0], C.gold[1], '#fff4d6', '#2f6275', C.bill[0]];

function nearSpine(S, x, y) {
  let best = null;
  for (let i = 1; i < S.pts.length; i++) {
    const [ax, ay] = S.pts[i - 1];
    const [bx, by] = S.pts[i];
    if (Math.min(ax, bx) - 40 > x || Math.max(ax, bx) + 40 < x || Math.min(ay, by) - 40 > y || Math.max(ay, by) + 40 < y) continue;
    const dx = bx - ax;
    const dy = by - ay;
    const l = Math.hypot(dx, dy) || 1;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (l * l)));
    const ex = x - ax - dx * u;
    const ey = y - ay - dy * u;
    const d = Math.hypot(ex, ey);
    if (!best || d < best.d) best = { d, s: S.len[i - 1] + l * u, side: Math.sign(dx * ey - dy * ex) || 1 };
  }
  return best;
}
const spines = new WeakMap();
// his middle line, with soft corners and a lazy wave along the straight stretches
export function spineOf(L) {
  let S = spines.get(L);
  if (S) return S;
  const K = L.SPINE;
  const raw = [];
  for (let i = 1; i < K.length; i++) {
    const [ax, ay] = K[i - 1];
    const [bx, by] = K[i];
    const l = Math.hypot(bx - ax, by - ay);
    const r = Math.min(30, l / 2.4);
    const n = Math.max(2, Math.round((l - r * 2) / 14));
    for (let k = 0; k <= n; k++) {
      const d = (i === 1 ? 0 : r) + ((l - r - (i === 1 ? 0 : r)) * k) / n;
      const u = d / l;
      const w = Math.sin(d * 0.034 + i) * 5.5 * Math.min(1, Math.max(0, d - r) / 50, Math.max(0, l - r - d) / 50);
      raw.push([ax + (bx - ax) * u - ((by - ay) / l) * w, ay + (by - ay) * u + ((bx - ax) / l) * w]);
    }
  }
  const pts = cr(raw, false, 3);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  S = { pts, len, total: len[len.length - 1] };
  spines.set(L, S);
  return S;
}
export function onSpine(S, s) {
  let i = 1;
  let hi = S.len.length - 1;
  while (i < hi) {
    const m = (i + hi) >> 1;
    if (S.len[m] < s) i = m + 1;
    else hi = m;
  }
  const u = (s - S.len[i - 1]) / (S.len[i] - S.len[i - 1] || 1);
  const [a, b] = [S.pts[i - 1], S.pts[i]];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}
function serpent(S, x, y) {
  const n = nearSpine(S, x, y);
  if (!n) return -1;
  // (the tail comes to a soft point)
  const r = BODY * Math.min(1, 0.24 + 0.76 * Math.sin(Math.min(1, n.s / 260) * Math.PI * 0.5));
  if (n.d > r) return -1;
  if (n.d > r - CELL) return 6;
  const t = (n.d * n.side) / r; // -1 his back .. 1 his belly
  if (t > 0.42) return Math.floor(n.s / 13) % 2 ? 11 : 10;
  // his scales: rows of little arches, gold where the back's markings are
  const row = Math.floor((t + 1) * 4);
  const p = (((n.s + (row % 2) * 12) % 24) + 24) % 24;
  if (t < -0.05 && (n.s % 96) < 30 && Math.abs((n.s % 96) - 15) + (t + 0.4) * 10 < 13) return 10;
  return p < 6 ? 7 : p < 16 ? 8 : 9;
}
function letterAt(L, w, i, j) {
  for (const b of L.BILLS) {
    if (!(b.x >= w.x0 - 30 && b.x <= w.x1 && b.y === w.y)) continue;
    const W = wordWide(b.say);
    const a = i - Math.round((b.x - w.x0) / CELL);
    const top = w.kind === 'ground' ? 3 : 2;
    const q = j - top;
    if (a < -2 || a > W + 1 || q < -1 || q > 7) continue;
    // (its red panel has its corners off)
    if ((a === -2 || a === W + 1) && (q === -1 || q === 7)) return -1;
    if (a < 0 || a >= W || q < 0 || q > 6) return 4;
    const g = G[b.say[Math.floor(a / 6)]];
    const c = a % 6;
    return c < 5 && g && g[q * 5 + c] === '1' ? 5 : 4;
  }
  return -1;
}
// the wall behind the Grand Bath: his head rests on it, seen from the side, asleep. It's drawn over the tiles as tiles
// too, from a shape (headTile), `open` his eye.
const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
export function headTile(x, y) {
  // (x, y from the mural's foot middle; his neck comes up at x -60, his nose points east)
  const neck = x > -84 && x < -36 && y > -100;
  const skull = inEll(x, y, -34, -112, 62, 44);
  const snout = inEll(x, y, 34, -98, 62, 32);
  const fin = inEll(x, y, -92, -138, 32, 13) || inEll(x, y, -100, -112, 34, 11);
  const inside = inEll(x, y, -34, -112, 56, 38) || inEll(x, y, 34, -98, 56, 26) || (x > -78 && x < -42 && y > -100);
  if (!(neck || skull || snout)) return fin ? (inEll(x, y, -94, -138, 25, 7) || inEll(x, y, -102, -112, 27, 5) ? 10 : 6) : -1;
  if (!inside) return 6;
  // his mouth: a long sleepy line that turns up
  const my = -88 + 0.0022 * (x - 30) ** 2 - (x < -6 ? (-6 - x) * 0.6 : 0);
  if (x > -14 && x < 88 && Math.abs(y - (-80 - 0.004 * (x - 34) ** 2)) < 3.2) return 12;
  if (y > my + 6 && x > -20) return Math.floor((x + 200) / 12) % 2 ? 11 : 10;
  // cheeks, nostril
  if (inEll(x, y, 6, -94, 11, 6)) return 13;
  if (inEll(x, y, 74, -108, 5, 5)) return 12;
  // the crown of gold scales on his brow
  if (inEll(x, y, -34, -146, 26, 8) || inEll(x, y, -34, -138, 10, 8)) return 10;
  const row = Math.floor((y + 300) / 12);
  const p = (((x + (row % 2) * 12) % 24) + 24) % 24;
  return p < 6 ? 7 : p < 16 ? 8 : 9;
}
export const EYE = { x: -14, y: -120 }; // from the mural's foot middle

function design(L, S, w, i, j, x, y, rows) {
  const t = serpent(S, x, y);
  if (w.kind === 'mural') {
    const h = headTile(x - L.HEAD.x, y - L.HEAD.y);
    if (h >= 0) return h;
    if (t >= 0 && y > L.MURAL.y - 90) return t;
    const cols = Math.round((w.x1 - w.x0) / CELL);
    if (j < 1 || i < 1 || i >= cols - 1) return 3;
    // beside him: what they really owe, for anybody who climbs this far
    const q = letterLine(i - (cols - 3 - wordWide('WARM')), j);
    if (q >= 0) return q;
    return sea(i, j);
  }
  if (t >= 0) return t;
  const a = letterAt(L, w, i, j);
  if (a >= 0) return a;
  if (w.kind === 'pier') return i === 0 || i >= Math.round((w.x1 - w.x0) / CELL) - 1 ? 3 : sea(i, j);
  if (w.kind === 'face' && (j === 0 || j === rows - 1)) return (i + (j ? 2 : 0)) % 4 < 2 ? 3 : 2;
  if (w.kind === 'ground' && j === 0) return i % 4 < 2 ? 3 : 2;
  return sea(Math.floor(x / CELL), Math.floor(y / CELL));
}
function letterLine(i, j) {
  for (const [s, top, off] of [['KEEP', 4, 0], ['IT', 12, 6], ['WARM', 20, 0]]) {
    const q = j - top;
    const c = i - off;
    if (q < 0 || q > 6 || c < 0 || c >= wordWide(s)) continue;
    const g = G[s[Math.floor(c / 6)]];
    if (c % 6 < 5 && g[q * 5 + (c % 6)] === '1') return 11;
  }
  return -1;
}
// the glaze behind: rows of bath waves, one tile dark, one light
const sea = (i, j) => {
  const k = (((i + (Math.floor(j / 4) % 2) * 5) % 10) + 10) % 10;
  const h = [3, 2, 1, 0, 0, 0, 1, 2, 3, 3][k];
  return ((j % 4) + 4) % 4 === h ? 1 : hash(i, j) > 0.86 ? 2 : 0;
};

// ---- painting a stretch ----
const CHUNK = 240;
export function wallPieces(L) {
  const S = spineOf(L);
  const out = [];
  L.WALLS.forEach((w, n) => {
    const tall = w.y1 - w.y0 > w.x1 - w.x0;
    const cut = [];
    if (tall) for (let y = w.y0; y < w.y1; y += CHUNK) cut.push([w.x0, y, w.x1, Math.min(w.y1, y + CHUNK)]);
    else for (let x = w.x0; x < w.x1; x += CHUNK) cut.push([x, w.y0, Math.min(w.x1, x + CHUNK), w.y1]);
    for (const [x0, y0, x1, y1] of cut) {
      const mk = (warm) => {
        const pc = piece(`ss:tile:${warm ? 'w' : 'c'}:${n}:${x0}:${y0}:${w.kind}`, [0, 0, x1 - x0, y1 - y0], (P) => P.items.push({ draw: (g) => paintTiles(g, L, S, w, x0, y0, x1, y1, warm) }), { lw: 0 });
        pc.plant = false;
        return pc;
      };
      out.push({ x0, y0, x1, y1, kind: w.kind, cold: mk(false), warm: mk(true) });
    }
  });
  return out;
}
function paintTiles(g, L, S, w, x0, y0, x1, y1, warm) {
  const rows = Math.round((w.y1 - w.y0) / CELL);
  g.save();
  g.beginPath();
  g.rect(0, 0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = warm ? '#33707f' : '#d3e4df';
  g.fillRect(0, 0, x1 - x0, y1 - y0);
  // (cold, the plain glaze is nearly one colour: only the serpent and the letters show in it, faintly)
  const pal = warm ? WARM : COLD.map((c, k) => (k === 1 || k === 2 ? mixHex(c, COLD[0], 0.62) : c));
  for (let y = y0; y < y1; y += CELL) for (let x = x0; x < x1; x += CELL) {
    const i = Math.round((x - w.x0) / CELL);
    const j = Math.round((y - w.y0) / CELL);
    const k = design(L, S, w, i, j, x + 3, y + 3, rows);
    const h = hash(Math.round(x / CELL) + 7, Math.round(y / CELL) + 3);
    const c = mixHex(pal[k], h > 0.5 ? '#ffffff' : warm ? '#1d3a5a' : '#8fb4b0', Math.abs(h - 0.5) * (warm ? 0.13 : 0.07));
    const a = x - x0;
    const b = y - y0;
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(a + 0.35, b + 0.35, 5.3, 5.3, 1);
    g.fill();
    // its glaze: lit along the top, a little dark along the bottom
    g.fillStyle = `rgba(255,255,255,${warm ? 0.24 : 0.3})`;
    g.fillRect(a + 1, b + 0.8, 4, 0.8);
    g.fillStyle = warm ? 'rgba(40,70,100,0.14)' : 'rgba(120,150,160,0.08)';
    g.fillRect(a + 0.9, b + 4.6, 4.2, 0.8);
  }
  // the shade under a terrace's lip, and toward the bottom of the ground
  const s = g.createLinearGradient(0, w.y0 - y0, 0, w.y0 - y0 + 22);
  s.addColorStop(0, rgba('#7d6f92', 0.3));
  s.addColorStop(1, rgba('#7d6f92', 0));
  if (w.kind !== 'mural') {
    g.fillStyle = s;
    g.fillRect(0, w.y0 - y0, x1 - x0, 22);
  }
  if (w.kind === 'pier') {
    const q = g.createLinearGradient(0, 0, x1 - x0, 0);
    q.addColorStop(0, rgba('#ffffff', 0.16));
    q.addColorStop(0.5, rgba('#ffffff', 0));
    q.addColorStop(1, rgba('#7d6f92', 0.24));
    g.fillStyle = q;
    g.fillRect(0, 0, x1 - x0, y1 - y0);
  }
  g.restore();
}
// the light off the baths on the glaze: patches of whole tiles catching it, drifting along the wall. A pattern that
// repeats every NET px, moved a tile at a time with one step fading into the next, so it never slides over the grout.
const NET = 240;
const glintPiece = (k) => {
  const pc = piece(`ss:glint:${k}`, [0, 0, NET, NET], (P) => P.items.push({ draw: (g) => {
    const T = (Math.PI * 2) / NET;
    for (let y = 0; y < NET; y += CELL) for (let x = 0; x < NET; x += CELL) {
      const f = Math.sin(T * (2 * x + 3 * y) + k * 2 + 1.3 * Math.sin(T * (y * 2 - x))) + Math.sin(T * ((3 + k) * x - 2 * y) + 1.1 * Math.sin(T * x * 2));
      const v = Math.min(1, Math.max(0, (f - 0.75) / 0.9)) * (0.72 + 0.28 * hash(x, y + k));
      if (v < 0.06) continue;
      g.fillStyle = `rgba(255,255,250,${v.toFixed(3)})`;
      g.beginPath();
      g.roundRect(x + 0.35, y + 0.35, 5.3, 5.3, 1);
      g.fill();
    }
  } }), { lw: 0 });
  pc.plant = false;
  return pc;
};
export function drawLight(ctx, L, time, cam, width, height, kinds, a) {
  ctx.save();
  ctx.beginPath();
  let any = false;
  for (const w of L.WALLS) {
    if (!kinds.includes(w.kind) || w.x1 < cam.x || w.x0 > cam.x + width || w.y1 < cam.y || w.y0 > cam.y + height) continue;
    ctx.rect(w.x0, w.y0, w.x1 - w.x0, w.y1 - w.y0);
    any = true;
  }
  if (any) {
    ctx.clip();
    for (const [k, rate, dir] of [[0, 1.7, 1], [1, 1.3, -1]]) {
      const t = time * rate + k * 0.5;
      const n = Math.floor(t);
      for (const [q, f] of [[n, 1 - (t - n)], [n + 1, t - n]]) {
        if (f < 0.02) continue;
        const ox = (((q * dir * CELL) % NET) + NET) % NET;
        const oy = (Math.floor(q / 3) * CELL) % NET;
        ctx.save();
        ctx.globalAlpha *= a * f;
        for (let x = Math.floor((cam.x - ox) / NET) * NET + ox; x < cam.x + width; x += NET) for (let y = Math.floor((cam.y - oy) / NET) * NET + oy; y < cam.y + height; y += NET) {
          ctx.save();
          ctx.translate(x, y);
          drawPiece(ctx, glintPiece(k), 'fill');
          ctx.restore();
        }
        ctx.restore();
      }
    }
  }
  ctx.restore();
}
export function drawWalls(ctx, list, warm, cam, width, height, kinds) {
  for (const t of list) {
    if (kinds && !kinds.includes(t.kind)) continue;
    if (t.x1 < cam.x || t.x0 > cam.x + width || t.y1 < cam.y || t.y0 > cam.y + height) continue;
    ctx.save();
    ctx.translate(t.x0, t.y0);
    drawPiece(ctx, warm ? t.warm : t.cold, 'fill');
    ctx.restore();
  }
}
