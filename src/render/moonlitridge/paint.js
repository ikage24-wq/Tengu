// Moonlit Ridge's own colours, and the few helpers every painter here shares. Everything is painted in its plain daylight
// colours and then lit: the blue of the night over all of it, and warm where a lamp, a stove or the star stands.
//   C, LW          the colours; how heavy an outline is (each in its thing's own deeper colour: OWN)
//   lit            a piece with its lamps' light painted into it
//   Big, tilesOf   one very large painting (the rock and its street), kept as a list and painted a tile at a time
//   turf           the frosty grass
import { piece, drawPiece, poly, cr, lin, rad, rgba, mixHex, ribbon, sideOf, swell, OWN, Painter } from '../bossart/kit.js';

export const C = {
  // moonstone: lit, plain, turned away, deep
  stone: ['#dfe0f6', '#b4b8e0', '#8f94c8', '#6d70aa', '#54558a'],
  frost: ['#e2fbf0', '#a9dcc8', '#6fb5aa', '#4a8c90'],
  heath: ['#f0c4e0', '#cf8fc0', '#a0669f', '#744a80'],
  snow: ['#ffffff', '#eef4ff', '#cbd8f4'],
  soil: ['#a59bc4', '#8279a8', '#5f5a8a'],
  coral: ['#ffb79a', '#f07d68', '#c6545a', '#94405a'],
  gold: ['#ffe6a0', '#f5bd58', '#cc8840', '#98603e'],
  teal: ['#a8e6d4', '#57b0a8', '#38808a', '#2d6074'],
  cream: ['#fff9ea', '#f4e2ca', '#d4b8a8', '#a68a92'],
  plum: ['#d6b0e4', '#a077bc', '#72508e', '#543c72'],
  wood: ['#f0cb98', '#cf9a6a', '#9c6b52', '#704b4a'],
  pine: ['#a8d8cc', '#5fa09c', '#3f7684', '#2c566c'],
  iron: ['#b4b0cc', '#7f7ba2', '#59557e', '#403c62'],
  night: '#6a74b2', // on the rock
  dusk: '#8088c6', // on what stands on it, a little lighter so it comes forward
  moon: '#98a6de', // out in the moonlight
};
export const LW = 1.6;
export { OWN, Painter, poly, cr, lin, rad, rgba, mixHex, ribbon, sideOf, swell, piece, drawPiece };

export const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
export const at = (ctx, pc, x, y, r = 0, sx = 1, sy = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  both(ctx, pc);
  ctx.restore();
};
export const fillAt = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
};
// a number 0..1 for a place, the same every time
export const hash = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const box = (x0, y0, x1, y1, r = 0) => {
  const p = new Path2D();
  if (r) p.roundRect(x0, y0, x1 - x0, y1 - y0, r);
  else p.rect(x0, y0, x1 - x0, y1 - y0);
  return p;
};
export const ell = (x, y, a, b = a, r = 0) => {
  const p = new Path2D();
  p.ellipse(x, y, Math.max(0.05, a), Math.max(0.05, b), r, 0, Math.PI * 2);
  return p;
};
export const down = (y0, y1, cols) => lin(0, y0, 0, y1, cols.map((c, i) => [i / (cols.length - 1), c]));
export const round = (x0, x1, [a, b, c]) => lin(x0, 0, x1, 0, [[0, b], [0.24, a], [0.58, b], [0.94, c], [1, mixHex(c, b, 0.4)]]);

export const open = (pts, n = 6) => cr(pts, false, n);
export const shut = (pts, n = 6) => poly(cr(pts, true, n));
export const flat = (pc) => {
  pc.plant = false;
  return pc;
};

// ---------- light ----------
// The light lying on a picture: the night's blue, and round each lamp [x, y, reach, colour, strength] its own colour over it.
// (the warm light takes the place of the blue instead of being added to it: added up, the two only make grey)
const sheet = (w, h) => (typeof OffscreenCanvas === 'undefined' ? null : new OffscreenCanvas(w, h));
function lightOver(w, h, T, lamps, amb) {
  const l = sheet(w, h);
  const g = l.getContext('2d');
  g.fillStyle = amb;
  g.fillRect(0, 0, w, h);
  g.setTransform(T);
  for (const [x, y, r, col, a] of lamps) {
    const c = mixHex(col, '#ffe9d4', 0.5);
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    [[0, 0.95], [0.2, 0.8], [0.42, 0.48], [0.68, 0.17], [1, 0]].forEach(([u, v]) => q.addColorStop(u, rgba(c, Math.min(1, v * a))));
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return l;
}
// paints `build` on a sheet of its own, lays the light over it and puts it down
function paintLit(ctx, build, lamps, amb, glow) {
  const c = ctx.canvas;
  const T = ctx.getTransform();
  const s = c ? sheet(c.width, c.height) : null;
  if (!s) return; // (no canvas here: a test)
  const g = s.getContext('2d');
  g.setTransform(T);
  const P = new Painter({ out: OWN, lw: LW });
  build(P);
  P.paint(g, T.a);
  const m = sheet(c.width, c.height);
  m.getContext('2d').drawImage(s, 0, 0);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(lightOver(c.width, c.height, T, lamps, amb), 0, 0);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(m, 0, 0);
  // what gives off light itself keeps its own colours
  if (glow) {
    g.globalCompositeOperation = 'source-over';
    g.setTransform(T);
    const Q = new Painter({ out: OWN, lw: LW });
    glow(Q);
    Q.paint(g, T.a);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(s, 0, 0);
  ctx.restore();
}
// A piece with its light painted in. `lamps`: as in lightOver, in the piece's own places; `glow(P)`: what shines by itself.
export function lit(key, box4, build, { lamps = [], amb = C.dusk, glow = null } = {}) {
  return piece(key, box4, (P) => {
    const [x0, y0, x1, y1] = box4;
    P.detail(box(x0, y0, x1, y1), '#ffffff', { draw: (ctx) => paintLit(ctx, build, lamps, amb, glow) });
  }, { out: OWN, lw: LW });
}

// ---------- a very large painting ----------
// Everything is put down in the world's own places; `bb` is the box an item touches, so a tile only paints what's on it.
export class Big {
  constructor() {
    this.items = [];
  }
  add(pts, fill, o = {}) {
    const g = (o.blur ?? 0) * 2.5 + 4 + (o.slw ?? 0);
    const xs = pts.map((q) => q[0]);
    const ys = pts.map((q) => q[1]);
    const path = o.path ?? poly(pts);
    this.items.push({ path, fill, line: false, ...o, bb: [Math.min(...xs) - g, Math.min(...ys) - g, Math.max(...xs) + g, Math.max(...ys) + g] });
    return path;
  }
  oval(x, y, a, b, fill, o = {}) {
    const m = Math.max(a, b);
    return this.add([[x - m, y - m], [x + m, y + m]], fill, { ...o, path: ell(x, y, a, b, o.turn ?? 0) });
  }
  stroke(pts, col, w, o = {}) {
    const p = new Path2D();
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    return this.add(pts, null, { path: p, strokeOnly: col, slw: w, ...o });
  }
}
// Tiles of it, each kept just as sharp as the screen and no sharper (they are drawn at 3/4 of the size they're painted).
const TILE = 300;
const FINE = 4 / 3;
export function tilesOf(key, big, [x0, y0, x1, y1], lamps) {
  const out = [];
  for (let x = Math.floor(x0 / TILE) * TILE; x < x1; x += TILE) for (let y = Math.floor(y0 / TILE) * TILE; y < y1; y += TILE) {
    const here = big.items.filter(({ bb }) => bb[0] < x + TILE + 6 && bb[2] > x - 6 && bb[1] < y + TILE + 6 && bb[3] > y - 6);
    if (!here.length) continue;
    const near = lamps.filter(([a, b, r]) => a + r > x - 6 && a - r < x + TILE + 6 && b + r > y - 6 && b - r < y + TILE + 6);
    const pc = flat(piece(`${key}:${x}:${y}`, [0, 0, TILE * FINE, TILE * FINE], (P) => {
      P.detail(box(0, 0, 1, 1), '#ffffff', { draw: (ctx) => {
        ctx.scale(FINE, FINE);
        ctx.translate(-x, -y);
        paintLit(ctx, (Q) => Q.items.push(...here), near, C.night, null);
      } });
    }, { out: OWN, lw: LW }));
    out.push({ x, y, x1: x + TILE, y1: y + TILE, pc });
  }
  return out;
}
export function drawTile(ctx, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(t.x, t.y, TILE, TILE);
  ctx.clip();
  ctx.translate(t.x, t.y);
  ctx.scale(1 / FINE, 1 / FINE);
  drawPiece(ctx, t.pc, 'fill');
  ctx.restore();
}

// ---------- underfoot ----------
// Frosted grass along a run of points (world places): a soft mat that rounds over the edge, its blades in clumps.
export function turf(B, pts, { deep = 9, c = C.frost, seed = 1, clip = null } = {}) {
  const line = [];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const n = Math.max(1, Math.round((b[0] - a[0]) / 10));
    for (let k = 0; k < n; k++) line.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  line.push(pts.at(-1));
  const o = clip ? { clip } : {};
  const low = line.map(([x, y]) => [x, y + deep + 3.4 * Math.sin(x * 0.05 + seed) + 2.6 * Math.sin(x * 0.021 + seed * 2)]);
  const [y0, y1] = [Math.min(...line.map((q) => q[1])), Math.max(...low.map((q) => q[1]))];
  B.add([...line.map(([x, y]) => [x + 2, y + 5]), ...low.map(([x, y]) => [x + 2, y + 7]).reverse()], rgba(C.stone[4], 0.3), { ...o, blur: 3 });
  // (a run that climbs is shaded from its own line, not from the whole slope)
  for (let i = 0; i < line.length - 1; i += 12) {
    const j = Math.min(line.length - 1, i + 12);
    const part = line.slice(i, j + 1);
    const lo = low.slice(i, j + 1);
    const [a, b] = [part[0], part.at(-1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    const tail = j < line.length - 1 ? 0.6 : 0;
    B.add([...part, [part.at(-1)[0] + tail, part.at(-1)[1]], [lo.at(-1)[0] + tail, lo.at(-1)[1]], ...lo.slice().reverse()], lin(a[0], a[1], a[0] + nx * (deep + 5), a[1] + ny * (deep + 5), [[0, c[0]], [0.3, c[1]], [1, c[2]]]), o);
  }
}
// One tuft of it, drawn upright on its root at 0,0: three to five blades, the middle one tallest (index.js sways them).
const TUFT = C.frost.map((q) => mixHex(q, '#3c4c92', 0.42)); // (as dark as the meadow it stands in)
export const tuftPiece = (k, c = TUFT) => piece(`mr:tuft:${k}`, [-14, -18, 14, 5], (P) => {
  const n = 4 + (k % 2);
  const tall = 10 + 3.4 * hash(k, 9);
  for (const back of [true, false]) for (let b = 0; b < n; b++) {
    if ((b % 2 === 1) !== back) continue;
    const u = (b - (n - 1) / 2) / n;
    const h = tall * (1 - Math.abs(u) * 0.95) * (0.86 + 0.28 * hash(b, k));
    const x = u * 10;
    P.add(poly(ribbon([[x, -1.2], [x + u * 4, -h * 0.5], [x + u * 13, -h]], (v) => 3.3 * (1 - v) + 0.5, { n: 5 })), lin(0, 2, 0, -h, [[0, c[2]], [0.5, b % 2 ? c[1] : c[2]], [1, c[0]]]));
  }
}, { out: OWN, lw: 1.2 });
