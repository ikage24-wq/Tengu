// What Ember Crag is made of, in evening light: the First Smith's iron (blue steel, round-shouldered, warm along its under
// edge from all the fires), iron that's still hot, her brass, enamel, brick, wood and red cloth; and letters hammered out of
// hot bar. Each thing's outline is its own colour, deeper (bossart/kit.js OWN).
import { TAU, OWN, piece as anyPiece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, stand, glow, cord } from '../harbor/paint.js';
import { BONES } from '../nibletters.js';

export { TAU, OWN, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, both, at, stand, glow, cord };
export const piece = (key, box, build, o = {}) => anyPiece(key, box, build, { out: OWN, lw: 2, ...o });
// something hung from its own top that stands on a floor `h` down: cut off just under that floor
export const drop = (ctx, pc, x, y, h) => {
  ctx.save();
  ctx.translate(x, y);
  drawPlanted(ctx, pc, h + 1.5);
  ctx.restore();
};
// INK is only for what's written or struck, never an outline.
export const INK = '#5e4878';
export const IRON = ['#f0f4ff', '#bac6e8', '#8c98c8', '#6a70a4', '#565688', '#4a4474'];
export const STEEL = ['#ffffff', '#ecf2fc', '#c8d4ec', '#9caad2', '#7680b2', '#5c5e90'];
export const HOT = ['#fffde6', '#ffeca4', '#ffc864', '#ff984e', '#f2664c', '#b4485c'];
export const BRASS = ['#fffbdc', '#ffe492', '#f4bc5a', '#c8844c', '#965c50'];
export const BRICK = ['#ffe0cc', '#f4b49a', '#de8e7c', '#b46a72', '#865470'];
export const OAK = ['#ffecce', '#ecc294', '#c8946c', '#96665c', '#74505c'];
export const RED = ['#ffe0d0', '#fc9078', '#e66664', '#b24c66', '#804060'];
export const CREAM = ['#ffffff', '#fffaee', '#f8e8d8', '#dcc0ba', '#9c7c90'];
export const ASH = ['#fffcf6', '#fbece0', '#e8d0ca', '#c0a2b0', '#8a7694'];
export const LEAF = ['#f4ffd4', '#c0e89c', '#84ca94', '#549c8a', '#447874'];
export const HIDE = ['#ffecca', '#ecb884', '#cc9068', '#966460', '#70505c'];
// what the Great Forge is enamelled in
export const ENAMEL = ['#f0fff8', '#b4e8da', '#74c6c0', '#4a9ca6', '#3e7c98', '#3c6484'];

// Fills: iron lit from the upper left, its far side taking the fires' glow.
export const iron = (x0, x1, y0 = 0, y1 = 0, C = IRON) => lin(x0, y0, x1, y1, [[0, mixHex(C[2], C[1], 0.4)], [0.18, mixHex(C[1], C[0], 0.4)], [0.42, mixHex(C[1], C[2], 0.5)], [0.72, mixHex(C[2], C[3], 0.6)], [0.92, mixHex(C[3], C[4], 0.6)], [1, mixHex(C[4], HOT[3], 0.3)]]);
// hot at one end and cold at the other
export const hot = (x0, y0, x1, y1, k = 1) => lin(x0, y0, x1, y1, [[0, HOT[0]], [0.14 * k, HOT[1]], [0.3 * k, HOT[2]], [0.48 * k, HOT[3]], [0.66 * k, HOT[4]], [0.82 * k, HOT[5]], [Math.min(1, 0.98 * k), IRON[4]], [1, IRON[3]]]);

// The round-shouldered look of anything cast, all of it soft: light lying inside its upper left, shade gathering toward its
// lower right and, at the very edge there, the glow of the fires; `dents` broad places where the hammer left it flatter.
export function cast(P, shape, pts, { C = IRON, w = 3, warm = 0.5, dents = 0, seed = 1, box = null } = {}) {
  const ring = [...pts, pts[0]];
  P.stroke(ring.map(([x, y]) => [x - w * 1.6, y - w * 1.6]), rgba(C[4], 0.3), w * 4, { clip: shape, blur: w * 1.1 });
  if (warm) P.stroke(ring.map(([x, y]) => [x - w * 0.2, y - w * 0.2]), rgba(HOT[3], warm * 0.55), w * 1.2, { clip: shape, blur: w * 0.4 });
  P.stroke(pts.map(([x, y]) => [x + w * 1.1, y + w * 1.1]), rgba(C[0], 0.62), w * 1.5, { clip: shape, blur: w * 0.5 });
  if (dents && box) for (let k = 0; k < Math.min(3, Math.ceil(dents / 3)); k++) {
    const [x, y] = [lerp(box[0], box[2], (k + 0.3 + 0.5 * hash(seed + k * 1.7)) / 3), lerp(box[1], box[3], hash(seed + k * 3.1))];
    const r = (box[2] - box[0]) * (0.12 + 0.06 * hash(seed + k));
    P.detail(ell(x, y, r, r * 0.6, -0.4), rgba(C[0], 0.16), { clip: shape, blur: r * 0.3 });
  }
}
// A closed outline with softened corners: `pts` the corners, `r` how round.
export const rounded = (pts, r = 5) => {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n]];
    const q = b[2] ?? r;
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    const lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const [ra, rc] = [Math.min(q, la / 2) / la, Math.min(q, lc / 2) / lc];
    const [p, s] = [[lerp(b[0], a[0], ra), lerp(b[1], a[1], ra)], [lerp(b[0], c[0], rc), lerp(b[1], c[1], rc)]];
    for (let k = 0; k <= 4; k++) {
      const u = k / 4;
      out.push([(1 - u) ** 2 * p[0] + 2 * u * (1 - u) * b[0] + u * u * s[0], (1 - u) ** 2 * p[1] + 2 * u * (1 - u) * b[1] + u * u * s[1]]);
    }
  }
  return out;
};
// a cast plate with soft corners, shaded and edged. Returns its path.
export function plate(P, pts, { r = 5, C = IRON, fill = null, lw = 2.6, w = 3, warm = 0.5, dents = 0, seed = 1, lc } = {}) {
  const o = rounded(pts, r);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const b = P.add(poly(o), fill ?? iron(box[0], box[2], box[1], box[3] * 0.6 + box[1] * 0.4, C), true, { lw, lc });
  cast(P, b, o, { C, w, warm, dents, seed, box });
  return b;
}
export function rivet(P, x, y, r = 3, C = BRASS, clip = null) {
  const o = clip ? { clip } : {};
  P.detail(ell(x + r * 0.3, y + r * 0.6, r * 1.2, r * 1.1), rgba(INK, 0.28), { ...o, blur: r * 0.24 });
  P.detail(ell(x, y, r, r), rad(x - r * 0.4, y - r * 0.5, r * 1.8, [[0, C[0]], [0.45, C[1]], [1, C[2]]]), o);
}
// a round bar along a line: dark edge, body, shine
export function bar(P, pts, w, { C = IRON, n = 8, lw = 2.4, lc, hotEnd = 0, caps = true, widths = null } = {}) {
  const wf = widths ?? (() => w);
  const b = P.add(poly(ribbon(pts, wf, { n, caps })), C[2], true, { lw, lc });
  const l = cr(pts, false, n);
  const N = l.length - 1;
  const off = (k) => l.map(([x, y], i) => {
    const [p, q] = [l[Math.max(0, i - 1)], l[Math.min(N, i + 1)]];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    // (always toward the upper left, whichever way the bar runs; round a bend it crosses over, never jumps)
    const [nx, ny] = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d];
    const h = wf(i / N) * k * clamp(-(nx + ny * 1.4) * 2.4, -1, 1);
    return [x + nx * h, y + ny * h];
  });
  const melt = w > 5 ? { clip: b, blur: w * 0.07 } : { clip: b };
  P.stroke(off(-0.34), rgba(C[3], 0.85), w * 0.42, melt);
  P.stroke(off(-0.46), rgba(HOT[3], 0.3), w * 0.12, melt);
  P.stroke(off(0.18), rgba(C[1], 0.9), w * 0.3, melt);
  P.stroke(off(0.25), rgba(C[0], 0.85), w * 0.12, w > 9 ? { clip: b, blur: w * 0.03 } : { clip: b });
  if (hotEnd) {
    const cut = Math.round(N * (1 - Math.abs(hotEnd)));
    const seg = hotEnd > 0 ? l.slice(cut) : l.slice(0, N - cut).reverse();
    const m = seg.length;
    for (let i = 1; i < m; i++) {
      const u = i / (m - 1);
      const c = u < 0.4 ? mixHex(C[2], HOT[4], u / 0.4) : u < 0.7 ? mixHex(HOT[4], HOT[3], (u - 0.4) / 0.3) : mixHex(HOT[3], HOT[1], (u - 0.7) / 0.3);
      P.stroke([seg[i - 1], seg[i], seg[Math.min(m - 1, i + 1)]], rgba(c, Math.min(1, u * 2.4)), w, { clip: b });
    }
  }
  return b;
}
// Chain links along a line, `r` half a link's length: every other one seen on edge.
export function chain(P, pts, r, { C = IRON, lw = 1.8, start = 0 } = {}) {
  const l = cr(pts, false, 10);
  const d = [0];
  for (let i = 1; i < l.length; i++) d.push(d[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  const n = Math.max(2, Math.round(d.at(-1) / (r * 1.36)));
  const spot = (t) => {
    let i = 1;
    while (i < d.length - 1 && d[i] < t) i++;
    const u = clamp((t - d[i - 1]) / (d[i] - d[i - 1] || 1), 0, 1);
    return [lerp(l[i - 1][0], l[i][0], u), lerp(l[i - 1][1], l[i][1], u), Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0])];
  };
  const all = Array.from({ length: n }, (_, k) => [...spot((d.at(-1) * (k + 0.5)) / n), (k + start) % 2]);
  for (const flat of [1, 0]) for (const [x, y, a, f] of all) {
    if (f !== flat) continue;
    const q = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    if (f) bar(P, [q(-r * 0.72, 0), q(0, 0), q(r * 0.72, 0)], r * 0.44, { C, n: 2, lw });
    else {
      const ring = Array.from({ length: 17 }, (_, i) => {
        const t = (i / 16) * TAU + 0.4;
        return q(Math.cos(t) * r * 0.82 + Math.sign(Math.cos(t)) * r * 0.1, Math.sin(t) * r * 0.5);
      });
      P.stroke(ring, C[4], r * 0.34 + lw * 1.3);
      P.stroke(ring, C[2], r * 0.34);
      P.stroke(ring.map(([px, py]) => [px - r * 0.06, py - r * 0.07]), rgba(C[0], 0.75), r * 0.1);
    }
  }
}
// Courses of brick filling a shape, some lighter, some burnt.
export function bricks(P, clip, [x0, y0, x1, y1], { C = BRICK, w = 22, h = 10, seed = 1 } = {}) {
  P.detail(rect(x0, y0, x1 - x0, y1 - y0), mixHex(C[2], C[3], 0.7), { clip });
  for (let r = 0, y = y0; y < y1; y += h, r++) {
    for (let x = x0 - (r % 2) * w * 0.5 - 3; x < x1; x += w) {
      const k = hash(seed + r * 7.1 + Math.round(x) * 0.37);
      const c = k < 0.16 ? mixHex(C[2], C[3], 0.3) : k > 0.8 ? mixHex(C[1], C[0], 0.3) : mixHex(C[1], C[2], k);
      P.detail(soft(x + 0.8, y + 0.8, w - 1.6, h - 1.6, 2.2), c, { clip });
      P.stroke([[x + 3, y + 2], [x + w - 4, y + 2]], rgba(C[0], 0.5), 1, { clip });
    }
  }
}

// ---------- letters hammered out of hot bar ----------
// The crag's own hand: every stroke a length of bar drawn out thin in its waist and beaten wide at both ends, each letter
// struck a little higher or lower than the last. The bones are render/nibletters.js; how they're forged is here.
const wide = (c) => (c === ' ' ? 0.34 : (BONES[c] ?? BONES['?'])[0]);
const GAP = 0.13;
export const wordWide = (word, size) => ([...word].reduce((s, c) => s + wide(c) + GAP, 0) - GAP) * size;
const beaten = (w) => (u) => w * (0.8 + 0.66 * Math.abs(2 * u - 1) ** 3.4);
// `mode` 'hot': glowing, paler where it's hottest (its top), red at its foot; 'cut': struck into cold metal with a punch.
export function forged(P, word, cx, y, size, { mode = 'hot', fat = 0.19, clip = null, seed = 1, a = 0, gap = 0, c = INK, lip = IRON[0] } = {}) {
  const o = clip ? { clip } : {};
  const [ca, sa] = [Math.cos(a), Math.sin(a)];
  const w = size * fat;
  let px = -(wordWide(word, size) + gap * (word.length - 1)) / 2;
  const shapes = [];
  const spines = [];
  [...word].forEach((ch, i) => {
    if (ch !== ' ') {
      const jig = (hash(seed + i * 2.7) - 0.5) * size * 0.07;
      const tilt = (hash(seed * 3 + i * 1.9) - 0.5) * 0.06;
      const put = ([x, v]) => {
        const [u, q] = [px + (x + v * tilt) * size, v * size + jig];
        return [cx + u * ca - q * sa, y + u * sa + q * ca];
      };
      for (const [kind, ...st] of (BONES[ch] ?? BONES['?']).slice(1)) {
        const l = st.map(put);
        if (kind === '.') { shapes.push(ell(...l[0], w * 0.62, w * 0.62)); continue; }
        const curved = kind === 'c' || kind === 'o';
        const spine = kind === 'o' ? cr([...l, l[0], l[1]], false, 8).slice(0, l.length * 8 + 1) : curved ? cr(l, false, 8) : [l[0], ...[0.25, 0.5, 0.75].map((u) => [lerp(l[0][0], l[1][0], u), lerp(l[0][1], l[1][1], u)]), l[1]];
        const pts = ribbon(spine, kind === 'o' ? () => w * 0.92 : beaten(w), { n: curved ? 1 : 4, caps: false });
        shapes.push(poly(pts));
        spines.push([spine, kind === 'o']);
      }
    }
    px += (wide(ch) + GAP) * size + gap;
  });
  if (mode === 'cut') {
    const all = new Path2D();
    for (const q of shapes) all.addPath(q);
    P.detail(null, null, { ...o, draw: (g) => { g.save(); g.translate(w * 0.2, w * 0.3); g.fillStyle = rgba(lip, 0.8); g.fill(all); g.restore(); g.fillStyle = c; g.fill(all); } });
    return;
  }
  const all = new Path2D();
  for (const q of shapes) all.addPath(q);
  const ramp = lin(cx, y - size * 1.02, cx, y + size * 0.04, [[0, HOT[0]], [0.34, HOT[1]], [0.66, HOT[2]], [1, HOT[3]]]);
  P.detail(null, null, {
    ...o, draw: (g) => {
      g.lineJoin = 'round';
      g.strokeStyle = rgba(HOT[3], 0.16);
      for (const q of [1.9, 1.1]) { g.lineWidth = w * q; g.stroke(all); }
      g.strokeStyle = rgba('#b8404c', 0.85);
      g.lineWidth = Math.max(1.6, size * 0.1);
      g.stroke(all);
      g.fillStyle = ramp(g);
      g.fill(all);
    },
  });
  // where the hammer's face caught the light
  for (const [l, round] of spines) if (!round && size > 11) P.stroke(l.slice(0, Math.ceil(l.length * 0.5)).map(([x, v]) => [x - w * 0.16, v - w * 0.1]), rgba('#ffffff', 0.6), w * 0.2, o);
}
// A plate of plum-dark iron in a brass edge, with a word on it, hung by whatever the caller draws. Centre (cx, cy).
export const PLATE = ['#9a78a8', '#80608e', '#6c4e7c', '#5e4470'];
export function nameplate(P, word, cx, cy, size, { pad = 9, seed = 1, h = null, mode = 'hot', skew = 0 } = {}) {
  const w = wordWide(word, size) + pad * 2 + size * 0.6;
  const H = h ?? size + pad * 1.5;
  const [x, y] = [cx - w / 2, cy - H / 2];
  const out = (g) => [[x - g, y - g + skew], [x + w + g, y - g - skew], [x + w + g, y + H + g - skew], [x - g, y + H + g + skew]];
  const rim = rounded(out(2.6), 7);
  const r = P.add(poly(rim), lin(0, y - 3, 0, y + H + 3, [[0, BRASS[0]], [0.3, BRASS[1]], [0.75, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2 });
  const inner = rounded(out(0), 5);
  const b = P.add(poly(inner), lin(0, y, 0, y + H, [[0, PLATE[2]], [0.5, PLATE[1]], [1, PLATE[2]]]), false, { clip: r });
  P.stroke([...inner, inner[0]].map(([u, v]) => [u + 0.6, v + 1]), rgba(PLATE[3], 0.7), 2.6, { clip: b, blur: 1 });
  void seed;
  forged(P, word, cx, cy + size * 0.5, size, { mode, clip: b, seed, a: -Math.atan2(skew * 2, w) });
  return b;
}
// a dark round-shouldered pole of oak
export function pole(P, x0, y0, x1, y1, w, C = OAK, lw = 2) {
  return bar(P, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], w, { C, n: 2, lw });
}
// Fire, drawn live: one body of flame with a few long soft tongues, three deep, each clear at its tips and brightest at its
// heart, in its own light. (x, y) the middle of its foot.
export function fire(ctx, x, y, w, h, time, { k = 1, seed = 0, lean = 0 } = {}) {
  if (k <= 0.02) return;
  const n = Math.max(2, Math.round(w / 24));
  glow(ctx, x, y - h * 0.4 * k, Math.max(w, h) * 0.9, '#ffae58', 0.4 * Math.min(1, k), h * 0.9);
  [[1, '255,132,84', 0.9], [0.74, '255,186,96', 0.95], [0.44, '255,246,196', 1]].forEach(([s, c, a], r) => {
    const half = (w / 2) * (1 - r * 0.2);
    const pts = [[x - half, y + 1]];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const beat = 0.76 + 0.17 * Math.sin(time * (2.3 + hash(i + seed) * 1.1) + i * 2.3 + seed + r * 0.5) + 0.07 * Math.sin(time * 5.3 + i * 4 + seed);
      const fh = h * k * s * beat * (0.55 + 0.45 * Math.sin(Math.PI * u));
      const fx = x - half + u * half * 2;
      const sw = Math.sin(time * 2.1 + i * 1.7 + seed - r * 0.4) * half * 0.16 + lean * fh * 0.6;
      const b = half / n;
      pts.push([fx - b * 0.96 + sw * 0.1, y - fh * 0.3], [fx - b * 0.62 + sw * 0.4, y - fh * 0.62], [fx - b * 0.16 + sw * 0.86, y - fh * 0.92], [fx + b * 0.06 + sw * 1.1, y - fh], [fx + b * 0.2 + sw * 0.84, y - fh * 0.88], [fx + b * 0.5 + sw * 0.3, y - fh * 0.56]);
      if (i < n - 1) pts.push([fx + b * 0.98 + sw * 0.1, y - fh * 0.34]);
    }
    pts.push([x + half + lean * 2, y - h * k * s * 0.2], [x + half, y + 1]);
    const g = ctx.createLinearGradient(0, y, 0, y - h * k * s);
    g.addColorStop(0, `rgba(${c},${a})`);
    g.addColorStop(0.5, `rgba(${c},${a * 0.9})`);
    g.addColorStop(1, `rgba(${c},${a * 0.3})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    cr(pts, false, 5).forEach(([q, v], i) => (i ? ctx.lineTo(q, v) : ctx.moveTo(q, v)));
    ctx.closePath();
    ctx.fill();
  });
}
// Coals in a heap: one glowing bank, its lumps only just showing in it, crusted cooler along the top. Painted once.
export function coals(P, x0, x1, y, h, { seed = 1, clip = null } = {}) {
  const o = clip ? { clip } : {};
  const n = Math.max(3, Math.round((x1 - x0) / 9));
  const mid = (x0 + x1) / 2;
  const top = [[x0 - 3, y + 4]];
  for (let k = 0; k <= n; k++) top.push([lerp(x0, x1, k / n), y - h * Math.sin(Math.PI * clamp(k / n, 0.08, 0.92)) * (0.86 + 0.28 * hash(seed + k))]);
  top.push([x1 + 3, y + 4]);
  const b = P.detail(poly([...cr(top, false, 5), [x1 + 3, y + 8], [x0 - 3, y + 8]]), lin(0, y - h, 0, y + 6, [[0, HOT[4]], [0.45, HOT[3]], [1, HOT[2]]]), o);
  const c = clip ? [clip, b] : b;
  for (let k = 0; k < n; k++) {
    const x = lerp(x0, x1, (k + 0.5) / n);
    const q = 4.4 + 2 * hash(seed + k * 3);
    P.detail(ell(x, y - h * 0.4 * Math.sin((Math.PI * (k + 0.5)) / n) + 1, q, q * 0.7, hash(k) - 0.5), rgba(k % 2 ? HOT[5] : HOT[1], k % 2 ? 0.34 : 0.5), { clip: c, blur: 1 });
  }
  P.glow(c, mid, y + 2, (x1 - x0) * 0.42, HOT[0], 0.55);
}
